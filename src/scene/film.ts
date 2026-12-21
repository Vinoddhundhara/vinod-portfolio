import { MeshBasicMaterial, NoColorSpace, type Texture, Vector2, Vector3, Vector4 } from 'three'
import type { Spot } from './spots'

/**
 * Video on the streaming and signage screens. The picture is painted on the graphics card every
 * frame, so it plays smoothly even on phones; the canvas only draws the controls over it, and
 * leaves a clear hole where the picture goes.
 */
const PARS = /* glsl */ `
uniform float uFilmT, uPlay, uProgress, uWarm;
uniform vec4 uRect, uBar;
uniform vec2 uPx;
uniform vec3 uBarColor;
vec3 fDecode(vec3 c) { return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(vec3(0.04045), c)); }
float fHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float fRidge(float x, float t, float f, float a) {
  return sin(x * f + t) * a + sin(x * f * 2.17 - t * 1.31 + 1.7) * a * 0.45 + sin(x * f * 4.6 + t * 0.6) * a * 0.18;
}
// One shot: a sky, a sun (or moon at night), and three layers of waves rolling past at their own speeds.
vec3 fShot(vec2 p, float asp, float t, float night) {
  bool warm = uWarm > 0.5;
  vec3 top = mix(warm ? vec3(1.0, 0.85, 0.78) : vec3(0.66, 0.78, 1.0), warm ? vec3(0.13, 0.11, 0.33) : vec3(0.09, 0.13, 0.35), night);
  vec3 mid = mix(warm ? vec3(1.0, 0.76, 0.84) : vec3(0.80, 0.72, 1.0), warm ? vec3(0.37, 0.27, 0.63) : vec3(0.27, 0.31, 0.69), night);
  vec3 low = mix(warm ? vec3(0.79, 0.71, 1.0) : vec3(1.0, 0.83, 0.88), warm ? vec3(0.86, 0.56, 0.78) : vec3(0.67, 0.55, 0.9), night);
  float y = p.y;
  float x = p.x * asp;
  vec3 col = mix(low, mid, smoothstep(0.0, 0.55, y));
  col = mix(col, top, smoothstep(0.5, 1.0, y));
  vec2 g = floor(vec2(x, y) * 70.0);
  col += step(0.986, fHash(g)) * (0.55 + 0.45 * sin(t * 3.0 + fHash(g + 7.0) * 40.0)) * smoothstep(0.4, 0.85, y) * night * 0.9;
  vec2 sc = vec2(asp * 0.68 + sin(t * 0.07) * 0.05 * asp, mix(0.63, 0.7, night) + sin(t * 0.11) * 0.03);
  float d = length(vec2(x, y) - sc);
  float R = mix(0.16, 0.11, night);
  float e = fwidth(d) * 1.2;
  col = mix(col, vec3(1.0, 0.99, 0.97), smoothstep(R + e, R - e, d) * 0.93);
  col += vec3(1.0, 0.93, 0.9) * exp(-d * d * 16.0) * mix(0.3, 0.18, night);
  float aa = fwidth(y) * 1.3;
  float h1 = 0.44 + fRidge(x, t * 0.55, 3.1, 0.035);
  float h2 = 0.31 + fRidge(x + 3.0, t * 0.85 + 2.0, 2.4, 0.045);
  float h3 = 0.16 + fRidge(x + 7.0, t * 1.25 + 4.0, 1.9, 0.05);
  col = mix(col, mix(col, vec3(1.0), 0.38 * (1.0 - night * 0.5)), smoothstep(h1 + aa, h1 - aa, y));
  float glint = smoothstep(h1, h1 - 0.14, y) * exp(-pow((x - sc.x) * 3.2, 2.0)) * (0.5 + 0.5 * sin(y * 170.0 - t * 4.0 + x * 9.0));
  col += glint * 0.2 * (1.0 - night * 0.4);
  col = mix(col, mix(vec3(0.55, 0.47, 1.0), vec3(0.3, 0.25, 0.72), night), 0.42 * smoothstep(h2 + aa, h2 - aa, y));
  col = mix(col, mix(vec3(0.35, 0.43, 0.9), vec3(0.15, 0.15, 0.45), night), 0.55 * smoothstep(h3 + aa, h3 - aa, y));
  return col;
}
// The picture, in the page's colours: a slow push in, and a cut between dusk and night.
vec3 fFilm(vec2 p, float asp) {
  float t = uFilmT;
  float z = 1.0 + 0.06 * (0.5 + 0.5 * sin(t * 0.09));
  p = vec2(0.5) + (p - vec2(0.5)) / z;
  float ph = fract(t / 22.0);
  float night = smoothstep(0.47, 0.53, ph) * (1.0 - smoothstep(0.965, 1.0, ph));
  vec3 col = fShot(p, asp, t, night);
  float cut = exp(-pow((ph - 0.5) * 36.0, 2.0)) + exp(-pow((ph - 0.983) * 36.0, 2.0));
  col *= 1.0 - 0.3 * cut;
  return col * mix(0.78, 1.0, uPlay);
}
`

const APPLY = /* glsl */ `
#ifdef USE_MAP
{
  // The canvas is uploaded premultiplied and undecoded, so the controls lay over the picture exactly as a browser would draw them.
  vec3 srgb = sampledDiffuseColor.rgb;
  vec2 fpx = vec2(vMapUv.x, 1.0 - vMapUv.y) * uPx;
  vec2 fp = (fpx - uRect.xy) / max(uRect.zw, vec2(1.0));
  if (uRect.z > 0.0 && fp.x >= 0.0 && fp.x <= 1.0 && fp.y >= 0.0 && fp.y <= 1.0) {
    srgb += fFilm(vec2(fp.x, 1.0 - fp.y), uRect.z / uRect.w) * (1.0 - sampledDiffuseColor.a);
    // How far the video has played: the filled part of the bar, over the controls.
    if (uBar.z > 0.0) {
      float r = uBar.w * 0.5;
      vec2 q = fpx - vec2(uBar.x + r, uBar.y + r);
      q.x -= clamp(q.x, 0.0, max(0.0, uBar.z * uProgress - uBar.w));
      float dd = length(q) - r;
      float e = fwidth(dd);
      srgb = mix(srgb, uBarColor, smoothstep(e, -e, dd));
    }
  }
  diffuseColor.rgb = fDecode(srgb);
}
#endif
`

export type Film = ReturnType<typeof filmMaterial>

export function filmMaterial(map: Texture, W: number, H: number) {
  map.colorSpace = NoColorSpace
  map.premultiplyAlpha = true
  const uniforms = {
    uFilmT: { value: 0 },
    uPlay: { value: 1 },
    uProgress: { value: 0.2 },
    uWarm: { value: 1 },
    uRect: { value: new Vector4(0, 0, 0, 0) },
    uBar: { value: new Vector4(0, 0, 0, 0) },
    uPx: { value: new Vector2(W, H) },
    uBarColor: { value: new Vector3(1, 1, 1) },
  }
  const mat = new MeshBasicMaterial({ map, toneMapped: false })
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms)
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${PARS}`)
      .replace('#include <map_fragment>', `#include <map_fragment>\n${APPLY}`)
  }
  mat.customProgramCacheKey = () => 'film'
  /** Points the picture at a spot (or nowhere). */
  const aim = (spot: Spot | null) => {
    uniforms.uRect.value.set(...(spot?.rect ?? [0, 0, 0, 0]))
    uniforms.uBar.value.set(...(spot?.bar ?? [0, 0, 0, 0]))
    uniforms.uWarm.value = spot?.warm ? 1 : 0
    // White on the streaming player, the page's blue on the signage player's white bar.
    if (spot?.warm) uniforms.uBarColor.value.set(1, 1, 1)
    else uniforms.uBarColor.value.set(0.176, 0.333, 0.961)
  }
  return { mat, uniforms, aim }
}
