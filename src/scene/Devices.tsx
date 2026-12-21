import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { Color, type Group, type Material, type Mesh, MeshBasicMaterial, MeshPhysicalMaterial, ShaderMaterial, Vector2 } from 'three'
import { onScreen, rectOf } from '@/core/anchors'
import { getSpin } from '@/core/drag'
import { projectTones } from '@/core/palette'
import { live, useStore } from '@/core/store'
import { projects } from '@/data/content'
import { drawProject, SCREEN } from './draw'
import { fonts, fontsReady } from './fonts'
import { type Film, filmMaterial } from './film'
import { DIMS, drawDeck, KIND, type Kit, makeKit, Model } from './models'
import { blobTexture, type Box, clamp01, lerpBox, paper, spring, toWorld, U, underlay } from './place'
import { filmSpot, hasFilm } from './spots'

type Sheet = ReturnType<typeof paper>

/** Draws one project screen at feature `f`, then a faint sheen, as on real glass. */
function paintScreen(screen: Screen, id: string, k: number, f: number, t: number, playing: boolean) {
  const { sheet, film } = screen
  const c = sheet.ctx
  const { w, h } = SCREEN[id]
  film?.aim(filmSpot(id, f, w, h))
  c.save()
  c.setTransform(k, 0, 0, k, 0, 0)
  c.clearRect(0, 0, w, h)
  drawProject(c, id, f, t, playing)
  if (id !== 'healthcare') {
    const g = c.createLinearGradient(0, 0, w, h)
    g.addColorStop(0, 'rgba(255,255,255,0.10)')
    g.addColorStop(0.42, 'rgba(255,255,255,0.02)')
    g.addColorStop(0.43, 'rgba(255,255,255,0)')
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
  }
  c.restore()
  sheet.flush()
}

const cardVertex = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`
const cardFragment = /* glsl */ `
uniform vec2 uSize, uPointer;
uniform float uRadius, uOpacity, uHover;
uniform vec3 uA, uB, uGlow;
varying vec2 vUv;
float box(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
void main() {
  vec2 p = (vUv - 0.5) * uSize;
  float d = box(p, uSize * 0.5, uRadius);
  float a = clamp(0.5 - d, 0.0, 1.0);
  vec3 col = mix(uB, uA, smoothstep(0.05, 1.0, vUv.y));
  vec2 q = (vUv - vec2(0.5, 0.56)) * vec2(uSize.x / uSize.y, 1.0);
  col = mix(col, uGlow, exp(-dot(q, q) * 4.5) * 0.6);
  col = mix(col, uB * 1.02, smoothstep(0.34, 0.0, vUv.y) * 0.65);
  vec2 m = (vUv - uPointer) * vec2(uSize.x / uSize.y, 1.0);
  col += vec3(1.0) * exp(-dot(m, m) * 9.0) * 0.16 * uHover;
  float rim = clamp(1.0 - abs(d + 1.25), 0.0, 1.0);
  col = mix(col, vec3(1.0), rim * 0.7);
  gl_FragColor = vec4(col, a * uOpacity);
  #include <colorspace_fragment>
}
`
function cardMaterial(tone: { a: string; b: string; glow: string }) {
  return underlay(new ShaderMaterial({
    vertexShader: cardVertex,
    fragmentShader: cardFragment,
    toneMapped: false,
    uniforms: {
      uSize: { value: new Vector2(1, 1) }, uPointer: { value: new Vector2(0.5, 0.5) }, uRadius: { value: 35 }, uOpacity: { value: 0 }, uHover: { value: 0 },
      uA: { value: new Color(tone.a) }, uB: { value: new Color(tone.b) }, uGlow: { value: new Color(tone.glow) },
    },
  }))
}

type Screen = { sheet: Sheet; mat: MeshBasicMaterial; tint: Material[]; film: Film | null }

/** The five projects, each on its own device, standing on a card beside its text. Open one and it flies to the detail view. */
export function Devices() {
  const quality = useStore((s) => s.quality)
  const k = quality === 'high' ? 1 : 0.6
  const deck = useMemo(() => {
    const sheet = paper(512, 334)
    drawDeck(sheet.ctx, 512, 334)
    sheet.flush()
    return new MeshPhysicalMaterial({ map: sheet.texture, metalness: 0.5, roughness: 0.34, clearcoat: 0.4, envMapIntensity: 1.1 })
  }, [])
  const kit = useMemo(() => makeKit(deck), [deck])
  const screens = useMemo<Screen[]>(() => projects.map((p) => {
    const { w, h } = SCREEN[p.id]
    const sheet = paper(Math.round(w * k), Math.round(h * k))
    const film = hasFilm(p.id) ? filmMaterial(sheet.texture, w, h) : null
    const mat = film?.mat ?? new MeshBasicMaterial({ map: sheet.texture, toneMapped: false, alphaTest: p.id === 'healthcare' ? 0.5 : 0 })
    const tint = p.id === 'careloop' ? ['#cfeee2', '#d9e4ff'].map((c) => new MeshBasicMaterial({ map: sheet.texture, color: c, toneMapped: false })) : []
    return { sheet, mat, tint, film }
  }), [k])
  return <>{projects.map((p, i) => <Device key={p.id} i={i} kit={kit} screen={screens[i]} k={k} />)}</>
}

function Device({ i, kit, screen, k }: { i: number; kit: Kit; screen: Screen; k: number }) {
  const p = projects[i]
  const kind = KIND[p.id]
  const dims = DIMS[kind]
  const { size, gl } = useThree()
  const root = useRef<Group>(null!)
  const model = useRef<Group>(null!)
  const card = useRef<Mesh>(null!)
  const shadow = useRef<Mesh>(null!)
  const cardMat = useMemo(() => cardMaterial(projectTones[p.id]), [p.id])
  const shade = useMemo(() => underlay(new MeshBasicMaterial({ map: blobTexture(), color: '#1d2d78', opacity: 0, toneMapped: false })), [])
  const st = useMemo(() => ({
    list: { x: 0, y: 0, w: 1, h: 1 } as Box,
    detail: { x: 0, y: 0, w: 1, h: 1 } as Box,
    hasDetail: false,
    cur: { x: 0, y: 0, w: 1, h: 1 } as Box,
    k: { x: 0, v: 0 },
    out: 0,
    fade: 0,
    hover: 0,
    yaw: { x: 0, v: 0 },
    pitch: { x: 0, v: 0 },
    drawnF: -1,
    drawnT: -99,
    drawnFonts: -1,
    feature: -1,
    wasOpen: false,
    key: -1,
    play: 1,
  }), [])

  useEffect(() => { st.drawnF = -1 }, [screen, st])
  useEffect(() => { fontsReady.then(() => { st.drawnF = -1 }) }, [st])

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 1 / 30)
    const t = live.time
    const { project, feature, calm, quality, playing } = useStore.getState()
    const open = project === i
    const other = project !== null && !open
    const r = rectOf(`stage-${p.id}`, live.frame)
    const vw = size.width
    const vh = size.height

    // The card stays on the page and fades with it.
    st.fade += ((project === null ? 1 : 0) - st.fade) * Math.min(1, dt * 4)
    const cardOn = onScreen(r, 0.1) && st.fade > 0.01
    card.current.visible = cardOn
    if (cardOn && r) {
      toWorld(r, vw, vh, st.list)
      card.current.position.set(st.list.x, st.list.y, 0)
      card.current.scale.set(st.list.w, st.list.h, 1)
      const u = cardMat.uniforms
      u.uSize.value.set(r.width, r.height)
      u.uOpacity.value = st.fade
      const inside = live.touched && live.client.x > r.left && live.client.x < r.right && live.client.y > r.top && live.client.y < r.bottom
      st.hover += ((inside ? 1 : 0) - st.hover) * Math.min(1, dt * 5)
      u.uHover.value = st.hover
      if (inside) u.uPointer.value.set((live.client.x - r.left) / r.width, 1 - (live.client.y - r.top) / r.height)
    }

    // Where the device should be: its card, the detail view, or somewhere between.
    if (r) {
      toWorld(r, vw, vh, st.list)
      const lim = vh / U
      st.list.y = Math.max(-lim * 1.3, Math.min(lim * 1.3, st.list.y))
    }
    const dr = rectOf('detail-stage', live.frame)
    if (dr && dr.width > 0) { toWorld(dr, vw, vh, st.detail); st.hasDetail = true }
    if (open && !st.wasOpen) { const s = getSpin('detail'); s.yaw = 0; s.pitch = 0; s.v = 0; st.feature = feature }
    st.wasOpen = open
    if (other) {
      st.out = Math.min(1, st.out + dt * 3.2)
      if (st.out >= 1) { st.k.x = 0; st.k.v = 0 }
    } else st.out = 0
    if (!other) {
      if (calm) st.k.x += ((open && st.hasDetail ? 1 : 0) - st.k.x) * Math.min(1, dt * 7)
      else spring(st.k, open && st.hasDetail ? 1 : 0, dt, 46, 0.06)
    }
    const kk = clamp01(st.k.x)
    const f = open ? feature : 0
    // Video screens redraw their canvas only when the controls change; the picture itself plays on the graphics card.
    const spot = screen.film ? filmSpot(p.id, f, SCREEN[p.id].w, SCREEN[p.id].h) : null
    const key = spot ? (p.id === 'ott' && f === 1 && !calm ? Math.floor(t * 0.8) % 8 : 0) * 2 + (playing ? 1 : 0) : -1
    if (f !== st.drawnF || st.drawnFonts !== fonts.version || key !== st.key) {
      paintScreen(screen, p.id, k, f, calm ? 2 : t, playing)
      if (st.drawnF === -1) gl.initTexture(screen.sheet.texture)
      st.drawnF = f
      st.drawnT = t
      st.drawnFonts = fonts.version
      st.key = key
    }
    if (screen.film) {
      const u = screen.film.uniforms
      st.play += ((playing ? 1 : 0) - st.play) * Math.min(1, dt * 5)
      u.uPlay.value = st.play
      u.uFilmT.value += dt * st.play * (calm ? 0.25 : 1)
      u.uProgress.value = 0.12 + ((u.uFilmT.value * 0.011) % 0.86)
    }
    const shown = (project === null && onScreen(r, 0.15)) || open || (kk > 0.002 && st.out < 1)
    root.current.visible = shown
    if (!shown) return

    lerpBox(st.list, st.hasDetail ? st.detail : st.list, kk, st.cur)
    const fitList = Math.min((st.list.w * 0.76) / dims.w, (st.list.h * (kind === 'phone' ? 0.78 : 0.72)) / dims.h)
    const fitDetail = st.hasDetail ? Math.min((st.detail.w * 0.84) / dims.w, (st.detail.h * 0.76) / dims.h) : fitList
    const lift = Math.sin(kk * Math.PI)
    const s = (fitList + (fitDetail - fitList) * kk) * (1 - st.out * st.out * (3 - 2 * st.out))
    root.current.position.set(st.cur.x, st.cur.y + (calm ? 0 : Math.sin(t * 0.9 + i * 1.7) * 0.03 * fitList), lift * 1.6)
    root.current.scale.setScalar(Math.max(1e-4, s))

    // How it is turned: a three-quarter view that follows the scroll, the pointer, and any drag.
    const ls = getSpin(p.id)
    const ds = getSpin('detail')
    for (const sp of open ? [ls, ds] : [ls]) {
      if (sp.held) continue
      sp.yaw += sp.v
      sp.v *= Math.pow(0.9, dt * 60)
      if (Math.abs(sp.v) < 0.004) {
        const home = Math.round(sp.yaw / (Math.PI * 2)) * Math.PI * 2
        sp.yaw += (home - sp.yaw) * Math.min(1, dt * 1.6)
        sp.pitch += (0 - sp.pitch) * Math.min(1, dt * 1.6)
      }
    }
    const pass = r ? clamp01((vh - r.top) / (vh + r.height)) : 0.5
    const facing = i % 2 ? 1 : -1
    const hx = st.hover * (r ? (live.client.x - r.left) / r.width - 0.5 : 0)
    const hy = st.hover * (r ? (live.client.y - r.top) / r.height - 0.5 : 0)
    const still = calm ? 0 : 1
    // In the swipe row, a device turns to face the middle as it slides in from the side.
    const slide = r && vw < 1024 ? (r.left + r.width / 2) / vw - 0.5 : 0
    const listYaw = (vw < 1024 ? -0.22 : facing * 0.32) - slide * 1.25 + (0.5 - pass) * 0.6 * still + hx * 0.4 * still + ls.yaw
    const listPitch = 0.05 + (pass - 0.5) * 0.22 * still + hy * 0.24 * still + ls.pitch
    const detailYaw = -0.3 + Math.sin(t * 0.4) * 0.1 * still + ds.yaw
    const detailPitch = 0.07 + Math.sin(t * 0.33) * 0.03 * still + ds.pitch
    const yaw = listYaw + (detailYaw - listYaw) * kk + lift * 0.9 * still
    const pitch = listPitch + (detailPitch - listPitch) * kk
    const held = ls.held || ds.held
    if (open && feature !== st.feature) { st.feature = feature; if (!calm) st.yaw.v += 2.4 }
    spring(st.yaw, yaw, dt, held ? 600 : 70, held ? 0 : 0.12)
    spring(st.pitch, pitch, dt, held ? 600 : 70)
    model.current.rotation.set(st.pitch.x, st.yaw.x, 0)

    shade.opacity = 0.24 * (1 - st.out) * (1 - lift * 0.7)
    shadow.current.scale.set(dims.w * 0.95, dims.w * 0.16, 1)
    shadow.current.position.set(0, -dims.h / 2 - 0.035, 0)

    // While it is on show, the screen moves a little: redrawn a few times a second.
    const rate = spot ? 0 : open ? (quality === 'high' ? 15 : 8) : quality === 'high' && project === null ? 6 : 0
    if (!calm && rate > 0 && t - st.drawnT > 1 / rate && (open || onScreen(r, 0))) {
      paintScreen(screen, p.id, k, f, t, playing)
      st.drawnT = t
    }
  })

  return (
    <>
      <mesh ref={card} material={cardMat} renderOrder={-900} visible={false}>
        <planeGeometry args={[1, 1]} />
      </mesh>
      <group ref={root} visible={false}>
        <mesh ref={shadow} material={shade} renderOrder={-850}>
          <planeGeometry args={[1, 1]} />
        </mesh>
        <group ref={model}>
          <Model kind={kind} kit={kit} screen={screen.mat} tint={screen.tint} />
        </group>
      </group>
    </>
  )
}
