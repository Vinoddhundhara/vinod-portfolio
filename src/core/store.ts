import { create } from 'zustand'
import { projects, type TechId } from '@/data/content'

export const SECTIONS = [
  { id: 'top', label: 'Home', n: '00' },
  { id: 'about', label: 'About', n: '01' },
  { id: 'skills', label: 'Skills', n: '02' },
  { id: 'work', label: 'Work', n: '03' },
  { id: 'journey', label: 'Journey', n: '04' },
  { id: 'contact', label: 'Contact', n: '05' },
] as const
export type SectionId = (typeof SECTIONS)[number]['id']

/** Per-frame values. Mutated outside React on purpose: nothing here should ever cause a render. */
export const live = {
  time: 0,
  frame: 0,
  /** The opening, 0 to 1. */
  intro: 0,
  pointer: { x: 0, y: 0 },
  rawPointer: { x: 0, y: 0 },
  /** Where the pointer is on screen, in CSS pixels. */
  client: { x: -1, y: -1 },
  /** False until a pointer moves, so nothing reacts to an imaginary one. */
  touched: false,
  /** Which section is in the middle of the screen, and how far through it (e.g. 2.5). */
  at: 0,
  velocity: 0,
  /** Keystrokes in the contact form, for the closing wordmark to answer. */
  typed: -99,
}

export type Quality = 'high' | 'low'
type State = {
  ready: boolean
  entered: boolean
  section: number
  quality: Quality
  calm: boolean
  flat: boolean
  menu: boolean
  project: number | null
  feature: number
  tech: TechId
  hoverTech: TechId | null
  /** null: the About screen turns with the scroll; otherwise the side someone picked. */
  side: 'front' | 'back' | null
  /** The side the About screen shows by itself, when nobody has picked one. */
  autoSide: 'front' | 'back'
  /** Whether the video on the streaming and signage screens is playing. */
  playing: boolean
  set: (s: Partial<State>) => void
}

const prefersCalm = matchMedia('(prefers-reduced-motion: reduce)').matches
const coarse = matchMedia('(pointer: coarse)').matches
const weak = (navigator.hardwareConcurrency ?? 8) <= 4

function hasWebGL() {
  try {
    const gl = document.createElement('canvas').getContext('webgl2')
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
    return !!gl
  } catch {
    return false
  }
}
const query = new URLSearchParams(location.search)

export const webgl = hasWebGL()
export const useStore = create<State>((set) => ({
  ready: false,
  entered: false,
  section: 0,
  quality: coarse || weak || innerWidth < 768 ? 'low' : 'high',
  calm: prefersCalm,
  flat: !webgl || query.has('plain'),
  menu: false,
  project: null,
  feature: 0,
  tech: 'react',
  hoverTech: null,
  side: null,
  autoSide: 'front',
  playing: true,
  set,
}))

export const projectAt = (i: number) => (i + projects.length) % projects.length
