import { useFrame, useThree } from '@react-three/fiber'
import { useMemo } from 'react'
import { Color, ShaderMaterial, Vector2 } from 'three'
import { projectTones } from '@/core/palette'
import { live, useStore } from '@/core/store'
import { projects } from '@/data/content'

/** Light for each section: the paper, a big glow from the top right, a softer one from the bottom left. */
const KEYS: [base: string, a: string, b: string, ax: number, ay: number, bx: number, by: number, grid: number][] = [
  ['#f5f7ff', '#5f8cff', '#ddd3ff', 0.95, 1.08, 0.02, -0.06, 0.07],
  ['#f5f7ff', '#a5c2ff', '#ffd9e7', 1.02, 0.92, -0.04, 0.12, 0.045],
  ['#f6f5ff', '#cbb6ff', '#bfe5ff', 0.96, 0.98, 0.0, 0.02, 0.045],
  ['#f6f7ff', '#b4c9ff', '#ffdfcd', 1.04, 1.0, -0.03, 0.05, 0.04],
  ['#fbf7ff', '#ffd2bf', '#c5e2ff', 0.98, 0.96, 0.02, 0.0, 0.045],
  ['#f5f7ff', '#6f97ff', '#ffd2e2', 0.96, 1.06, 0.0, -0.04, 0.06],
]
const cols = KEYS.map((k) => k.slice(0, 3).map((h) => new Color(h as string)))

const vertex = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 1.0, 1.0); }
`
const fragment = /* glsl */ `
uniform vec2 uRes;
uniform float uTime, uGrid, uGutter, uDpr;
uniform vec3 uBase, uA, uB, uInk;
uniform vec2 uPa, uPb;
varying vec2 vUv;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  vec2 px = vec2(vUv.x, 1.0 - vUv.y) * uRes;
  float aspect = uRes.x / uRes.y;
  vec2 drift = vec2(sin(uTime * 0.07), cos(uTime * 0.05)) * 0.03;
  vec2 qa = (vUv - uPa - drift) * vec2(aspect, 1.0);
  vec2 qb = (vUv - uPb + drift) * vec2(aspect, 1.0);
  vec3 col = uBase;
  col = mix(col, uA, exp(-dot(qa, qa) * 1.7) * 0.92);
  col = mix(col, uB, exp(-dot(qb, qb) * 2.3) * 0.85);
  // Guides down the page, on the edges of the layout's columns.
  float cw = min(uRes.x - 2.0 * uGutter, 1312.0);
  float left = (uRes.x - cw) * 0.5;
  float lines = 0.0;
  for (int k = 0; k <= 4; k++) {
    float x = left + cw * float(k) / 4.0;
    lines += 1.0 - smoothstep(0.0, 0.9, abs(px.x - x));
  }
  col = mix(col, uInk, clamp(lines, 0.0, 1.0) * uGrid);
  col += (hash(floor(px * uDpr) + fract(uTime)) - 0.5) * 0.014;
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}
`

/** The paper behind everything: drawn in WebGL so the glass has something to bend. */
export function Backdrop() {
  const { size, viewport } = useThree()
  const material = useMemo(() => new ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    depthWrite: false,
    toneMapped: false,
    uniforms: {
      uRes: { value: new Vector2() }, uTime: { value: 0 }, uGrid: { value: 0.05 }, uGutter: { value: 40 }, uDpr: { value: 1 },
      uBase: { value: new Color() }, uA: { value: new Color() }, uB: { value: new Color() }, uInk: { value: new Color('#0c1846') },
      uPa: { value: new Vector2() }, uPb: { value: new Vector2() },
    },
  }), [])
  const tint = useMemo(() => ({ a: new Color(), b: new Color(), mix: 0 }), [])

  useFrame((_, dt) => {
    const u = material.uniforms
    u.uRes.value.set(size.width, size.height)
    u.uDpr.value = viewport.dpr
    u.uTime.value = live.time
    u.uGutter.value = Math.min(60, Math.max(20, size.width * 0.042))
    const t = Math.min(KEYS.length - 1, Math.max(0, live.at))
    const i = Math.min(KEYS.length - 2, Math.floor(t))
    const f = (() => { const x = Math.min(1, Math.max(0, (t - i - 0.62) / 0.38)); return x * x * (3 - 2 * x) })()
    const [a, b] = [KEYS[i], KEYS[i + 1]]
    u.uBase.value.copy(cols[i][0]).lerp(cols[i + 1][0], f)
    u.uA.value.copy(cols[i][1]).lerp(cols[i + 1][1], f)
    u.uB.value.copy(cols[i][2]).lerp(cols[i + 1][2], f)
    u.uPa.value.set(a[3] + (b[3] - a[3]) * f, a[4] + (b[4] - a[4]) * f)
    u.uPb.value.set(a[5] + (b[5] - a[5]) * f, a[6] + (b[6] - a[6]) * f)
    // The column guides belong to the wide layout; on a phone they only cut through the words.
    u.uGrid.value = size.width < 768 ? 0 : a[7] + (b[7] - a[7]) * f
    // An open project tints the light with its own colours.
    const p = useStore.getState().project
    if (p !== null) { const tone = projectTones[projects[p].id]; tint.a.set(tone.glow); tint.b.set(tone.a) }
    tint.mix += ((p !== null ? 1 : 0) - tint.mix) * Math.min(1, dt * 3)
    if (tint.mix > 0.001) {
      u.uA.value.lerp(tint.a, tint.mix * 0.85)
      u.uB.value.lerp(tint.b, tint.mix * 0.8)
      u.uGrid.value *= 1 - tint.mix * 0.6
    }
  })

  return (
    <mesh material={material} frustumCulled={false} renderOrder={-1000}>
      <planeGeometry args={[2, 2]} />
    </mesh>
  )
}
