import { CanvasTexture, CustomBlending, type Material, MathUtils, OneMinusSrcAlphaFactor, SRGBColorSpace, SrcAlphaFactor } from 'three'

/** CSS pixels per world unit. The camera is placed so the z = 0 plane matches the page exactly. */
export const U = 100
export const FOV = 30

export type Box = { x: number; y: number; w: number; h: number }

/** A box on screen (CSS pixels) as a box on the z = 0 plane (world units, y up, origin at the centre). */
export function toWorld(r: { left: number; top: number; width: number; height: number }, vw: number, vh: number, out: Box): Box {
  out.x = (r.left + r.width / 2 - vw / 2) / U
  out.y = -(r.top + r.height / 2 - vh / 2) / U
  out.w = r.width / U
  out.h = r.height / U
  return out
}

export const lerpBox = (a: Box, b: Box, k: number, out: Box): Box => {
  out.x = MathUtils.lerp(a.x, b.x, k)
  out.y = MathUtils.lerp(a.y, b.y, k)
  out.w = MathUtils.lerp(a.w, b.w, k)
  out.h = MathUtils.lerp(a.h, b.h, k)
  return out
}

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
export const ease = { out: (t: number) => 1 - Math.pow(1 - t, 3), inOut: (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2), back: (t: number) => { const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2) } }

/** A critically damped spring towards a target: smooth, quick, never wobbly unless `bounce` says so. */
export function spring(s: { v: number; x: number }, target: number, dt: number, stiffness = 120, bounce = 0) {
  const damping = 2 * Math.sqrt(stiffness) * (1 - bounce)
  s.v += ((target - s.x) * stiffness - s.v * damping) * dt
  s.x += s.v * dt
  return s.x
}

/** A canvas you can draw on and use as a texture; redraw and call `flush()`. */
export function paper(w: number, h: number) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  return { canvas, ctx, texture, flush: () => { texture.needsUpdate = true } }
}

/** A soft round shadow, drawn once and shared. */
let blob: CanvasTexture | null = null
export function blobTexture() {
  if (blob) return blob
  const { ctx, texture } = paper(256, 256)
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128)
  g.addColorStop(0, 'rgba(255,255,255,1)')
  g.addColorStop(0.45, 'rgba(255,255,255,0.45)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 256, 256)
  blob = texture
  return texture
}

/**
 * Layers under the 3D, like cards and shadows: drawn first, blended over the paper, and never
 * hiding anything in front of them. Give the mesh a negative renderOrder.
 */
export function underlay<M extends Material>(m: M): M {
  m.transparent = false
  m.blending = CustomBlending
  m.blendSrc = SrcAlphaFactor
  m.blendDst = OneMinusSrcAlphaFactor
  m.depthWrite = false
  m.depthTest = false
  return m
}

/** A blurred rounded rectangle, for shadows under flat things. Sizes are in units of the rectangle's width. */
const softCache = new Map<string, { texture: CanvasTexture; w: number; h: number }>()
export function softRect(aspect: number, radius = 0.06, blur = 0.08) {
  const key = `${aspect.toFixed(3)}:${radius}:${blur}`
  const hit = softCache.get(key)
  if (hit) return hit
  const m = blur * 1.6
  const w = 1 + 2 * m
  const h = 1 / aspect + 2 * m
  const k = 256 / w
  const { ctx, texture } = paper(256, Math.max(8, Math.round(h * k)))
  const off = 4000
  ctx.shadowColor = '#fff'
  ctx.shadowBlur = blur * k
  ctx.shadowOffsetX = off
  ctx.fillStyle = '#fff'
  ctx.beginPath()
  ctx.roundRect(m * k - off, m * k, k, k / aspect, radius * k)
  ctx.fill()
  const out = { texture, w, h }
  softCache.set(key, out)
  return out
}

/** Smoothstep. */
export const smooth = (a: number, b: number, x: number) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t) }
