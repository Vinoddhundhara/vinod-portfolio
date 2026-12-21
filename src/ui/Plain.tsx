import { useEffect } from 'react'
import { useStore, webgl } from '@/core/store'
import { about, journey, links, person, projects, tech } from '@/data/content'
import { Icon } from './icons'

/** The same content as a calm document: for devices without WebGL, and for anyone who prefers it. */
export function Plain() {
  const set = useStore((s) => s.set)
  useEffect(() => {
    document.body.classList.add('flat-bg')
    return () => document.body.classList.remove('flat-bg')
  }, [])
  return (
    <main className="plain">
      <header>
        <p className="label">Portfolio</p>
        <h1 className="h-lg mt-4">Vinod Dhundhara</h1>
        <p className="role mt-5">FULL STACK DEVELOPER</p>
        <p className="lead mt-4">{person.tagline}</p>
        {webgl && <button type="button" className="btn btn-glass btn-sm mt-8" onClick={() => { scrollTo(0, 0); set({ flat: false }) }}>Open the 3D version<span className="dot"><Icon id="arrow" size={16} /></span></button>}
      </header>
      <section aria-labelledby="p-about">
        <h2 id="p-about" className="h-md">About</h2>
        {about.map((a) => (
          <div key={a.title} className="mt-7">
            <h3 className="text-xl font-semibold">{a.title}</h3>
            <p className="body mt-2">{a.body}</p>
            {a.facts.map(([k, v]) => <p key={k} className="mt-2 text-slate">{k}: <span className="font-semibold text-ink">{v}</span></p>)}
          </div>
        ))}
      </section>
      <section aria-labelledby="p-skills">
        <h2 id="p-skills" className="h-md">What I build with</h2>
        <dl className="mt-6 grid gap-5 sm:grid-cols-2">{tech.map((t) => <div key={t.id}><dt className="font-semibold">{t.name}</dt><dd className="body mt-1">{t.line}</dd></div>)}</dl>
      </section>
      <section aria-labelledby="p-projects">
        <h2 id="p-projects" className="h-md">Work</h2>
        {projects.map((p) => (
          <article key={p.id} className="glass card mt-6">
            <h3 className="text-2xl font-semibold">{p.name}</h3>
            <p className="font-semibold text-accent">{p.kind}</p>
            <p className="body mt-2">{p.short}</p>
            <ul className="mt-3 grid gap-2">{p.features.map((f) => <li key={f.title}><strong className="font-semibold">{f.title}.</strong> <span className="text-slate">{f.body}</span></li>)}</ul>
            <p className="mt-3 text-slate">{p.stackLabel ?? 'Built with'}: {p.stack.join(', ')}</p>
            {p.links.length > 0 && <p className="mt-4 flex flex-wrap gap-3">{p.links.map((l) => <a key={l.href} className="tag" href={l.href} target="_blank" rel="noreferrer">{l.label}</a>)}</p>}
          </article>
        ))}
      </section>
      <section aria-labelledby="p-journey">
        <h2 id="p-journey" className="h-md">Journey</h2>
        {journey.map((j) => (
          <div key={j.year} className="mt-7">
            <h3 className="text-xl font-semibold">{j.title}</h3>
            <p className="text-slate">{j.where}, {j.when}</p>
            <ul className="mt-2 grid gap-1">{j.points.map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
        ))}
      </section>
      <section aria-labelledby="p-contact">
        <h2 id="p-contact" className="h-md">Contact</h2>
        <p className="mt-5"><a className="text-xl font-semibold underline decoration-[rgb(45_85_245/0.35)] underline-offset-4" href={`mailto:${person.email}`}>{person.email}</a></p>
        <p className="mt-5 flex flex-wrap gap-3">{links.map((l) => <a key={l.id} className="social" href={l.href} target="_blank" rel="noreferrer"><Icon id={l.id} />{l.label}</a>)}</p>
      </section>
    </main>
  )
}
