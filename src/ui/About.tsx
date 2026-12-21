import { type CSSProperties, useEffect, useRef, useState } from 'react'
import { anchor } from '@/core/anchors'
import { useStore } from '@/core/store'
import { about } from '@/data/content'
import { Eyebrow } from './controls'
import { Count, Split } from './reveal'

/** How far the About screen has travelled through the window, 0 to 1. The scene turns it with the same number. */
export function screenPass(r: DOMRect) {
  return Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height)))
}
/** On large screens the section is pinned and the scroll turns the screen. */
export const pinned = (pin: DOMRect | null): pin is DOMRect => !!pin && pin.height > innerHeight * 1.15

/** How far through the pinned stretch the page is, 0 (front) to 1 (back). */
export const pinPass = (pin: DOMRect) => Math.min(1, Math.max(0, -pin.top / (pin.height - innerHeight)))

export function About() {
  const side = useStore((s) => s.side)
  const auto = useStore((s) => s.autoSide)
  const set = useStore((s) => s.set)
  const box = useRef<HTMLDivElement>(null)
  const pin = useRef<HTMLDivElement | null>(null)
  const switcher = useRef<HTMLDivElement>(null)
  const [knob, setKnob] = useState({ left: 0, width: 0 })

  useEffect(() => {
    const onScroll = () => {
      const r = box.current?.getBoundingClientRect()
      if (!r) return
      // Leaving the section hands the screen back to the scroll.
      if ((r.bottom < -innerHeight * 0.3 || r.top > innerHeight * 1.3) && useStore.getState().side) set({ side: null })
    }
    onScroll()
    addEventListener('scroll', onScroll, { passive: true })
    return () => removeEventListener('scroll', onScroll)
  }, [set])

  const shown = side ?? auto
  useEffect(() => {
    const b = switcher.current?.querySelector<HTMLButtonElement>(`[data-side='${shown}']`)
    if (b) setKnob({ left: b.offsetLeft, width: b.offsetWidth })
  }, [shown])

  const [first, ...principles] = about
  return (
    <section id="about" className="sec" aria-labelledby="about-title">
      <div className="about-pin" ref={(el) => { pin.current = el; anchor('about-pin')(el) }}>
        <div className="about-pin-inner">
          <div className="wrap grid items-center gap-x-16 gap-y-14 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <Eyebrow n="01">About</Eyebrow>
              <Split as="h2" id="about-title" className="h-lg mt-7 block" text={first.title} />
              <p className="lead mt-7" data-reveal="mist">{first.body}</p>
              <dl className="facts mt-10 phone-tight" data-reveal="pop">
                {[...first.facts, ['Based in', 'Sirsa, Haryana, India']].map(([k, v], i) => (
                  <div key={k} className="fact" style={{ '--i': i } as CSSProperties}>
                    <dt className="label">{k}</dt>
                    <dd className="mt-2 font-semibold leading-snug text-ink">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="lg:col-span-6" ref={box}>
              <div className="relative aspect-[4/3.25] w-full" ref={anchor('about-screen')} role="img" aria-label="A screen with an interface on the front and server code on the back. It turns as you scroll." />
              <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
                <p className="label">{shown === 'front' ? 'Front: the interface people use' : 'Back: the server behind it'}</p>
                <div ref={switcher} className="flip glass !rounded-full" role="group" aria-label="Choose a side of the screen">
                  <span className="knob" style={{ left: knob.left, width: knob.width }} aria-hidden />
                  <button type="button" data-side="front" aria-pressed={shown === 'front'} onClick={() => set({ side: 'front' })}>Interface</button>
                  <button type="button" data-side="back" aria-pressed={shown === 'back'} onClick={() => set({ side: 'back' })}>Server</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <dl className="wrap stats mt-24 grid grid-cols-2 gap-x-8 gap-y-10 border-t border-line pt-12 lg:grid-cols-4" aria-label="From the resume">
        {[
          [<Count key="a" to={40} suffix="+" />, 'secure REST APIs, built with Node.js and Express'],
          [<Count key="b" to={6} suffix="+" />, 'client production apps I’ve built features for'],
          [<Count key="c" to={500} suffix="+" />, 'users served by those apps'],
          ['30→5', 'minutes per release, once CI/CD took over'],
        ].map(([n, t], i) => (
          <div key={i} className="stat" data-reveal="rise" style={{ '--d': `${i * 110}ms` } as CSSProperties}>
            <dt className="sr-only">{t}</dt>
            <dd><b>{n}</b><span>{t}</span></dd>
          </div>
        ))}
      </dl>

      <div className="wrap principles swipe mt-16 grid gap-6 md:grid-cols-2">
        {principles.map((a, i) => (
          <article key={a.title} className="glass card" data-reveal="rise" style={{ '--d': `${i * 140}ms` } as CSSProperties}>
            <span className="label">Principle 0{i + 1}</span>
            <h3 className="h-md mt-4">{a.title}</h3>
            <p className="body mt-3">{a.body}</p>
            {a.facts.map(([k, v]) => (
              <p key={k} className="mt-6 flex flex-wrap items-center gap-3"><span className="tag">{k}</span><span className="font-semibold">{v}</span></p>
            ))}
          </article>
        ))}
      </div>
    </section>
  )
}
