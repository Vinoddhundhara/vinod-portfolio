import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, type Group, type Mesh, MeshBasicMaterial, MeshPhysicalMaterial, RingGeometry, SphereGeometry, TorusGeometry, TubeGeometry, Vector3 } from 'three'
import { onScreen, rectOf } from '@/core/anchors'
import { live, useStore } from '@/core/store'
import { journey } from '@/data/content'
import { clamp01, ease, spring, U } from './place'

const STOPS = ['#8fb2ff', '#c3b0ff', '#ffc4a3', '#97dfc2'].map((c) => new Color(c))
function colorAt(t: number, out: Color) {
  const x = clamp01(t) * (STOPS.length - 1)
  const i = Math.min(STOPS.length - 2, Math.floor(x))
  return out.copy(STOPS[i]).lerp(STOPS[i + 1], x - i)
}

type Node = { pop: { x: number; v: number }; at: number }

/** The journey as one glossy line, drawn down the page as you read, lighting each stop it reaches. */
export function Path() {
  const { size } = useThree()
  const quality = useStore((s) => s.quality)
  const group = useRef<Group>(null!)
  const tube = useRef<Mesh>(null!)
  const bead = useRef<Mesh>(null!)
  const nodes = useRef<(Group | null)[]>([])
  const pings = useRef<(Mesh | null)[]>([])
  const rings = useRef<(Mesh | null)[]>([])
  const radial = quality === 'high' ? 12 : 8
  const mat = useMemo(() => new MeshPhysicalMaterial({ vertexColors: true, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.15 }), [])
  const nodeMats = useMemo(() => journey.map(() => new MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.05, iridescence: 0.5, iridescenceIOR: 1.3, envMapIntensity: 1.35 })), [])
  const ringMats = useMemo(() => journey.map(() => new MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.2, clearcoat: 1, envMapIntensity: 1.2 })), [])
  const pingMats = useMemo(() => journey.map(() => new MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false, toneMapped: false })), [])
  const geo = useMemo(() => ({ node: new SphereGeometry(1, 32, 20), ring: new TorusGeometry(1, 0.06, 10, 48), ping: new RingGeometry(0.86, 1, 48), bead: new SphereGeometry(1, 20, 14) }), [])
  const st = useMemo(() => ({
    key: '',
    curve: null as CatmullRomCurve3 | null,
    segs: 1,
    ys: [] as number[],
    nodeT: [] as number[],
    shown: 0,
    nodes: journey.map((): Node => ({ pop: { x: 0, v: 0 }, at: -9 })),
    tmp: new Vector3(),
    col: new Color(),
  }), [])

  function rebuild(pts: [number, number][], narrow: boolean) {
    const amp = narrow ? 0.1 : 0.3
    const ctrl: Vector3[] = [new Vector3(pts[0][0], pts[0][1] + (narrow ? 0.5 : 1.1), 0)]
    pts.forEach((p, i) => {
      ctrl.push(new Vector3(p[0], p[1], 0))
      const q = pts[i + 1]
      if (q) ctrl.push(new Vector3((p[0] + q[0]) / 2 + (i % 2 ? amp : -amp), (p[1] + q[1]) / 2, 0.3))
    })
    const last = pts[pts.length - 1]
    ctrl.push(new Vector3(last[0], last[1] - (narrow ? 0.6 : 1), 0))
    const curve = new CatmullRomCurve3(ctrl, false, 'centripetal', 0.5)
    const segs = Math.min(700, Math.max(160, Math.round(curve.getLength() * 16)))
    const g = new TubeGeometry(curve, segs, narrow ? 0.036 : 0.048, radial, false)
    const colors = new Float32Array(g.attributes.position.count * 3)
    for (let i = 0; i <= segs; i++) {
      colorAt(i / segs, st.col)
      for (let j = 0; j <= radial; j++) {
        const v = (i * (radial + 1) + j) * 3
        colors[v] = st.col.r
        colors[v + 1] = st.col.g
        colors[v + 2] = st.col.b
      }
    }
    g.setAttribute('color', new BufferAttribute(colors, 3))
    const old = tube.current.geometry
    tube.current.geometry = g
    old.dispose()
    st.curve = curve
    st.segs = segs
    st.ys = Array.from({ length: 401 }, (_, k) => curve.getPointAt(k / 400, st.tmp).y)
    st.nodeT = pts.map(([x, y]) => {
      let best = 0
      let bd = Infinity
      for (let k = 0; k <= 400; k++) {
        const p = curve.getPointAt(k / 400, st.tmp)
        const d = (p.x - x) ** 2 + (p.y - y) ** 2
        if (d < bd) { bd = d; best = k / 400 }
      }
      return best
    })
  }

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 1 / 30)
    const tr = rectOf('timeline', live.frame)
    const { project, calm } = useStore.getState()
    const show = onScreen(tr, 0.25) && project === null
    group.current.visible = show
    if (!show || !tr) return
    const pts: [number, number][] = []
    for (let i = 0; i < journey.length; i++) {
      const r = rectOf(`node-${i}`, live.frame)
      if (!r) return
      pts.push([(r.left + r.width / 2 - tr.left) / U, -(r.top + r.height / 2 - tr.top) / U])
    }
    const key = pts.map((p) => `${p[0].toFixed(3)},${p[1].toFixed(3)}`).join('|')
    if (key !== st.key) { st.key = key; rebuild(pts, tr.width < 700) }
    if (!st.curve) return
    group.current.position.set((tr.left - size.width / 2) / U, -(tr.top - size.height / 2) / U, 0)

    // The line is drawn down to a reading line a little below the middle of the window.
    const line = -(size.height * 0.62 - tr.top) / U
    let target = 0
    const ys = st.ys
    if (line <= ys[ys.length - 1]) target = 1
    else if (line < ys[0]) {
      for (let k = 1; k < ys.length; k++) {
        if (ys[k] <= line) { target = (k - 1 + (ys[k - 1] - line) / Math.max(1e-6, ys[k - 1] - ys[k])) / (ys.length - 1); break }
      }
    }
    st.shown = calm ? target : st.shown + (target - st.shown) * Math.min(1, dt * 5)
    const drawn = Math.floor(st.shown * st.segs)
    tube.current.geometry.setDrawRange(0, drawn * radial * 6)
    tube.current.visible = drawn > 0

    const tip = st.curve.getPointAt(clamp01(st.shown), st.tmp)
    bead.current.visible = st.shown > 0.004 && st.shown < 0.996
    bead.current.position.copy(tip)
    bead.current.scale.setScalar(0.085 + (calm ? 0 : Math.sin(live.time * 6) * 0.012))

    pts.forEach(([x, y], i) => {
      const g = nodes.current[i]
      if (!g) return
      const n = st.nodes[i]
      const reached = st.shown >= st.nodeT[i] - 0.004
      if (reached && n.at < 0) n.at = live.time
      if (!reached) n.at = -9
      spring(n.pop, reached ? 1 : 0, dt, 160, 0.35)
      g.position.set(x, y, 0)
      g.scale.setScalar(0.13 * (0.6 + 0.4 * n.pop.x))
      const m = nodeMats[i]
      colorAt(st.nodeT[i], st.col)
      m.color.setRGB(1, 1, 1).lerp(st.col, clamp01(n.pop.x) * 0.85)
      const ring = rings.current[i]
      if (ring) {
        ring.scale.setScalar(1.55 * clamp01(n.pop.x))
        ring.rotation.set(1.15, calm ? 0.4 : live.time * 0.9 + i, 0)
        ringMats[i].color.copy(st.col)
      }
      const ping = pings.current[i]
      if (ping) {
        const q = (live.time - n.at) / 0.9
        const on = n.at > 0 && q < 1 && !calm
        ping.visible = on
        if (on) { ping.scale.setScalar(1.4 + ease.out(q) * 2.6); pingMats[i].opacity = (1 - q) * 0.7; pingMats[i].color.copy(st.col) }
      }
    })
  })

  return (
    <group ref={group} visible={false}>
      <mesh ref={tube} material={mat} geometry={useMemo(() => new BufferGeometry(), [])} />
      <mesh ref={bead} geometry={geo.bead} material={nodeMats[0]} />
      {journey.map((j, i) => (
        <group key={j.year} ref={(g) => { nodes.current[i] = g }}>
          <mesh geometry={geo.node} material={nodeMats[i]} />
          <mesh ref={(m) => { rings.current[i] = m }} geometry={geo.ring} material={ringMats[i]} />
          <mesh ref={(m) => { pings.current[i] = m }} geometry={geo.ping} material={pingMats[i]} visible={false} />
        </group>
      ))}
    </group>
  )
}
