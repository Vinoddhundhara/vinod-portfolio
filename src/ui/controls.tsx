import { type ComponentProps, type CSSProperties, type ReactNode, useRef } from 'react'
import { Icon } from './icons'

type Look = 'dark' | 'glass'
type Common = { look?: Look; small?: boolean; icon?: Parameters<typeof Icon>[0]['id'] | null; children: ReactNode; className?: string }

/** A pill that leans a little towards the pointer, with a round arrow that turns on hover. */
function useMagnet<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const move = (e: React.PointerEvent) => {
    const el = ref.current
    if (!el || e.pointerType !== 'mouse') return
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left - r.width / 2) / r.width
    const y = (e.clientY - r.top - r.height / 2) / r.height
    el.style.translate = `${x * 7}px ${y * 6}px`
  }
  const leave = () => { if (ref.current) ref.current.style.translate = '' }
  const style: CSSProperties = { transition: 'translate .6s var(--ease-out), background .45s, color .45s, box-shadow .45s' }
  return { ref, onPointerMove: move, onPointerLeave: leave, style }
}

const cls = (look: Look, small?: boolean, icon?: unknown, extra = '') =>
  `btn ${look === 'dark' ? 'btn-dark' : 'btn-glass'} ${small ? 'btn-sm' : ''} ${icon === null ? 'btn-text' : ''} ${extra}`

export function Button({ look = 'dark', small, icon = 'arrow', children, className, ...rest }: Common & Omit<ComponentProps<'button'>, 'children'>) {
  const m = useMagnet<HTMLButtonElement>()
  return (
    <button type="button" {...rest} {...m} className={cls(look, small, icon, className)}>
      {children}
      {icon && <span className="dot"><Icon id={icon} size={small ? 16 : 18} /></span>}
    </button>
  )
}

export function LinkButton({ look = 'dark', small, icon = 'arrow', children, className, ...rest }: Common & Omit<ComponentProps<'a'>, 'children'>) {
  const m = useMagnet<HTMLAnchorElement>()
  return (
    <a {...rest} {...m} className={cls(look, small, icon, className)}>
      {children}
      {icon && <span className="dot"><Icon id={icon} size={small ? 16 : 18} /></span>}
    </a>
  )
}

/** The small numbered capsule that opens every section. */
export function Eyebrow({ n, children }: { n: string; children: ReactNode }) {
  return <span className="eyebrow" data-reveal="rise"><b>{n}</b>{children}</span>
}
