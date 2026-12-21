import { anchor } from '@/core/anchors'
import { useStore } from '@/core/store'
import { journey } from '@/data/content'
import { Eyebrow } from './controls'
import { Split } from './reveal'

export function Journey() {
  const flat = useStore((s) => s.flat)
  return (
    <section id="journey" className="sec" aria-labelledby="journey-title">
      <div className="wrap">
        <Eyebrow n="04">Journey</Eyebrow>
        <Split as="h2" id="journey-title" className="h-lg mt-7 block" text="The path so far" />
      </div>
      <ol className="wrap timeline mt-20" ref={anchor('timeline')}>
        {flat && <span className="flat-line" aria-hidden />}
        {journey.map((j, i) => (
          <li key={j.year} className="step" data-observe>
            <span className="year" aria-hidden>{j.year}</span>
            <span className="node" ref={anchor(`node-${i}`)} aria-hidden />
            <div className="stop glass card" data-reveal="rise">
              <p className="label">{j.when}</p>
              <h3 className="h-md mt-3">{j.title}</h3>
              <p className="mt-1.5 font-semibold text-slate">{j.where}</p>
              <ul className="body mt-4 grid gap-2">{j.points.map((x) => <li key={x}>{x}</li>)}</ul>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
