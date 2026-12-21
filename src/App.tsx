import gsap from 'gsap'
import { Component, lazy, type ReactNode, Suspense, useEffect } from 'react'
import { lockScroll, startScroll } from '@/core/scroll'
import { live, useStore } from '@/core/store'
import { About } from '@/ui/About'
import { Contact } from '@/ui/Contact'
import { Hero } from '@/ui/Hero'
import { Journey } from '@/ui/Journey'
import { Loader } from '@/ui/Loader'
import { Nav } from '@/ui/Nav'
import { Plain } from '@/ui/Plain'
import { ProjectDetail, projectFromHash } from '@/ui/ProjectDetail'
import { useReveals } from '@/ui/reveal'
import { Skills } from '@/ui/Skills'
import { Work } from '@/ui/Work'

const Stage = lazy(() => import('@/scene/Stage'))

/** If the 3D layer ever fails, the content is still there. */
class Guard extends Component<{ children: ReactNode }> {
  componentDidCatch(error: unknown) { console.error(error); useStore.getState().set({ flat: true }) }
  static getDerivedStateFromError() { return {} }
  render() { return this.props.children }
}

function Site() {
  const ready = useStore((s) => s.ready)
  const calm = useStore((s) => s.calm)
  useReveals()
  useEffect(() => startScroll(), [calm])
  useEffect(() => { document.documentElement.classList.toggle('calm', calm) }, [calm])
  useEffect(() => {
    const root = document.documentElement
    root.classList.add('three')
    // Never leave anyone behind a loader.
    const t = setTimeout(() => useStore.getState().set({ ready: true }), 8000)
    const move = (e: PointerEvent) => {
      live.rawPointer.x = (e.clientX / innerWidth) * 2 - 1
      live.rawPointer.y = -((e.clientY / innerHeight) * 2 - 1)
      live.client.x = e.clientX
      live.client.y = e.clientY
      live.touched = true
    }
    addEventListener('pointermove', move, { passive: true })
    return () => {
      clearTimeout(t)
      removeEventListener('pointermove', move)
      root.classList.remove('three', 'detail-open')
      lockScroll(false)
      useStore.getState().set({ ready: false, entered: false, project: null, menu: false })
      live.intro = 0
    }
  }, [])
  useEffect(() => {
    if (!ready) return
    const { calm, set } = useStore.getState()
    const enter = () => { set({ entered: true }); lockScroll(false); projectFromHash() }
    if (calm) { live.intro = 1; enter(); return }
    const tl = gsap.timeline({ delay: 0.3 }).to(live, { intro: 1, duration: 2.6, ease: 'none' }).call(enter, [], 0.55)
    return () => { tl.kill() }
  }, [ready])
  return (
    <>
      <a href="#main" className="skip">Skip to content</a>
      <Guard><Suspense fallback={null}><Stage /></Suspense></Guard>
      <Nav />
      <main id="main">
        <Hero />
        <About />
        <Skills />
        <Work />
        <Journey />
        <Contact />
      </main>
      <ProjectDetail />
      <Loader />
    </>
  )
}

export function App() {
  const flat = useStore((s) => s.flat)
  return flat ? <Plain /> : <Site />
}
