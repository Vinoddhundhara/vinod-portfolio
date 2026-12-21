import { Environment, Lightformer, PerformanceMonitor } from '@react-three/drei'
import { Canvas, events, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useState } from 'react'
import { MathUtils, NeutralToneMapping, type Object3D, type PerspectiveCamera } from 'three'
import { driver, tickScroll } from '@/core/scroll'
import { live, useStore } from '@/core/store'
import { Backdrop } from './Backdrop'
import { Devices } from './Devices'
import { Flipper } from './Flipper'
import { Keyboard } from './Keyboard'
import { Motes } from './Motes'
import { Path } from './Path'
import { fontsReady } from './fonts'
import { FOV, U } from './place'
import { Wordmark } from './Wordmark'

/** Hidden things never catch the pointer: the page above them may have moved on. */
const visibleEvents: typeof events = (store) => ({
  ...events(store),
  filter: (hits) => hits.filter((h) => {
    for (let o: Object3D | null = h.object; o; o = o.parent) if (!o.visible) return false
    return true
  }),
})

/** Runs first in every frame: moves the page, then the camera, so both land on the same frame. */
function Frame() {
  const { camera, size } = useThree()
  useEffect(() => { driver.stage = true; return () => { driver.stage = false } }, [])
  useFrame((_, rawDt) => {
    tickScroll(performance.now())
    const dt = Math.min(rawDt, 1 / 20)
    const calm = useStore.getState().calm
    live.frame++
    live.time += calm ? dt * 0.2 : dt
    live.pointer.x = MathUtils.damp(live.pointer.x, live.rawPointer.x, 3.2, dt)
    live.pointer.y = MathUtils.damp(live.pointer.y, live.rawPointer.y, 3.2, dt)
    const cam = camera as PerspectiveCamera
    const d = size.height / U / 2 / Math.tan((FOV * Math.PI) / 360)
    cam.position.set(0, 0, d)
    cam.near = d * 0.05
    cam.far = d * 4
    cam.fov = FOV
    cam.lookAt(0, 0, 0)
    cam.updateProjectionMatrix()
  }, -100)
  return null
}

/** The scene is ready once every material is compiled on the graphics card. */
function Ready() {
  const { gl, scene, camera } = useThree()
  useEffect(() => {
    let alive = true
    const id = requestAnimationFrame(() => {
      fontsReady
        .then(() => gl.compileAsync(scene, camera))
        .catch(() => undefined)
        .finally(() => { if (alive) requestAnimationFrame(() => useStore.getState().set({ ready: true })) })
    })
    return () => { alive = false; cancelAnimationFrame(id) }
  }, [gl, scene, camera])
  return null
}

export default function Stage() {
  const quality = useStore((s) => s.quality)
  // Phones have small screens and sharp displays: at 1.5 the letters looked soft and jagged, so they get 2.
  const max = quality === 'high' || innerWidth < 768 ? 2 : 1.5
  const [dpr, setDpr] = useState(() => Math.min(devicePixelRatio, max))
  return (
    <Canvas
      className="stage"
      eventSource={document.body}
      eventPrefix="client"
      events={visibleEvents}
      dpr={dpr}
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      camera={{ fov: FOV, position: [0, 0, 20] }}
      onCreated={({ gl }) => { gl.toneMapping = NeutralToneMapping; gl.toneMappingExposure = 1; gl.transmissionResolutionScale = quality === 'high' ? 0.6 : 0.5 }}
      aria-hidden
    >
      <Frame />
      <PerformanceMonitor
        flipflops={3}
        onDecline={() => { if (dpr > 1.01) setDpr(Math.max(1, dpr - 0.25)); else useStore.getState().set({ quality: 'low' }) }}
        onIncline={() => setDpr(Math.min(max, devicePixelRatio, dpr + 0.25))}
      />
      <hemisphereLight args={['#ffffff', '#c8cff0', 0.85]} />
      <directionalLight position={[-4, 6, 8]} intensity={1.5} color="#fff7ef" />
      <directionalLight position={[6, -2, 4]} intensity={0.45} color="#cfdcff" />
      <Environment frames={1} resolution={quality === 'high' ? 256 : 128}>
        <color attach="background" args={['#eef1fb']} />
        <Lightformer form="rect" intensity={3.2} color="#ffffff" position={[0, 6, 3]} rotation-x={Math.PI / 2} scale={[12, 7, 1]} />
        <Lightformer form="rect" intensity={2.2} color="#cddcff" position={[-7, 1, 2]} rotation-y={Math.PI / 2} scale={[7, 5, 1]} />
        <Lightformer form="rect" intensity={1.8} color="#ffe5ee" position={[7, 0.5, 1]} rotation-y={-Math.PI / 2} scale={[7, 5, 1]} />
        <Lightformer form="rect" intensity={1.4} color="#ffffff" position={[0, -1.5, 7]} scale={[9, 1.6, 1]} />
        <Lightformer form="ring" intensity={2.6} color="#ffffff" position={[3.5, 3, 5]} scale={1.4} />
      </Environment>
      <Backdrop />
      <Motes />
      <Wordmark place="hero" />
      <Flipper />
      <Keyboard />
      <Devices />
      <Path />
      <Wordmark place="end" />
      <Ready />
    </Canvas>
  )
}
