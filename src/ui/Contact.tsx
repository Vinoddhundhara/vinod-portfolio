import { AnimatePresence, motion } from 'motion/react'
import { type CSSProperties, useState } from 'react'
import { scrollToTarget } from '@/core/scroll'
import { live } from '@/core/store'
import { links, person } from '@/data/content'
import { Button, Eyebrow } from './controls'
import { Wordmark } from './Hero'
import { Icon } from './icons'
import { Split } from './reveal'

export function Contact() {
  const [copied, setCopied] = useState(false)
  const [message, setMessage] = useState('')
  const copy = async () => {
    try { await navigator.clipboard.writeText(person.email) } catch { /* the address is still on screen */ }
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }
  const send = (e: React.FormEvent) => {
    e.preventDefault()
    location.href = `mailto:${person.email}?subject=${encodeURIComponent('Hello Vinod')}&body=${encodeURIComponent(message)}`
  }
  return (
    <section id="contact" className="sec !pb-0" aria-labelledby="contact-title">
      <div className="wrap">
        <Eyebrow n="05">Contact</Eyebrow>
        <h2 id="contact-title" className="h-xl mt-8" aria-label="Let’s build something together.">
          <Split text="Let’s build" className="block" />
          <Split text="something together." className="block" delay={160} />
        </h2>
        <div className="contact-grid mt-14 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,30rem)] lg:items-end">
          <div>
            <p className="lead" data-reveal="mist">Have a project in mind, or a question about anything here? Write to me.</p>
            <div className="mail-pill glass mt-8 max-md:!mt-5" data-reveal="rise">
              <a href={`mailto:${person.email}`}>{person.email}</a>
              <button type="button" className="icon-btn shrink-0" onClick={copy} aria-label="Copy email address"><Icon id={copied ? 'check' : 'copy'} size={18} /></button>
            </div>
            <div className="mt-6 flex flex-wrap gap-3 max-md:!mt-4 max-md:gap-2" data-reveal="pop">
              {links.map((l, i) => (
                <a key={l.id} className="social" href={l.href} target="_blank" rel="noreferrer" style={{ '--i': i } as CSSProperties}>
                  <Icon id={l.id} />{l.label}
                </a>
              ))}
            </div>
          </div>
          <form className="glass card composer" data-reveal="rise" onSubmit={send}>
            <label htmlFor="message" className="label">Your message</label>
            <textarea id="message" className="mt-3" placeholder="What are you building?" value={message} onChange={(e) => { setMessage(e.target.value); live.typed = live.time }} />
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <span className="text-sm text-slate">Opens in your email app.</span>
              <Button type="submit" small icon="mail">Write email</Button>
            </div>
          </form>
        </div>
      </div>

      <footer className="finale">
        <div className="wrap">
          <Wordmark id="end-word" />
          <div className="finale-foot mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
            <p className="label">© 2026 Vinod Dhundhara</p>
            <p className="label max-sm:hidden">Full Stack Developer · Sirsa, Haryana</p>
            <Button look="glass" small icon="up" onClick={() => scrollToTarget('top')}>Back to top</Button>
          </div>
        </div>
      </footer>

      <AnimatePresence>
        {copied && (
          <motion.p className="toast" role="status" initial={{ opacity: 0, y: 16, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10 }}>
            Email address copied
          </motion.p>
        )}
      </AnimatePresence>
    </section>
  )
}
