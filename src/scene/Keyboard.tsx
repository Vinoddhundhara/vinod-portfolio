import { type ThreeEvent, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { type Group, type Mesh, MeshBasicMaterial, MeshPhysicalMaterial, PlaneGeometry } from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { onScreen, rectOf } from '@/core/anchors'
import { keyColors } from '@/core/palette'
import { live, useStore } from '@/core/store'
import { tech } from '@/data/content'
import { drawKey } from './draw'
import { fonts, fontsReady } from './fonts'
import { plastic, whiteGloss } from './materials'
import { blobTexture, type Box, clamp01, ease, paper, spring, toWorld, underlay } from './place'

const IDS = tech.map((t) => t.id)
const KEY = 0.84
const PITCH = 1
const KH = 0.36
const TAPER = 0.84
const TILT = 0.92
const LEGEND = 0.64

function keyGeometry() {
  const g = new RoundedBoxGeometry(KEY, KH, KEY, 4, 0.12)
  g.translate(0, KH / 2, 0)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const k = 1 - (1 - TAPER) * (p.getY(i) / KH)
    p.setX(i, p.getX(i) * k)
    p.setZ(i, p.getZ(i) * k)
  }
  g.computeBoundingSphere()
  return g
}

type KeyState = { press: { x: number; v: number }; awake: number; drawn: number; hit: number; landed: boolean }

/**
 * Twelve keys, one per tool. Hover presses a key and wakes its legend; a click picks it.
 * The chips under the keyboard drive the same keys.
 */
export function Keyboard() {
  const { size } = useThree()
  const quality = useStore((s) => s.quality)
  const group = useRef<Group>(null!)
  const board = useRef<Group>(null!)
  const keys = useRef<(Group | null)[]>([])
  const shadow = useRef<Mesh>(null!)
  const [cols, rows] = [4, 3]
  const legendSize = quality === 'high' ? 320 : 224
  const geo = useMemo(() => ({
    key: keyGeometry(),
    legend: new PlaneGeometry(LEGEND, LEGEND).rotateX(-Math.PI / 2),
    case: new RoundedBoxGeometry(cols * PITCH + 0.5, 0.34, rows * PITCH + 0.5, 6, 0.22),
    plate: new RoundedBoxGeometry(cols * PITCH + 0.14, 0.05, rows * PITCH + 0.14, 4, 0.12),
  }), [cols, rows])
  const mats = useMemo(() => ({
    case: whiteGloss(),
    plate: new MeshPhysicalMaterial({ color: '#d9def2', roughness: 0.55, clearcoat: 0.3, envMapIntensity: 0.8 }),
    keys: IDS.map((id) => plastic(keyColors[id])),
  }), [])
  const legends = useMemo(() => IDS.map(() => {
    const sheet = paper(legendSize, legendSize)
    return { sheet, mat: new MeshBasicMaterial({ map: sheet.texture, transparent: true, toneMapped: false, depthWrite: false }) }
  }), [legendSize])
  const shade = useMemo(() => underlay(new MeshBasicMaterial({ map: blobTexture(), color: '#1d2d78', opacity: 0, toneMapped: false })), [])
  const st = useMemo(() => ({
    box: { x: 0, y: 0, w: 0, h: 0 } as Box,
    start: -1,
    hovered: -1,
    keys: IDS.map((): KeyState => ({ press: { x: 0, v: 0 }, awake: 0, drawn: -1, hit: -9, landed: false })),
    lastHit: -1,
    lastHitAt: -9,
    tx: { x: 0, v: 0 },
    ty: { x: 0, v: 0 },
  }), [])

  useEffect(() => {
    fontsReady.then(() => { for (const k of st.keys) k.drawn = -1 })
    return () => { document.body.style.cursor = '' }
  }, [st])
  useEffect(() => { for (const k of st.keys) k.drawn = -1 }, [legends, st])

  const over = (i: number) => (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    st.hovered = i
    document.body.style.cursor = 'pointer'
    if (e.nativeEvent.pointerType === 'mouse') useStore.getState().set({ hoverTech: IDS[i] })
  }
  const out = (i: number) => () => {
    if (st.hovered === i) st.hovered = -1
    document.body.style.cursor = ''
    if (useStore.getState().hoverTech === IDS[i]) useStore.getState().set({ hoverTech: null })
  }
  const click = (i: number) => (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    st.keys[i].hit = live.time
    st.lastHit = i
    st.lastHitAt = live.time
    useStore.getState().set({ tech: IDS[i] })
  }

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 1 / 30)
    const r = rectOf('keyboard', live.frame)
    const { project, calm, tech: picked, hoverTech } = useStore.getState()
    const show = onScreen(r, 0.2) && project === null
    group.current.visible = show
    if (!show) return
    const b = toWorld(r, size.width, size.height, st.box)
    const w = cols * PITCH + 0.5
    const d = rows * PITCH + 0.5
    const projH = d * Math.cos(TILT) + 0.7 * Math.sin(TILT)
    const s = Math.min((b.w * 0.86) / w, (b.h * 0.8) / projH)
    group.current.position.set(b.x, b.y, 0)
    group.current.scale.setScalar(s)
    const t = live.time
    if (st.start < 0 && r.top < innerHeight * 0.78) st.start = t
    const px = live.touched && !calm ? live.pointer.x : 0
    const py = live.touched && !calm ? live.pointer.y : 0
    spring(st.tx, TILT - py * 0.1, dt, 40)
    spring(st.ty, px * 0.22, dt, 40)
    board.current.rotation.set(st.tx.x, st.ty.x, 0)
    board.current.position.y = calm ? 0 : Math.sin(t * 0.7) * 0.03

    const landed = st.start < 0 ? 0 : clamp01((t - st.start) / 1.2)
    shade.opacity = 0.2 * (calm ? 1 : landed)
    shadow.current.scale.set(w * 1.15, projH * 0.34, 1)
    shadow.current.position.set(0, -projH * 0.47, 0)

    IDS.forEach((id, i) => {
      const g = keys.current[i]
      if (!g) return
      const k = st.keys[i]
      const col = i % cols
      const row = Math.floor(i / cols)
      // Each key drops onto the plate in a wave, the first time the keyboard comes into view.
      const u = calm ? 1 : st.start < 0 ? 0 : clamp01((t - st.start - (col + row) * 0.07) / 0.6)
      g.visible = u > 0
      const hot = st.hovered === i || hoverTech === id
      const chosen = picked === id
      const hitting = t - k.hit < 0.13
      spring(k.press, hitting ? 1 : hot ? 0.62 : chosen ? 0.36 : 0, dt, hitting ? 520 : 170, 0.32)
      // A press sends a ripple through the neighbours.
      let hop = 0
      if (st.lastHit >= 0 && st.lastHit !== i && !calm) {
        const hc = st.lastHit % cols
        const hr = Math.floor(st.lastHit / cols)
        const dist = Math.hypot(col - hc, row - hr)
        const q = (t - st.lastHitAt - dist * 0.07) / 0.32
        if (q > 0 && q < 1) hop = Math.sin(q * Math.PI) * 0.1 / (0.6 + dist * 0.5)
      }
      if (u >= 1 && !k.landed) { k.landed = true; if (!calm) k.press.v += 7 }
      g.position.set((col - (cols - 1) / 2) * PITCH, 0.05 + (1 - ease.out(u)) * 2.2 - k.press.x * 0.15 + hop, (row - (rows - 1) / 2) * PITCH)
      g.rotation.z = (1 - u) * (col % 2 ? 0.4 : -0.4)
      const awakeTarget = hot || chosen ? 1 : 0
      k.awake += (awakeTarget - k.awake) * Math.min(1, dt * (awakeTarget ? 6 : 3))
      if (k.awake < 0.002) k.awake = 0
      const m = mats.keys[i]
      m.emissiveIntensity += ((chosen ? 0.16 : hot ? 0.1 : 0) - m.emissiveIntensity) * Math.min(1, dt * 8)
      // Redraw the legend only while it moves.
      const moving = !calm && k.awake > 0
      if (moving || k.drawn !== fonts.version) {
        drawKey(legends[i].sheet.ctx, id, moving ? t : 0, moving ? k.awake : 0)
        legends[i].sheet.flush()
        k.drawn = moving ? -2 : fonts.version
      }
    })
  })

  return (
    <group ref={group} visible={false}>
      <mesh ref={shadow} material={shade} renderOrder={-850}>
        <planeGeometry args={[1, 1]} />
      </mesh>
      <group ref={board}>
        <mesh geometry={geo.case} material={mats.case} position-y={-0.17} />
        <mesh geometry={geo.plate} material={mats.plate} position-y={0.02} />
        {IDS.map((id, i) => (
          <group key={id} ref={(g) => { keys.current[i] = g }}>
            <mesh geometry={geo.key} material={mats.keys[i]} onPointerOver={over(i)} onPointerOut={out(i)} onClick={click(i)} />
            <mesh geometry={geo.legend} material={legends[i].mat} position-y={KH + 0.003} />
          </group>
        ))}
      </group>
    </group>
  )
}
