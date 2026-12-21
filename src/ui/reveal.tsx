import { type CSSProperties, type ElementType, Fragment, useEffect, useRef } from 'react'
import { useStore } from '@/core/store'

/**
 * Marks elements as seen when they scroll into view; CSS does the rest.
 * Nothing is revealed until the opening has finished, so the hero arrives in order.
 */
export function useReveals() {
  const entered = useStore((s) => s.entered)
  const calm = useStore((s) => s.calm)
  useEffect(() => {
    if (!entered) return
    const all = () => document.querySelectorAll('[data-reveal], .split, [data-observe]')
    if (calm) { all().forEach((el) => el.setAttribute('data-in', 'true')); return }
    // The opening screen is all in view at once: it plays in order from its own delays.
    document.querySelectorAll('#top [data-reveal], #top .split').forEach((el) => el.setAttribute('data-in', 'true'))
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.setAttribute('data-in', 'true'); io.unobserve(e.target) } }),
      { rootMargin: '0px 0px -7% 0px', threshold: 0.08 },
    )
    all().forEach((el) => { if (el.getAttribute('data-in') !== 'true') io.observe(el) })
    return () => io.disconnect()
  }, [entered, calm])
}

/** A heading whose words rise out of a mask, one after another. */
export function Split({ text, as: Tag = 'span', className = '', delay = 0, id }: { text: string; as?: ElementType; className?: string; delay?: number; id?: string }) {
  const words = text.split(' ')
  return (
    <Tag id={id} className={`split ${className}`} style={{ '--d': `${delay}ms` } as CSSProperties} aria-label={text}>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="w" aria-hidden><span style={{ '--i': i } as CSSProperties}>{w}</span></span>
          {i < words.length - 1 && ' '}
        </Fragment>
      ))}
    </Tag>
  )
}

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ<>/{}[]=+*#01'
/** Letters shuffle like code and settle into the words: used for the role line. */
export function Decode({ text, className = '', start }: { text: string; className?: string; start: boolean }) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!start) { el.textContent = '\u00a0'; return }
    if (useStore.getState().calm) { el.textContent = text; return }
    let frame = 0
    let raf = 0
    const tick = () => {
      frame++
      el.textContent = [...text].map((ch, i) => (ch === ' ' ? ' ' : frame > i * 1.6 + 10 ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join('')
      if (frame < text.length * 1.6 + 12) raf = requestAnimationFrame(tick)
      else el.textContent = text
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [start, text])
  return <span className={className} aria-label={text}><span ref={ref} aria-hidden>{'\u00a0'}</span></span>
}

/** Counts up to a number from the resume when it comes into view. */
export function Count({ to, suffix = '' }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let raf = 0
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      if (useStore.getState().calm) { el.textContent = `${to}${suffix}`; return }
      const t0 = performance.now()
      const step = (now: number) => {
        const k = Math.min(1, (now - t0) / 1600)
        el.textContent = `${Math.round(to * (1 - Math.pow(1 - k, 4)))}${suffix}`
        if (k < 1) raf = requestAnimationFrame(step)
      }
      raf = requestAnimationFrame(step)
    }, { threshold: 0.6 })
    io.observe(el)
    return () => { io.disconnect(); cancelAnimationFrame(raf) }
  }, [to, suffix])
  return <span ref={ref}>{`${useStore.getState().calm ? to : 0}${suffix}`}</span>
}
