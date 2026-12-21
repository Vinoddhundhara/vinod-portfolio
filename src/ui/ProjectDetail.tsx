import { AnimatePresence, motion } from 'motion/react'
import { type CSSProperties, useEffect, useRef } from 'react'
import { anchor } from '@/core/anchors'
import { dragHandlers } from '@/core/drag'
import { projectTones } from '@/core/palette'
import { lockScroll } from '@/core/scroll'
import { projectAt, useStore } from '@/core/store'
import { projects } from '@/data/content'
import { plays } from '@/scene/spots'
import { LinkButton } from './controls'
import { Icon } from './icons'
import { DEVICE } from './Work'

const indexFromHash = () => projects.findIndex((p) => `#project-${p.id}` === location.hash)

/** Opens the project named in the address, so a shared link lands on it. */
export function projectFromHash() {
  const i = indexFromHash()
  if (i >= 0) { useStore.getState().set({ project: i, feature: 0 }); lockScroll(true) }
}

export function closeProject() {
  if (useStore.getState().project === null) return
  if (history.state && typeof history.state.project === 'number') history.back()
  else { history.replaceState(null, '', location.pathname + location.search); useStore.getState().set({ project: null }); lockScroll(false) }
}

function step(d: number) {
  const { project, set } = useStore.getState()
  if (project === null) return
  const i = projectAt(project + d)
  set({ project: i, feature: 0 })
  history.replaceState({ project: i }, '', `#project-${projects[i].id}`)
}

export function ProjectDetail() {
  const index = useStore((s) => s.project)
  const feature = useStore((s) => s.feature)
  const playing = useStore((s) => s.playing)
  const set = useStore((s) => s.set)
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const onPop = () => {
      const i = indexFromHash()
      if (i >= 0) { set({ project: i, feature: 0 }); lockScroll(true) }
      else if (useStore.getState().project !== null) { set({ project: null }); lockScroll(false) }
    }
    addEventListener('popstate', onPop)
    return () => removeEventListener('popstate', onPop)
  }, [set])

  useEffect(() => {
    document.documentElement.classList.toggle('detail-open', index !== null)
    if (index === null) return
    const last = document.activeElement as HTMLElement | null
    requestAnimationFrame(() => closeRef.current?.focus({ preventScroll: true }))
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeProject()
      else if (e.key === 'ArrowRight' && !(e.target instanceof HTMLTextAreaElement)) step(1)
      else if (e.key === 'ArrowLeft' && !(e.target instanceof HTMLTextAreaElement)) step(-1)
    }
    addEventListener('keydown', onKey)
    return () => { removeEventListener('keydown', onKey); last?.focus?.({ preventScroll: true }) }
  }, [index])

  const p = index === null ? null : projects[index]
  const tone = p ? projectTones[p.id] : null
  const video = !!p && plays(p.id, feature)
  const toggle = () => set({ playing: !useStore.getState().playing })
  return (
    <AnimatePresence>
      {p && tone && index !== null && (
        <div className="detail" role="dialog" aria-modal="true" aria-labelledby="detail-title" key="detail">
          <div className="detail-stage" ref={anchor('detail-stage')} {...dragHandlers('detail', { onTap: () => { if (video) toggle() } })} role="img" aria-label={`${p.name}, on ${DEVICE[p.id]}, showing ${p.features[feature]?.title}. Drag to turn it.`} />
          {video && (
            <motion.button type="button" key="play" className="play-toggle btn btn-glass btn-sm" onClick={toggle} aria-pressed={!playing} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.5 }}>
              <span className="dot"><Icon id={playing ? 'pause' : 'play'} size={14} /></span>{playing ? 'Pause video' : 'Play video'}
            </motion.button>
          )}
          <motion.aside
            className="glass card detail-panel"
            style={{ '--accent': tone.accent } as CSSProperties}
            initial={{ opacity: 0, x: 48, scale: 0.98 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 40, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 150, damping: 22 }}
          >
            <div className="flex items-center justify-between gap-3">
              <button ref={closeRef} type="button" className="btn btn-glass btn-sm !pl-2 !pr-4" onClick={closeProject}>
                <span className="dot !bg-[var(--color-ink)] !text-white"><Icon id="left" size={16} /></span>Back to work
              </button>
              <div className="flex gap-2">
                <button type="button" className="icon-btn" aria-label="Previous project" onClick={() => step(-1)}><Icon id="left" size={18} /></button>
                <button type="button" className="icon-btn" aria-label="Next project" onClick={() => step(1)}><Icon id="right" size={18} /></button>
              </div>
            </div>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={p.id} initial={{ opacity: 0, y: 14, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -10, filter: 'blur(6px)' }} transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}>
                <p className="p-index mt-8">{String(index + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}</p>
                <h2 id="detail-title" className="h-lg mt-3 !text-[clamp(2rem,3.4vw,3.3rem)]">{p.name}</h2>
                <p className="mt-2 font-semibold" style={{ color: tone.accent }}>{p.kind}</p>
                <p className="body mt-4">{p.short}</p>
                <p className="label mt-8">What it does</p>
                <div className="mt-3 grid gap-1">
                  {p.features.map((f, k) => (
                    <button key={f.title} type="button" className="feature" aria-pressed={feature === k} onClick={() => set({ feature: k })}>
                      <span className="t"><i aria-hidden />{f.title}</span>
                      <p><span>{f.body}</span></p>
                    </button>
                  ))}
                </div>
                <p className="label mt-8">{p.stackLabel ?? 'Built with'}</p>
                <div className="mt-3 flex flex-wrap gap-2">{p.stack.map((s) => <span key={s} className="tag">{s}</span>)}</div>
                {p.links.length > 0 && (
                  <div className="mt-8 flex flex-wrap gap-3">
                    {p.links.map((l, k) => <LinkButton key={l.href} small look={k ? 'glass' : 'dark'} icon="external" href={l.href} target="_blank" rel="noreferrer">{l.label}</LinkButton>)}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  )
}
