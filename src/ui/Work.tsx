import { type CSSProperties, useEffect, useRef, useState } from 'react'
import { anchor } from '@/core/anchors'
import { dragHandlers } from '@/core/drag'
import { projectTones } from '@/core/palette'
import { lockScroll } from '@/core/scroll'
import { useStore } from '@/core/store'
import { type Project, projects } from '@/data/content'
import { Button, Eyebrow, LinkButton } from './controls'
import { Icon } from './icons'
import { Split } from './reveal'

export const DEVICE: Record<string, string> = { easyboard: 'a commercial display', careloop: 'a browser window', healthcare: 'a phone', ott: 'a wide screen', intentguard: 'a laptop' }

/** Below this width the projects sit side by side in a row you swipe, instead of one under another. */
export const RAIL = 1024
const isRail = () => innerWidth < RAIL

export function openProject(i: number) {
  useStore.getState().set({ project: i, feature: 0 })
  lockScroll(true)
  const hash = `#project-${projects[i].id}`
  if (location.hash !== hash) history.pushState({ project: i }, '', hash)
}

function Row({ p, i }: { p: Project; i: number }) {
  const tone = projectTones[p.id]
  return (
    <article className="wrap project" data-flip={i % 2 === 1} aria-labelledby={`p-${p.id}`} aria-roledescription="slide">
      <div className="project-copy">
        <span className="p-index" data-reveal="mist">{String(i + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}</span>
        <Split as="h3" id={`p-${p.id}`} className="h-lg project-name mt-5 block" text={p.name} />
        <p className="project-kind mt-3 text-lg font-semibold" style={{ color: tone.accent }} data-reveal="mist">{p.kind}</p>
        <p className="lead project-short mt-5" data-reveal="mist">{p.short}</p>
        <div className="project-stack">
          <p className="label mt-8">{p.stackLabel ?? 'Built with'}</p>
          <ul className="mt-3 flex flex-wrap gap-2" data-reveal="pop">
            {p.stack.map((s, k) => <li key={s} className="tag" style={{ '--i': k } as CSSProperties}>{s}</li>)}
          </ul>
        </div>
        <div className="project-actions mt-9 flex flex-wrap gap-3">
          <Button onClick={() => openProject(i)}>Explore project</Button>
          {p.links.map((l) => <LinkButton key={l.href} look="glass" icon="external" href={l.href} target="_blank" rel="noreferrer">{l.label}</LinkButton>)}
        </div>
      </div>
      <div
        className="project-stage"
        ref={anchor(`stage-${p.id}`)}
        {...dragHandlers(p.id, { onTap: () => openProject(i), touchSpins: () => !isRail() })}
        role="img"
        aria-label={`${p.name}, shown on ${DEVICE[p.id]}. Drag to turn it, or tap to open it.`}
      >
        <span className="drag-hint label glass flex items-center gap-2 !rounded-full px-3.5 py-2" aria-hidden>
          <Icon id="drag" size={16} /><span className="hint-drag">Drag to turn</span><span className="hint-tap">Tap to open</span>
        </span>
      </div>
    </article>
  )
}

export function Work() {
  const rail = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState(0)

  // Which card is in the middle of the row.
  useEffect(() => {
    const el = rail.current
    if (!el) return
    const onScroll = () => {
      const cards = [...el.children] as HTMLElement[]
      const mid = el.scrollLeft + el.clientWidth / 2
      let best = 0
      cards.forEach((c, k) => { if (Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid) < Math.abs(cards[best].offsetLeft + cards[best].offsetWidth / 2 - mid)) best = k })
      setAt(best)
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => el.removeEventListener('scroll', onScroll)
  }, [])

  // Moving between projects in the detail view moves the row too, so closing lands on the same one.
  useEffect(() => useStore.subscribe((s, prev) => { if (s.project !== null && s.project !== prev.project) show(s.project, false) }), [])

  function show(i: number, smooth = true) {
    const el = rail.current
    const card = el?.children[i] as HTMLElement | undefined
    if (!el || !card || !isRail()) return
    el.scrollTo({ left: card.offsetLeft - (el.clientWidth - card.offsetWidth) / 2, behavior: smooth ? 'smooth' : 'instant' })
  }

  return (
    <section id="work" className="sec" aria-labelledby="work-title">
      <div className="wrap flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <div>
          <Eyebrow n="03">Work</Eyebrow>
          <Split as="h2" id="work-title" className="h-lg mt-7 block" text="Selected work" />
        </div>
        <p className="lead max-w-[25rem]" data-reveal="mist">Five projects, from commercial displays to hospital software. <span className="rail-only">Swipe through them, and tap one to open it.</span><span className="stack-only">Open one to see what it does.</span></p>
      </div>
      <div className="work-rail" ref={rail} aria-label="Projects" role="region">
        {projects.map((p, i) => <Row key={p.id} p={p} i={i} />)}
      </div>
      <div className="wrap rail-pager" aria-label="Choose a project">
        <button type="button" className="icon-btn" aria-label="Previous project" onClick={() => show(Math.max(0, at - 1))} disabled={at === 0}><Icon id="left" size={18} /></button>
        <div className="flex items-center gap-2">
          {projects.map((p, i) => (
            <button key={p.id} type="button" className="rail-dot" aria-label={p.name} aria-current={at === i ? 'true' : undefined} onClick={() => show(i)} style={{ '--c': projectTones[p.id].accent } as CSSProperties} />
          ))}
        </div>
        <button type="button" className="icon-btn" aria-label="Next project" onClick={() => show(Math.min(projects.length - 1, at + 1))} disabled={at === projects.length - 1}><Icon id="right" size={18} /></button>
      </div>
    </section>
  )
}
