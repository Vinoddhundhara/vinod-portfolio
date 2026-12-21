import type { CSSProperties } from 'react'
import { anchor } from '@/core/anchors'
import { keyColors } from '@/core/palette'
import { useStore } from '@/core/store'
import { tech } from '@/data/content'
import { Eyebrow } from './controls'
import { Split } from './reveal'

const byId = Object.fromEntries(tech.map((t, i) => [t.id, { ...t, i }]))

export function Skills() {
  const picked = useStore((s) => s.tech)
  const hover = useStore((s) => s.hoverTech)
  const set = useStore((s) => s.set)
  const shown = byId[hover ?? picked]
  return (
    <section id="skills" className="sec" aria-labelledby="skills-title">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          <div>
            <Eyebrow n="02">Skills</Eyebrow>
            <Split as="h2" id="skills-title" className="h-lg mt-7 block" text="What I build with" />
          </div>
          <p className="lead max-w-[25rem]" data-reveal="mist">Twelve tools behind my work. Press a key, or pick one below, to see where it fits.</p>
        </div>

        <div className="phone-tight mt-12 grid items-center gap-8 max-md:gap-4 lg:grid-cols-[minmax(0,1fr)_23rem]">
          <div className="relative aspect-[1.5] w-full max-lg:aspect-[1.42]" ref={anchor('keyboard')} aria-hidden />
          <aside className="glass card tech-card" aria-live="polite" data-reveal="rise">
            <div className="flex items-center justify-between gap-3">
              <span className="block size-11 rounded-[0.9rem] shadow-[inset_0_-3px_0_rgb(12_24_70/0.12)]" style={{ background: keyColors[shown.id] }} aria-hidden />
              <span className="label">Key {String(shown.i + 1).padStart(2, '0')} / 12</span>
            </div>
            <h3 className="h-md mt-5">{shown.name}</h3>
            <p className="body mt-3 min-h-[4.9em]">{shown.line}</p>
            <p className="label mt-6 max-md:!mt-4">Works with</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {shown.links.map((id) => (
                <button key={id} type="button" className="tag transition-colors hover:bg-white" onClick={() => set({ tech: id, hoverTech: null })}>{byId[id].name}</button>
              ))}
            </div>
          </aside>
        </div>

        <div className="chips mt-8 flex flex-wrap gap-2 max-md:!mt-4" role="group" aria-label="Skills" data-reveal="pop">
          {tech.map((t, i) => (
            <button
              key={t.id}
              type="button"
              className="key-chip"
              aria-pressed={picked === t.id}
              style={{ '--c': keyColors[t.id], '--i': i } as CSSProperties}
              onClick={() => set({ tech: t.id })}
              onPointerEnter={(e) => { if (e.pointerType === 'mouse') set({ hoverTech: t.id }) }}
              onPointerLeave={() => set({ hoverTech: null })}
              onFocus={() => set({ hoverTech: t.id })}
              onBlur={() => set({ hoverTech: null })}
            >
              <i aria-hidden />{t.name}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
