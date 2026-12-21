import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { scrollToTarget } from '@/core/scroll'
import { SECTIONS, useStore } from '@/core/store'
import { links } from '@/data/content'
import { LinkButton } from './controls'
import { Icon } from './icons'

const spring = { type: 'spring', stiffness: 260, damping: 28 } as const

/**
 * The island: a floating capsule. Fully open at the top of the page, it folds down to the
 * current section and a progress ring while you read, and opens again on hover or scroll up.
 */
export function Nav() {
  const section = useStore((s) => s.section)
  const entered = useStore((s) => s.entered)
  const menu = useStore((s) => s.menu)
  const project = useStore((s) => s.project)
  const set = useStore((s) => s.set)
  const [compact, setCompact] = useState(false)
  const [hover, setHover] = useState(false)
  const [narrow, setNarrow] = useState(() => innerWidth < 960)
  const ring = useRef<SVGCircleElement>(null)

  useEffect(() => {
    let last = scrollY
    const onScroll = () => {
      const y = scrollY
      if (y < innerHeight * 0.5) setCompact(false)
      else if (y > last + 4) setCompact(true)
      else if (y < last - 8) setCompact(false)
      last = y
      const max = document.documentElement.scrollHeight - innerHeight
      ring.current?.style.setProperty('stroke-dashoffset', String(1 - Math.min(1, y / Math.max(1, max))))
    }
    const onResize = () => setNarrow(innerWidth < 960)
    addEventListener('scroll', onScroll, { passive: true })
    addEventListener('resize', onResize)
    return () => { removeEventListener('scroll', onScroll); removeEventListener('resize', onResize) }
  }, [])

  useEffect(() => {
    if (!menu) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') set({ menu: false }) }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [menu, set])

  const go = (id: string) => (e: React.MouseEvent) => { e.preventDefault(); set({ menu: false }); scrollToTarget(id) }
  const open = !narrow && (!compact || hover)
  const now = SECTIONS[section]

  return (
    <>
      <motion.header
        className="island"
        layout
        initial={{ y: -96, opacity: 0 }}
        animate={entered && project === null ? { y: 0, opacity: 1 } : { y: -96, opacity: 0 }}
        transition={{ ...spring, delay: entered ? 0.1 : 0 }}
        onPointerEnter={() => setHover(true)}
        onPointerLeave={() => setHover(false)}
        onFocusCapture={() => setHover(true)}
        onBlurCapture={() => setHover(false)}
      >
        <motion.a layout="position" className="logo" href="#top" onClick={go('top')} aria-label="Vinod Dhundhara, back to the top">
          <span className="logo-mark">V<i /></span>
          {!narrow && <span>Vinod</span>}
        </motion.a>
        <AnimatePresence mode="popLayout" initial={false}>
          {open ? (
            <motion.nav key="links" className="island-links" aria-label="Sections" initial={{ opacity: 0, filter: 'blur(6px)' }} animate={{ opacity: 1, filter: 'blur(0px)' }} exit={{ opacity: 0, filter: 'blur(6px)' }} transition={{ duration: 0.35 }}>
              {SECTIONS.slice(1).map((s, i) => (
                <a key={s.id} href={`#${s.id}`} onClick={go(s.id)} data-on={section === i + 1} aria-current={section === i + 1 ? 'location' : undefined}>
                  {section === i + 1 && <motion.span layoutId="island-pill" className="island-pill" transition={spring} />}
                  {s.label}
                </a>
              ))}
            </motion.nav>
          ) : narrow && section === 0 ? (
            <motion.span key="name" className="island-name" initial={{ opacity: 0, filter: 'blur(6px)' }} animate={{ opacity: 1, filter: 'blur(0px)' }} exit={{ opacity: 0, filter: 'blur(6px)' }} transition={{ duration: 0.35 }}>
              Vinod Dhundhara
            </motion.span>
          ) : (
            <motion.span key="now" className="island-now" initial={{ opacity: 0, filter: 'blur(6px)' }} animate={{ opacity: 1, filter: 'blur(0px)' }} exit={{ opacity: 0, filter: 'blur(6px)' }} transition={{ duration: 0.35 }} aria-live="polite">
              <svg className="progress-ring" viewBox="0 0 24 24" aria-hidden>
                <circle cx="12" cy="12" r="9" stroke="rgb(12 24 70 / .12)" />
                <circle ref={ring} cx="12" cy="12" r="9" stroke="var(--color-accent)" pathLength={1} strokeDasharray="1" strokeDashoffset="1" strokeLinecap="round" />
              </svg>
              <span className="mono text-[0.8rem] text-slate">{now.n}</span>
              {now.label}
            </motion.span>
          )}
        </AnimatePresence>
        {narrow ? (
          <motion.button layout="position" type="button" className="menu-btn" aria-expanded={menu} aria-controls="sheet" aria-label={menu ? 'Close menu' : 'Open menu'} onClick={() => set({ menu: !menu })}>
            <i /><i />
          </motion.button>
        ) : (
          <motion.span layout="position"><LinkButton small href="#contact" onClick={go('contact')}>Let’s talk</LinkButton></motion.span>
        )}
      </motion.header>

      <AnimatePresence>
        {menu && narrow && (
          <motion.div key="scrim" className="scrim" onClick={() => set({ menu: false })} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} aria-hidden />
        )}
        {menu && narrow && (
          <motion.nav key="sheet" id="sheet" className="sheet glass" aria-label="Sections" initial={{ opacity: 0, y: -16, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -12, scale: 0.98 }} transition={spring}>
            {SECTIONS.slice(1).map((s, i) => (
              <motion.a key={s.id} className="big" href={`#${s.id}`} onClick={go(s.id)} initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} transition={{ ...spring, delay: 0.04 * i }} aria-current={section === i + 1 ? 'location' : undefined}>
                {s.label}<span>{s.n}</span>
              </motion.a>
            ))}
            <div className="mt-5 flex flex-wrap gap-2">
              {links.map((l) => <a key={l.id} className="social" href={l.href} target="_blank" rel="noreferrer"><Icon id={l.id} />{l.label}</a>)}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  )
}
