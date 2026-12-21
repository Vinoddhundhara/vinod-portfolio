import type { CSSProperties } from 'react'
import { anchor } from '@/core/anchors'
import { scrollToTarget } from '@/core/scroll'
import { useStore } from '@/core/store'
import { person } from '@/data/content'
import { LinkButton } from './controls'
import { Decode } from './reveal'

/** The letters of VINOD, with the O as a capsule. In 3D the scene draws them over this box; flat, this is what shows. */
export function Wordmark({ id }: { id: string }) {
  return (
    <div className="wordmark" ref={anchor(id)} aria-hidden>
      <span>V</span><span>I</span><span>N</span><b className="br" /><span className="cap" /><span>D</span>
    </div>
  )
}

export function Hero() {
  const entered = useStore((s) => s.entered)
  const go = (id: string) => (e: React.MouseEvent) => { e.preventDefault(); scrollToTarget(id) }
  return (
    <section id="top" className="hero" aria-label="Introduction">
      <div className="wrap hero-center">
        <h1 className="sr-only">Vinod Dhundhara, {person.role}</h1>
        <Wordmark id="hero-word" />
        <div className="hero-row">
          <div>
            <p className="role"><Decode text="FULL STACK DEVELOPER" start={entered} /></p>
            <p className="lead mt-4" data-reveal="mist" style={{ '--d': '650ms' } as CSSProperties}>{person.tagline}</p>
          </div>
          <div className="flex flex-wrap gap-3" data-reveal="pop" style={{ '--d': '950ms' } as CSSProperties}>
            <LinkButton href="#work" onClick={go('work')} icon="down" style={{ '--i': 0 } as CSSProperties}>See my work</LinkButton>
            <LinkButton look="glass" href="#contact" onClick={go('contact')} style={{ '--i': 1 } as CSSProperties}>Get in touch</LinkButton>
          </div>
        </div>
      </div>
      <div className="wrap hero-foot" data-reveal="mist" style={{ '--d': '1250ms' } as CSSProperties}>
        <span className="scroll-cue label"><i />Scroll to explore</span>
        <span className="label place">Sirsa, Haryana · India</span>
      </div>
    </section>
  )
}
