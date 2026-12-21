/** Colours shared by the page and the 3D. Plain values only: no three.js in here, so the first download stays small. */
export const INK = '#0c1846'
export const PAPER = '#f4f6ff'
export const ACCENT = '#2d55f5'

/** Card gradient (top, bottom) and the project's own accent. */
export const projectTones: Record<string, { a: string; b: string; accent: string; glow: string }> = {
  easyboard: { a: '#c9dcff', b: '#eef3ff', accent: '#3d6bff', glow: '#9fc0ff' },
  careloop: { a: '#c4eedf', b: '#effaf5', accent: '#12976f', glow: '#93e0c4' },
  healthcare: { a: '#ffd3e2', b: '#fff2f6', accent: '#d9436f', glow: '#ffb0ca' },
  ott: { a: '#dacbff', b: '#f5f0ff', accent: '#6a3ff0', glow: '#c2a8ff' },
  intentguard: { a: '#ffdcc0', b: '#fff5ec', accent: '#d9661c', glow: '#ffc596' },
}

export const keyColors: Record<string, string> = {
  react: '#bde9f6',
  js: '#ffe49e',
  node: '#c2eed6',
  ts: '#b8d2ff',
  mongo: '#cdebc6',
  rest: '#ffd4ba',
  git: '#ffc7d6',
  frontend: '#d9c9ff',
  backend: '#c3c7ff',
  ai: '#f0c8ff',
  webapps: '#c0e1ff',
  deploy: '#ffcfc2',
}
