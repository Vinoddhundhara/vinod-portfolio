import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { type Group, type Mesh, MeshBasicMaterial, PlaneGeometry } from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { onScreen, rectOf } from '@/core/anchors'
import { live, useStore } from '@/core/store'
import { pinned, pinPass, screenPass } from '@/ui/About'
import { drawInterface, drawServer } from './draw'
import { fonts, fontsReady } from './fonts'
import { whiteGloss } from './materials'
import { type Box, clamp01, ease, paper, smooth, softRect, spring, toWorld, underlay } from './place'

const ASPECT = 4 / 3.25
const W = 1
const H = 1 / ASPECT
const DEPTH = 0.03
const BEZEL = 0.02
const SW = W - 2 * BEZEL
const SH = H - 2 * BEZEL
/** The screen's drawing size, before scaling for weaker devices. */
const LW = 1600
const LH = Math.round((LW * SH) / SW)

type Sheet = ReturnType<typeof paper>
function paint(sheet: Sheet, k: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void) {
  const c = sheet.ctx
  c.save()
  c.setTransform(k, 0, 0, k, 0, 0)
  c.fillStyle = '#eceef6'
  c.fillRect(0, 0, LW, LH)
  c.beginPath()
  c.roundRect(0, 0, LW, LH, 24)
  c.clip()
  draw(c, LW, LH)
  c.restore()
  sheet.flush()
}

/**
 * The About screen: one thin slab with the interface on the front and the server on the back.
 * It turns over as the section is scrolled, or when someone picks a side.
 */
export function Flipper() {
  const { size } = useThree()
  const quality = useStore((s) => s.quality)
  const group = useRef<Group>(null!)
  const slab = useRef<Group>(null!)
  const shadow = useRef<Mesh>(null!)
  const k = quality === 'high' ? 1 : 0.6
  const sheets = useMemo(() => {
    const w = Math.round(LW * k)
    const h = Math.round(LH * k)
    return { front: paper(w, h), back: paper(w, h) }
  }, [k])
  const mats = useMemo(() => ({
    body: whiteGloss(),
    front: new MeshBasicMaterial({ map: sheets.front.texture, toneMapped: false }),
    back: new MeshBasicMaterial({ map: sheets.back.texture, toneMapped: false }),
  }), [sheets])
  const geo = useMemo(() => ({ body: new RoundedBoxGeometry(W, H, DEPTH, 6, 0.03), screen: new PlaneGeometry(SW, SH) }), [])
  const sh = useMemo(() => {
    const s = softRect(ASPECT, 0.04, 0.09)
    return { ...s, mat: underlay(new MeshBasicMaterial({ map: s.texture, color: '#1d2d78', opacity: 0, toneMapped: false })) }
  }, [])
  const st = useMemo(() => ({ box: { x: 0, y: 0, w: 0, h: 0 } as Box, turn: { x: 0, v: 0 }, version: -1, seen: -1 }), [])

  useEffect(() => {
    let alive = true
    const draw = () => { if (!alive) return; paint(sheets.front, k, drawInterface); paint(sheets.back, k, drawServer); st.version = fonts.version }
    draw()
    fontsReady.then(draw)
    return () => { alive = false }
  }, [sheets, k, st])

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 1 / 30)
    const r = rectOf('about-screen', live.frame)
    const { project, side, calm } = useStore.getState()
    const show = onScreen(r, 0.2) && project === null
    group.current.visible = show
    if (!show) return
    const b = toWorld(r, size.width, size.height, st.box)
    const s = Math.min(b.w, b.h * ASPECT) * 0.93
    group.current.position.set(b.x, b.y, 0)
    group.current.scale.setScalar(s)

    // Pinned (large screens): the scroll turns it. Otherwise it turns over by itself every few
    // seconds while it is in view, so it is never caught edge-on in the middle of a phone screen.
    const pin = rectOf('about-pin', live.frame)
    let auto: number
    if (pinned(pin)) auto = smooth(0.36, 0.64, pinPass(pin))
    else {
      const inView = r.top < innerHeight * 0.8 && r.bottom > innerHeight * 0.2
      if (!inView) st.seen = -1
      else if (st.seen < 0) st.seen = live.time
      auto = st.seen < 0 ? 0 : Math.floor((live.time - st.seen + 1.2) / 4.2) % 2
    }
    const autoSide = auto > 0.5 ? 'back' : 'front'
    if (useStore.getState().autoSide !== autoSide) useStore.getState().set({ autoSide })
    const target = side === 'front' ? 0 : side === 'back' ? 1 : auto
    if (calm) st.turn.x += (target - st.turn.x) * Math.min(1, dt * 10)
    else spring(st.turn, target, dt, 34, 0.2)
    const turn = st.turn.x
    const enter = calm ? 1 : ease.out(clamp01(screenPass(r) / 0.32))
    const px = live.touched && !calm ? live.pointer.x : 0
    const py = live.touched && !calm ? live.pointer.y : 0
    const lift = Math.sin(Math.min(1, Math.max(0, turn)) * Math.PI)
    slab.current.rotation.set(-0.06 - py * 0.07 + (1 - enter) * 0.75, turn * Math.PI - 0.16 + px * 0.16 + (1 - enter) * 0.3, (1 - enter) * -0.08)
    slab.current.position.set(0, (1 - enter) * -0.3 + (calm ? 0 : Math.sin(live.time * 0.8) * 0.008), lift * 0.16)
    slab.current.scale.setScalar(0.86 + 0.14 * enter)

    const face = Math.abs(Math.cos(turn * Math.PI))
    shadow.current.scale.set(sh.w * (0.3 + 0.7 * face) * (0.86 + 0.14 * enter), sh.h * (0.86 + 0.14 * enter), 1)
    shadow.current.position.set(0.012, -0.05 - (1 - enter) * 0.25, 0)
    sh.mat.opacity = 0.3 * enter * (0.55 + 0.45 * face)
  })

  return (
    <group ref={group} visible={false}>
      <mesh ref={shadow} material={sh.mat} renderOrder={-850}>
        <planeGeometry args={[1, 1]} />
      </mesh>
      <group ref={slab}>
        <mesh geometry={geo.body} material={mats.body} />
        <mesh geometry={geo.screen} material={mats.front} position-z={DEPTH / 2 + 0.0006} />
        <mesh geometry={geo.screen} material={mats.back} position-z={-DEPTH / 2 - 0.0006} rotation-y={Math.PI} />
      </group>
    </group>
  )
}
