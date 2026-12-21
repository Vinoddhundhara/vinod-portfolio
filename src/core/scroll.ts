import gsap from 'gsap'
import Lenis from 'lenis'
import { live, SECTIONS, useStore } from './store'

let lenis: Lenis | null = null
/** While the 3D stage runs, it drives the smooth scroll at the start of its own frame, so page and scene move together. */
export const driver = { stage: false }

const sections = () => SECTIONS.map((s) => document.getElementById(s.id)).filter(Boolean) as HTMLElement[]

/** Which section holds the middle of the screen, as a number: 2.5 is halfway through the third. */
function read() {
  const mid = innerHeight * 0.5
  const list = sections()
  let at = 0
  for (let i = 0; i < list.length; i++) {
    const r = list[i].getBoundingClientRect()
    if (r.top <= mid) at = i + Math.min(1, Math.max(0, (mid - r.top) / Math.max(1, r.height)))
  }
  live.at = at
  const i = Math.min(SECTIONS.length - 1, Math.floor(at))
  if (useStore.getState().section !== i) useStore.getState().set({ section: i })
}

export function tickScroll(ms: number) {
  lenis?.raf(ms)
}

export function startScroll() {
  const { calm, entered } = useStore.getState()
  history.scrollRestoration = 'manual'
  if (!calm) {
    lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.95, touchMultiplier: 1.1 })
    lenis.on('scroll', (l: Lenis) => { live.velocity = l.velocity })
    if (!entered) lenis.stop()
  }
  const tick = () => { if (!driver.stage) tickScroll(performance.now()) }
  gsap.ticker.add(tick)
  addEventListener('scroll', read, { passive: true })
  addEventListener('resize', read)
  read()
  return () => {
    gsap.ticker.remove(tick)
    lenis?.destroy()
    lenis = null
    removeEventListener('scroll', read)
    removeEventListener('resize', read)
  }
}

export function lockScroll(locked: boolean) {
  if (locked) lenis?.stop()
  else lenis?.start()
  document.documentElement.classList.toggle('locked', locked)
}

/** Glide to a section or element; long trips take a little longer. */
export function scrollToTarget(target: string | number, immediate = false) {
  const el = typeof target === 'string' ? document.getElementById(target) : null
  const y = typeof target === 'number' ? target : el ? el.getBoundingClientRect().top + scrollY : 0
  if (lenis && !immediate) {
    const d = Math.abs(y - scrollY) / innerHeight
    lenis.scrollTo(y, { duration: Math.min(2.4, 1 + d * 0.22), easing: (t) => 1 - Math.pow(1 - t, 4) })
  } else {
    lenis?.scrollTo(y, { immediate: true })
    scrollTo({ top: y, behavior: 'auto' })
  }
}
