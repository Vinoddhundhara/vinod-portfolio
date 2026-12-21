import { type ThreeEvent, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { CapsuleGeometry, ExtrudeGeometry, type Group, type Mesh, MeshBasicMaterial, MeshPhysicalMaterial, Path, type PointLight, Shape, SphereGeometry, Vector2 } from 'three'
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { onScreen, rectOf } from '@/core/anchors'
import { live, useStore } from '@/core/store'
import glyphs from '@/data/glyphs.json'
import { glassMaterial, inkMaterial } from './materials'
import { type Box, clamp01, ease, paper, spring, toWorld, U, underlay } from './place'

type Glyph = { adv: number; polys: number[][][][] }
const G = glyphs.letters as Record<string, Glyph>
/** The capsule that stands in for the O, in cap heights. */
const CAP = { w: 1.72, h: 1, side: 0.1 }
const TRACK = -0.04
const DEPTH = 0.34

type Layout = { items: { ch: string; cx: number; cy: number }[]; total: number; height: number }
/** Lines of letters, each centred, stacked with `gap` cap heights between them. */
function lay(lines: string[], gap: number): Layout {
  const items: Layout['items'] = []
  const height = lines.length + gap * (lines.length - 1)
  let total = 0
  lines.forEach((line, row) => {
    let x = 0
    const start = items.length
    for (const ch of line) {
      if (ch === 'O') { const w = CAP.w + 2 * CAP.side; items.push({ ch, cx: x + w / 2, cy: 0 }); x += w + TRACK; continue }
      const xs = G[ch].polys.flat(2).map((p) => p[0])
      items.push({ ch, cx: x + (Math.min(...xs) + Math.max(...xs)) / 2, cy: 0 })
      x += G[ch].adv + TRACK
    }
    const w = x - TRACK
    total = Math.max(total, w)
    for (const it of items.slice(start)) { it.cx -= w / 2; it.cy = height / 2 - 0.5 - row * (1 + gap) }
  })
  return { items, total, height }
}
/** One line on wide screens; on phones VIN over the capsule and D, twice the size. */
const ROW = lay(['VINOD'], 0)
const STACK = lay(['VIN', 'OD'], 0.16)
const LAYOUT = ROW

function letterGeometry(g: Glyph) {
  const shapes = g.polys.map(([outer, ...holes]) => {
    const s = new Shape(outer.map(([x, y]) => new Vector2(x, y)))
    s.holes = holes.map((h) => new Path(h.map(([x, y]) => new Vector2(x, y))))
    return s
  })
  const geo = new ExtrudeGeometry(shapes, { depth: DEPTH, bevelEnabled: true, bevelThickness: 0.055, bevelSize: 0.03, bevelOffset: -0.03, bevelSegments: 6, curveSegments: 1, steps: 1 })
  const xs = g.polys.flat(2).map((p) => p[0])
  geo.translate(-(Math.min(...xs) + Math.max(...xs)) / 2, -0.5, -DEPTH / 2)
  // Flat faces stay flat, round sides stay round.
  return toCreasedNormals(geo, 0.21)
}

/** The letters' blurred silhouette, used as a soft shadow on the paper behind them. */
function silhouette(L: Layout) {
  const margin = 0.7
  const W = 1400
  const k = W / (L.total + margin * 2)
  const H = Math.round((L.height + margin * 2) * k)
  const { ctx, texture } = paper(W, H)
  const off = 6000
  ctx.translate(W / 2 - off, H / 2)
  ctx.shadowColor = 'rgba(22, 36, 110, 1)'
  ctx.shadowBlur = k * 0.16
  ctx.shadowOffsetX = off
  ctx.fillStyle = '#000'
  for (const it of L.items) {
    ctx.beginPath()
    if (it.ch === 'O') ctx.roundRect((it.cx - CAP.w / 2) * k, (-0.5 - it.cy) * k, CAP.w * k, k, 0.5 * k)
    else {
      const xs = G[it.ch].polys.flat(2).map((p) => p[0])
      const cx = (Math.min(...xs) + Math.max(...xs)) / 2
      for (const poly of G[it.ch].polys) for (const ring of poly) ring.forEach(([x, y], j) => ctx[j ? 'lineTo' : 'moveTo']((x - cx + it.cx) * k, (0.5 - y - it.cy) * k))
    }
    ctx.fill('evenodd')
  }
  return { texture, w: L.total + margin * 2, h: L.height + margin * 2 }
}

type Letter = { rx: { x: number; v: number }; ry: { x: number; v: number }; spin: number; z: { x: number; v: number }; hop: number }
const scatter = LAYOUT.items.map((_, i) => {
  const r = (n: number) => Math.sin(i * 91.7 + n * 13.1) * 0.5 + 0.5
  return { x: (i - 2) * 0.7 + (r(1) - 0.5) * 1.1, y: -0.9 - r(2) * 1.3, z: -1.6 - r(3) * 3.2, rx: (r(4) - 0.2) * 2.4, ry: (r(5) - 0.5) * 3.6, rz: (r(6) - 0.5) * 1.2 }
})

/**
 * VINOD, cut from the same font as the page and glazed in deep navy; the O is a glass capsule
 * with a pearl inside that follows the pointer. 'hero' rises in at the start; 'end' flies
 * back together at the bottom of the page.
 */
export function Wordmark({ place }: { place: 'hero' | 'end' }) {
  const quality = useStore((s) => s.quality)
  const { size } = useThree()
  const group = useRef<Group>(null!)
  const parts = useRef<(Group | null)[]>([])
  const knob = useRef<Mesh>(null!)
  const shade = useRef<Mesh>(null!)
  const sweep = useRef<PointLight>(null!)
  const geos = useMemo(() => Object.fromEntries('VIND'.split('').map((ch) => [ch, letterGeometry(G[ch])])), [])
  const inks = useMemo(() => LAYOUT.items.map(() => inkMaterial()), [])
  const glass = useMemo(() => glassMaterial(quality === 'high'), [quality])
  const capsule = useMemo(() => { const g = new CapsuleGeometry(CAP.h / 2, CAP.w - CAP.h, 24, 72); g.rotateZ(Math.PI / 2); g.scale(1, 1, 0.7); return g }, [])
  const pearl = useMemo(() => new SphereGeometry(0.29, 48, 32), [])
  const pearlMat = useMemo(() => new MeshPhysicalMaterial({ color: '#3b62ff', roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.25, sheen: 0.6, sheenColor: '#bcd0ff' }), [])
  const sils = useMemo(() => ({ row: silhouette(ROW), stack: silhouette(STACK) }), [])
  const shadeMat = useMemo(() => underlay(new MeshBasicMaterial({ map: sils.row.texture, opacity: 0, toneMapped: false })), [sils])
  const state = useMemo(() => ({
    box: { x: 0, y: 0, w: 0, h: 0 } as Box,
    letters: LAYOUT.items.map((): Letter => ({ rx: { x: 0, v: 0 }, ry: { x: 0, v: 0 }, spin: 0, z: { x: 0, v: 0 }, hop: -9 })),
    knob: { x: 0, v: 0 }, knobY: { x: 0, v: 0 }, side: 0, wave: -9, typed: -99, swept: false, sweepAt: -9, hovered: -1,
  }), [])

  useEffect(() => () => { document.body.style.cursor = '' }, [])

  const over = (i: number) => (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    const l = state.letters[i]
    if (state.hovered !== i && Math.abs(l.ry.x - l.spin) < 0.6) l.spin += Math.PI * 2
    state.hovered = i
    if (LAYOUT.items[i].ch === 'O') document.body.style.cursor = 'pointer'
  }
  const out = () => { state.hovered = -1; document.body.style.cursor = '' }
  const click = (e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); state.side = state.side > 0 ? -1 : 1; state.wave = live.time }

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 1 / 30)
    const r = rectOf(place === 'hero' ? 'hero-word' : 'end-word', live.frame)
    const { project, calm } = useStore.getState()
    const show = onScreen(r, 0.15) && project === null
    group.current.visible = show
    if (!show) return
    const b = toWorld(r, size.width, size.height, state.box)
    // The page decides the shape: a tall box means two lines.
    const stacked = r.width / r.height < 3
    const L = stacked ? STACK : ROW
    const sil = stacked ? sils.stack : sils.row
    const s = b.w / L.total
    group.current.position.set(b.x, b.y, 0)
    group.current.scale.setScalar(s)

    const t = live.time
    const intro = place === 'hero' ? live.intro : 1
    const away = place === 'hero' ? clamp01(scrollY / (innerHeight * 0.9)) : 0
    // The closing name comes together over the last stretch of the page.
    const gather = place === 'end' ? (calm ? 1 : ease.inOut(clamp01((innerHeight * 1.08 - r.top) / (r.height + innerHeight * 0.24)))) : 1
    const px = live.touched && !calm ? live.pointer.x : 0
    const py = live.touched && !calm ? live.pointer.y : 0
    if (place === 'end' && gather > 0.985 && !state.swept) { state.swept = true; state.sweepAt = t }
    if (place === 'end' && gather < 0.6) state.swept = false
    if (live.typed !== state.typed) { state.typed = live.typed; if (place === 'end' && t - live.typed < 0.2) state.knobY.v += 2.2 }

    L.items.forEach((it, i) => {
      const g = parts.current[i]
      if (!g) return
      const l = state.letters[i]
      const k = i - 2
      const a = calm ? 1 : ease.out(clamp01((intro - 0.04 - i * 0.075) / 0.42))
      const rise = 1 - a
      const sc = scatter[i]
      const loose = 1 - gather
      const idle = calm ? 0 : Math.sin(t * 0.9 + i * 1.3) * 0.025
      const wave = t - state.wave - i * 0.07
      const hopY = wave > 0 && wave < 0.55 ? Math.sin((wave / 0.55) * Math.PI) * 0.28 : 0
      const hovered = state.hovered === i ? 1 : 0
      spring(l.rx, -py * 0.16 + rise * -1.25 + away * (0.3 + 0.12 * (i % 2)) + loose * sc.rx, dt, 70)
      spring(l.ry, px * (0.2 + 0.035 * k) + away * k * 0.3 + l.spin + loose * sc.ry, dt, 46, 0.12)
      spring(l.z, hovered * 0.32 + rise * -0.7 + away * (i % 2 ? 1.7 : -0.5) + loose * sc.z, dt, 90)
      g.position.set(it.cx + away * k * 0.55 + loose * sc.x, it.cy + rise * -1.3 + away * (0.35 + 0.35 * (i % 2)) + idle + hopY + loose * sc.y, l.z.x)
      g.rotation.set(l.rx.x, l.ry.x, away * (i % 2 ? 0.14 : -0.12) + loose * sc.rz)
      if (it.ch === 'O') {
        const c = calm ? 1 : clamp01((intro - 0.42) / 0.4)
        g.scale.setScalar(Math.max(0.0001, c < 1 ? ease.back(c) : 1))
        // The pearl looks at the pointer, sliding along the capsule; a click sends it to one end.
        const cx = r.left + r.width / 2 + it.cx * s * U
        const follow = live.touched && !calm ? Math.max(-1, Math.min(1, (live.client.x - cx) / (CAP.w * s * U * 0.9))) : 0
        const aim = t - state.wave < 2.4 ? state.side : follow
        spring(state.knob, aim * 0.36, dt, 60, 0.25)
        const drop = calm ? 0 : (1 - ease.out(clamp01((intro - 0.62) / 0.3))) * 1.1
        spring(state.knobY, 0, dt, 140, 0.55)
        knob.current.position.set(state.knob.x, drop + state.knobY.x * 0.1, 0)
        knob.current.scale.set(1 + Math.min(0.25, Math.abs(state.knob.v) * 0.06), 1 - Math.min(0.15, Math.abs(state.knob.v) * 0.03), 1)
      }
      const glow = hovered * 0.22 + (wave > 0 && wave < 0.5 ? 0.12 : 0)
      inks[i].emissiveIntensity += (glow - inks[i].emissiveIntensity) * Math.min(1, dt * 8)
    })

    // Shadow: strongest when the letters sit still on the page.
    const sh = shade.current
    const settled = (place === 'hero' ? clamp01((intro - 0.35) / 0.5) * (1 - away) : gather * gather)
    shadeMat.opacity = 0.3 * settled
    sh.position.set(0.035, -0.12, 0)
    sh.scale.set(sil.w, sil.h, 1)
    if (shadeMat.map !== sil.texture) shadeMat.map = sil.texture

    // A light passes across the name once it is whole again.
    const sw = (t - state.sweepAt) / 1.7
    if (sweep.current) {
      const lx = (-L.total / 2 - 0.8) + (L.total + 1.6) * ease.inOut(clamp01(sw))
      sweep.current.position.set(b.x + lx * s, b.y + 0.4 * s, 1.1 * s)
      sweep.current.intensity = sw > 0 && sw < 1 && !calm ? Math.sin(sw * Math.PI) * 26 * s : 0
    }
  })

  return (
    <>
      {place === 'end' && <pointLight ref={sweep} color="#d5e3ff" distance={0} decay={2} intensity={0} />}
      <group ref={group} visible={false}>
        <mesh ref={shade} material={shadeMat} renderOrder={-850}>
          <planeGeometry args={[1, 1]} />
        </mesh>
        {LAYOUT.items.map((it, i) => (
          <group key={i} ref={(g) => { parts.current[i] = g }}>
            {it.ch === 'O' ? (
              <>
                <mesh geometry={capsule} material={glass} onPointerOver={over(i)} onPointerOut={out} onClick={click} />
                <mesh ref={knob} geometry={pearl} material={pearlMat} />
            </>
          ) : (
            <mesh geometry={geos[it.ch]} material={inks[i]} onPointerOver={over(i)} onPointerOut={out} />
          )}
        </group>
      ))}
    </group>
    </>
  )
}

export const WORD_RATIO = { row: ROW.total / ROW.height, stack: STACK.total / STACK.height }
