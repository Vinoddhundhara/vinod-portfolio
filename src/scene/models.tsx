import { useMemo } from 'react'
import { BoxGeometry, type BufferGeometry, CylinderGeometry, ExtrudeGeometry, type Material, MeshPhysicalMaterial, PlaneGeometry, Shape, ShapeGeometry } from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export type Kind = 'tv' | 'windows' | 'phone' | 'wide' | 'laptop'
export const KIND: Record<string, Kind> = { easyboard: 'tv', careloop: 'windows', healthcare: 'phone', ott: 'wide', intentguard: 'laptop' }
/** Each model sits around its own centre; this is its size as first seen, in the model's units. */
export const DIMS: Record<Kind, { w: number; h: number }> = {
  tv: { w: 1.03, h: 0.78 },
  windows: { w: 1.14, h: 0.8 },
  phone: { w: 0.5, h: 1.0 },
  wide: { w: 1.02, h: 0.64 },
  laptop: { w: 1.02, h: 0.84 },
}

export type Kit = { dark: Material; white: Material; silver: Material; black: Material; pink: Material; deck: Material }
export function makeKit(deck: Material): Kit {
  return {
    dark: new MeshPhysicalMaterial({ color: '#1a1e33', roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.12, envMapIntensity: 1.1 }),
    white: new MeshPhysicalMaterial({ color: '#f5f6fc', roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.16, envMapIntensity: 1 }),
    silver: new MeshPhysicalMaterial({ color: '#d5d8e3', metalness: 0.6, roughness: 0.3, clearcoat: 0.5, clearcoatRoughness: 0.2, envMapIntensity: 1.15 }),
    black: new MeshPhysicalMaterial({ color: '#06070d', roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.2 }),
    pink: new MeshPhysicalMaterial({ color: '#f1c3d4', metalness: 0.35, roughness: 0.26, clearcoat: 1, clearcoatRoughness: 0.1, envMapIntensity: 1.2 }),
    deck,
  }
}

function roundedRect(w: number, h: number, r: number) {
  const s = new Shape()
  const x = -w / 2
  const y = -h / 2
  s.moveTo(x + r, y)
  s.lineTo(x + w - r, y)
  s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false)
  s.lineTo(x + w, y + h - r)
  s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false)
  s.lineTo(x + r, y + h)
  s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false)
  s.lineTo(x, y + r)
  s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false)
  return s
}

/** A thin slab with big rounded corners and soft edges: phones, windows, lids. Centred, front face at +depth/2. */
export function slab(w: number, h: number, depth: number, r: number, bevel = Math.min(0.01, depth * 0.3)) {
  const g = new ExtrudeGeometry(roundedRect(w - 2 * bevel, h - 2 * bevel, Math.max(0.002, r - bevel)), { depth: depth - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 4, curveSegments: 10 })
  g.translate(0, 0, -(depth - 2 * bevel) / 2)
  return toCreasedNormals(g, 0.7)
}
/** A flat rounded rectangle whose texture spans it exactly. */
export function flatRect(w: number, h: number, r: number) {
  const g = new ShapeGeometry(roundedRect(w, h, r), 10)
  const p = g.attributes.position
  const uv = g.attributes.uv
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5)
  return g
}

/** Bends a geometry around a vertical axis in front of it, like a curved monitor. */
function bend<T extends BufferGeometry>(g: T, R: number): T {
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const a = p.getX(i) / R
    const rad = R - p.getZ(i)
    p.setXYZ(i, rad * Math.sin(a), p.getY(i), R - rad * Math.cos(a))
  }
  g.computeVertexNormals()
  return g
}

type ModelProps = { kit: Kit; screen: Material; tint?: Material[] }

function Tv({ kit, screen }: ModelProps) {
  const sw = 1
  const sh = 0.5625
  const bz = 0.014
  const d = 0.034
  const g = useMemo(() => ({
    body: new RoundedBoxGeometry(sw + 2 * bz, sh + 2 * bz, d, 4, 0.012),
    back: new RoundedBoxGeometry(0.66, 0.36, 0.05, 4, 0.024),
    screen: new PlaneGeometry(sw, sh),
    neck: new RoundedBoxGeometry(0.055, 0.2, 0.024, 3, 0.011),
    foot: new RoundedBoxGeometry(0.36, 0.018, 0.17, 4, 0.008),
  }), [])
  const top = sh / 2 + bz
  return (
    <group position-y={0.09}>
      <mesh geometry={g.body} material={kit.dark} />
      <mesh geometry={g.back} material={kit.dark} position-z={-0.028} />
      <mesh geometry={g.screen} material={screen} position-z={d / 2 + 0.0006} />
      <mesh geometry={g.neck} material={kit.silver} position={[0, -top - 0.06, -0.034]} />
      <mesh geometry={g.foot} material={kit.silver} position={[0, -top - 0.17, -0.03]} />
    </group>
  )
}

function Windows({ kit, screen, tint = [] }: ModelProps) {
  const sw = 0.97
  const sh = sw / (1600 / 1030)
  const pad = 0.015
  const d = 0.022
  const g = useMemo(() => ({ body: slab(sw + 2 * pad, sh + 2 * pad, d, 0.034, 0.006), screen: flatRect(sw, sh, 0.022) }), [sh])
  const layers: [x: number, y: number, z: number, s: number, m: Material][] = [
    [0.19, 0.15, -0.3, 0.86, tint[1] ?? screen],
    [0.095, 0.075, -0.15, 0.93, tint[0] ?? screen],
    [0, 0, 0, 1, screen],
  ]
  return (
    <group position={[-0.06, -0.055, 0.08]}>
      {layers.map(([x, y, z, s, m], i) => (
        <group key={i} position={[x, y, z]} scale={s}>
          <mesh geometry={g.body} material={kit.white} />
          <mesh geometry={g.screen} material={m} position-z={d / 2 + 0.0006} />
        </group>
      ))}
    </group>
  )
}

function Phone({ kit, screen }: ModelProps) {
  const w = 0.49
  const h = 1
  const d = 0.05
  const sw = 0.452
  const sh = sw / 0.48
  const g = useMemo(() => ({
    body: slab(w, h, d, 0.078, 0.014),
    glass: flatRect(w - 0.014, h - 0.014, 0.071),
    screen: new PlaneGeometry(sw, sh),
    bump: slab(0.18, 0.18, 0.014, 0.05, 0.004),
    lens: new CylinderGeometry(0.031, 0.031, 0.012, 28).rotateX(Math.PI / 2),
    button: new RoundedBoxGeometry(0.01, 0.09, 0.022, 2, 0.004),
  }), [sh])
  return (
    <group>
      <mesh geometry={g.body} material={kit.pink} />
      <mesh geometry={g.glass} material={kit.black} position-z={d / 2 + 0.0004} />
      <mesh geometry={g.screen} material={screen} position-z={d / 2 + 0.0009} />
      <group position={[-0.12, 0.37, -d / 2 - 0.006]}>
        <mesh geometry={g.bump} material={kit.pink} />
        <mesh geometry={g.lens} material={kit.black} position={[-0.035, 0.035, -0.008]} />
        <mesh geometry={g.lens} material={kit.black} position={[-0.035, -0.035, -0.008]} />
        <mesh geometry={g.lens} material={kit.black} position={[0.04, 0, -0.006]} scale={0.45} />
      </group>
      <mesh geometry={g.button} material={kit.pink} position={[w / 2 + 0.002, 0.2, 0]} />
      <mesh geometry={g.button} material={kit.pink} position={[-w / 2 - 0.002, 0.24, 0]} scale-y={0.6} />
      <mesh geometry={g.button} material={kit.pink} position={[-w / 2 - 0.002, 0.13, 0]} />
    </group>
  )
}

function Wide({ kit, screen }: ModelProps) {
  const sw = 1
  const sh = sw / (1680 / 720)
  const bz = 0.012
  const d = 0.026
  const R = 1.25
  const g = useMemo(() => ({
    body: bend(new BoxGeometry(sw + 2 * bz, sh + 2 * bz, d, 64, 1, 1), R),
    back: bend(new BoxGeometry(0.56, 0.24, 0.04, 24, 1, 1).translate(0, 0, -0.03), R),
    screen: bend(new PlaneGeometry(sw, sh, 64, 1).translate(0, 0, d / 2 + 0.0006), R),
    neck: new RoundedBoxGeometry(0.05, 0.22, 0.024, 3, 0.011),
    foot: new RoundedBoxGeometry(0.34, 0.016, 0.18, 4, 0.007),
  }), [sh])
  const top = sh / 2 + bz
  return (
    <group position-y={0.085}>
      <mesh geometry={g.body} material={kit.dark} />
      <mesh geometry={g.back} material={kit.dark} />
      <mesh geometry={g.screen} material={screen} />
      <mesh geometry={g.neck} material={kit.silver} position={[0, -top - 0.07, -0.05]} />
      <mesh geometry={g.foot} material={kit.silver} position={[0, -top - 0.175, -0.045]} />
    </group>
  )
}

function Laptop({ kit, screen }: ModelProps) {
  const w = 1
  const depth = 0.68
  const base = 0.026
  const lidH = 0.66
  const sw = 0.95
  const sh = sw / (1600 / 1030)
  const g = useMemo(() => ({
    base: new RoundedBoxGeometry(w, base, depth, 4, 0.012),
    deck: new PlaneGeometry(0.92, 0.6).rotateX(-Math.PI / 2),
    lid: new RoundedBoxGeometry(w, lidH, 0.014, 4, 0.0069),
    bezel: flatRect(w - 0.014, lidH - 0.014, 0.02),
    screen: new PlaneGeometry(sw, sh),
  }), [sh])
  return (
    <group rotation-x={0.34}>
      <group position={[0, -0.27, 0.1]}>
        <mesh geometry={g.base} material={kit.silver} position-y={base / 2} />
        <mesh geometry={g.deck} material={kit.deck} position={[0, base + 0.0006, 0.01]} />
        <group position={[0, base, -depth / 2 + 0.008]} rotation-x={-0.26}>
          <mesh geometry={g.lid} material={kit.silver} position-y={lidH / 2} />
          <mesh geometry={g.bezel} material={kit.black} position={[0, lidH / 2, 0.0072]} />
          <mesh geometry={g.screen} material={screen} position={[0, lidH / 2 + 0.008, 0.0078]} />
        </group>
      </group>
    </group>
  )
}

export function Model({ kind, ...props }: ModelProps & { kind: Kind }) {
  if (kind === 'tv') return <Tv {...props} />
  if (kind === 'windows') return <Windows {...props} />
  if (kind === 'phone') return <Phone {...props} />
  if (kind === 'wide') return <Wide {...props} />
  return <Laptop {...props} />
}

/** The laptop's keyboard deck, drawn once. */
export function drawDeck(c: CanvasRenderingContext2D, W: number, H: number) {
  c.fillStyle = '#e4e6ee'
  c.fillRect(0, 0, W, H)
  const kx = W * 0.06
  const kw = W * 0.88
  const rows = 6
  const ky = H * 0.06
  const kh = H * 0.5
  for (let r = 0; r < rows; r++) {
    const n = r === 0 ? 14 : 13
    const gap = W * 0.006
    const h = (kh - gap * (rows - 1)) / rows
    const w = (kw - gap * (n - 1)) / n
    for (let k = 0; k < n; k++) {
      c.fillStyle = '#2b3047'
      c.beginPath()
      c.roundRect(kx + k * (w + gap), ky + r * (h + gap), w, r === 0 ? h * 0.7 : h, h * 0.18)
      c.fill()
    }
  }
  c.fillStyle = '#d3d6e0'
  c.beginPath()
  c.roundRect(W * 0.32, H * 0.62, W * 0.36, H * 0.33, H * 0.04)
  c.fill()
}
