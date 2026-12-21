import { useFrame, useThree } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef } from 'react'
import { Color, type InstancedMesh, MeshPhysicalMaterial, Object3D, SphereGeometry } from 'three'
import { onScreen, rectOf } from '@/core/anchors'
import { live, useStore } from '@/core/store'
import { clamp01, ease, U } from './place'

const TINTS = ['#ffffff', '#ffffff', '#ffffff', '#dfe8ff', '#e8defc', '#cfe0ff', '#7d9cff', '#1d2b78']

/** Small glossy beads around the name: deeper ones drift slower, and they part around the pointer. */
export function Motes() {
  const { size } = useThree()
  const quality = useStore((s) => s.quality)
  // A phone screen is small: a few beads read as sparkle, more read as clutter over the words.
  const count = size.width < 768 ? 16 : quality === 'high' ? 64 : 34
  const mesh = useRef<InstancedMesh>(null!)
  const geo = useMemo(() => new SphereGeometry(1, 20, 14), [])
  const mat = useMemo(() => new MeshPhysicalMaterial({ roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.06, iridescence: 0.7, iridescenceIOR: 1.3, iridescenceThicknessRange: [120, 420], envMapIntensity: 1.35 }), [])
  const motes = useMemo(() => {
    const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }
    return Array.from({ length: count }, (_, i) => {
      const z = -3.2 + rnd(i * 3 + 3) * 4.4
      return {
        x: rnd(i * 3 + 1) * 2 - 1,
        y: rnd(i * 3 + 2) * 2 - 1,
        z,
        r: (0.03 + Math.pow(rnd(i * 7 + 5), 3) * 0.13) * (z > 0.6 ? 0.8 : 1),
        speed: 0.25 + rnd(i * 5 + 9) * 0.5,
        phase: rnd(i * 11 + 4) * 6.28,
        tint: TINTS[Math.floor(rnd(i * 13 + 8) * TINTS.length)],
        ox: 0,
        oy: 0,
      }
    })
  }, [count])
  const dummy = useMemo(() => new Object3D(), [])
  useLayoutEffect(() => {
    const c = new Color()
    motes.forEach((p, i) => mesh.current.setColorAt(i, c.set(p.tint)))
    if (mesh.current.instanceColor) mesh.current.instanceColor.needsUpdate = true
  }, [motes])

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 1 / 30)
    const m = mesh.current
    const r = rectOf('hero-word', live.frame)
    const { project, calm } = useStore.getState()
    const away = clamp01(scrollY / (innerHeight * 1.1))
    const show = onScreen(r, 0.6) && project === null && away < 0.999
    m.visible = show
    if (!show || !r) return
    const vw = size.width / U
    const vh = size.height / U
    const cx = (r.left + r.width / 2 - size.width / 2) / U
    const cy = -(r.top + r.height / 2 - size.height / 2) / U
    const px = (live.client.x - size.width / 2) / U
    const py = -(live.client.y - size.height / 2) / U
    const t = live.time
    const grow = calm ? 1 : ease.out(clamp01((live.intro - 0.25) / 0.6))
    motes.forEach((p, i) => {
      const depth = (p.z + 3.2) / 4.4
      // Further away needs a bigger spread to fill the same part of the screen.
      const spread = 1 + Math.max(0, -p.z) * 0.06
      let x = cx + p.x * vw * 0.52 * spread
      let y = cy + p.y * vh * 0.46 * spread + scrollY / U * (depth - 0.5) * 0.5
      if (!calm) {
        x += Math.sin(t * p.speed + p.phase) * 0.18
        y += Math.cos(t * p.speed * 0.8 + p.phase) * 0.14 + away * (0.6 + depth) * 2
        if (live.touched) {
          const dx = x - px
          const dy = y - py
          const d = Math.hypot(dx, dy)
          const push = d < 1.8 ? (1.8 - d) / 1.8 : 0
          p.ox += ((d > 0 ? (dx / d) * push * 0.7 : 0) - p.ox) * Math.min(1, dt * 4)
          p.oy += ((d > 0 ? (dy / d) * push * 0.7 : 0) - p.oy) * Math.min(1, dt * 4)
        }
      }
      dummy.position.set(x + p.ox, y + p.oy, p.z)
      dummy.scale.setScalar(Math.max(1e-4, p.r * grow * (1 - away * 0.6)))
      dummy.updateMatrix()
      m.setMatrixAt(i, dummy.matrix)
    })
    m.instanceMatrix.needsUpdate = true
  })

  return <instancedMesh ref={mesh} args={[geo, mat, count]} key={count} frustumCulled={false} visible={false} />
}
