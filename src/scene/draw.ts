/**
 * Interfaces drawn in code: the About screen, the key legends, and a screen for each project.
 * Text is limited to facts from the content and plain interface words; everything else is shapes.
 */
type C = CanvasRenderingContext2D
export const FONT = { sans: '"Figtree Variable", system-ui, sans-serif', mono: '"JetBrains Mono Variable", ui-monospace, monospace', display: '"Unbounded Variable", system-ui, sans-serif' }
const INK = '#0c1846'
const SLATE = '#5b6690'
const LINE = '#e5e8f4'

export function rr(c: C, x: number, y: number, w: number, h: number, r: number, fill?: string | CanvasGradient, stroke?: string, lw = 2) {
  c.beginPath()
  c.roundRect(x, y, w, h, r)
  if (fill) { c.fillStyle = fill; c.fill() }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke() }
}
export function text(c: C, s: string, x: number, y: number, size: number, o: { weight?: number; color?: string; align?: CanvasTextAlign; font?: string; base?: CanvasTextBaseline } = {}) {
  c.font = `${o.weight ?? 500} ${size}px ${o.font ?? FONT.sans}`
  c.fillStyle = o.color ?? INK
  c.textAlign = o.align ?? 'left'
  c.textBaseline = o.base ?? 'middle'
  c.fillText(s, x, y)
}
const dot = (c: C, x: number, y: number, r: number, fill: string) => { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = fill; c.fill() }
const bar = (c: C, x: number, y: number, w: number, h: number, fill = LINE) => rr(c, x, y, w, h, h / 2, fill)
function soft(c: C, blur = 30, y = 10, color = 'rgba(30,50,130,0.13)') { c.shadowColor = color; c.shadowBlur = blur; c.shadowOffsetY = y }
const flat = (c: C) => { c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetY = 0 }
function card(c: C, x: number, y: number, w: number, h: number, r = 22, fill = '#fff') { soft(c); rr(c, x, y, w, h, r, fill); flat(c) }
function grad(c: C, x0: number, y0: number, x1: number, y1: number, stops: string[]) {
  const g = c.createLinearGradient(x0, y0, x1, y1)
  stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s))
  return g
}
function wave(c: C, x: number, y: number, w: number, h: number, phase: number, fill: string | CanvasGradient, amp = 0.18) {
  c.beginPath()
  c.moveTo(x, y + h)
  for (let i = 0; i <= 40; i++) { const u = i / 40; c.lineTo(x + u * w, y + h * (0.45 + Math.sin(u * 6.2 + phase) * amp + Math.sin(u * 13 + phase * 1.7) * amp * 0.35)) }
  c.lineTo(x + w, y + h)
  c.closePath()
  c.fillStyle = fill
  c.fill()
}
/** A browser's top bar: three dots and an address pill. */
function chrome(c: C, W: number, h: number, highlight = false) {
  rr(c, 0, 0, W, h, 0, '#f3f5fc')
  ;['#ff8a8a', '#ffd36b', '#6fdc9b'].forEach((col, i) => dot(c, 38 + i * 30, h / 2, 9, col))
  const w = W * 0.42
  rr(c, (W - w) / 2, h / 2 - 20, w, 40, 20, highlight ? '#fff' : '#e9ecf7', highlight ? '#2d55f5' : undefined, 3)
  c.strokeStyle = SLATE; c.lineWidth = 3
  rr(c, (W - w) / 2 + 20, h / 2 - 7, 14, 12, 3, undefined, SLATE, 3)
  bar(c, (W - w) / 2 + 46, h / 2 - 5, w * 0.42, 10, highlight ? '#c8d4ff' : '#d3d8ea')
}

// ---------------------------------------------------------------- About: the two sides of one screen

export function drawInterface(c: C, W: number, H: number) {
  c.fillStyle = grad(c, 0, 0, 0, H, ['#f8f9ff', '#eef1ff'])
  c.fillRect(0, 0, W, H)
  rr(c, 0, 0, 260, H, 0, '#ffffff')
  rr(c, 40, 44, 50, 50, 15, grad(c, 40, 44, 90, 94, ['#7aa2ff', '#c3a8ff']))
  bar(c, 104, 60, 96, 16, '#dfe4f5')
  for (let i = 0; i < 6; i++) {
    const y = 150 + i * 70
    if (i === 1) rr(c, 24, y - 10, 212, 56, 18, '#eef2ff')
    rr(c, 44, y + 4, 26, 26, 8, i === 1 ? '#2d55f5' : '#d9def0')
    bar(c, 86, y + 10, i === 1 ? 110 : 90 - i * 6, 14, i === 1 ? '#9db3ff' : '#e3e7f4')
  }
  rr(c, 300, 40, 440, 58, 29, '#ffffff')
  c.strokeStyle = SLATE; c.lineWidth = 4; c.beginPath(); c.arc(336, 69, 10, 0, 7); c.stroke()
  bar(c, 362, 63, 190, 12, '#e3e7f4')
  dot(c, W - 140, 69, 26, '#ffffff'); dot(c, W - 70, 69, 26, '#ffd4e1'); dot(c, W - 70, 69, 15, '#ff9fbd')
  text(c, 'Overview', 300, 160, 44, { weight: 600, font: FONT.display })
  const cards = [['#dbe6ff', '#7aa2ff'], ['#e9ddff', '#a98bff'], ['#ffe2d2', '#ff9f73']]
  cards.forEach(([bg, fg], i) => {
    const x = 300 + i * 300
    card(c, x, 210, 276, 160)
    rr(c, x + 24, 234, 44, 44, 14, bg)
    dot(c, x + 46, 256, 9, fg)
    bar(c, x + 24, 300, 120, 14, '#e6e9f5')
    bar(c, x + 24, 330, 170 - i * 30, 22, '#c7d0ee')
    c.strokeStyle = fg; c.lineWidth = 5; c.beginPath()
    for (let k = 0; k <= 8; k++) c.lineTo(x + 200 + k * 7, 300 - Math.sin(k * 0.9 + i) * 14 - k * 2)
    c.stroke()
  })
  const cardH = H - 436
  card(c, 300, 396, 876, cardH)
  text(c, 'Activity', 334, 440, 26, { weight: 600 })
  bar(c, 1030, 430, 110, 22, '#eef2ff')
  const base = 396 + cardH - 56
  const span = cardH - 190
  for (let k = 0; k < 5; k++) bar(c, 340, base - k * (span / 4), 790, 2, '#eef0f7')
  const pts = Array.from({ length: 12 }, (_, k) => [340 + k * 72, base - 16 - (Math.sin(k * 0.8) * 0.5 + 0.5) * span * 0.5 - k * span * 0.04])
  c.beginPath(); c.moveTo(pts[0][0], base)
  pts.forEach(([x, y]) => c.lineTo(x, y))
  c.lineTo(pts.at(-1)![0], base); c.closePath()
  c.fillStyle = grad(c, 0, base - span, 0, base, ['rgba(122,162,255,0.45)', 'rgba(122,162,255,0)']); c.fill()
  c.beginPath(); pts.forEach(([x, y], k) => (k ? c.lineTo(x, y) : c.moveTo(x, y)))
  c.strokeStyle = '#4f78ff'; c.lineWidth = 6; c.lineJoin = 'round'; c.stroke()
  const last = pts.at(-1)!
  dot(c, last[0], last[1], 13, '#ffffff'); dot(c, last[0], last[1], 8, '#4f78ff')
  card(c, 1206, 210, W - 1236, H - 250)
  text(c, 'People', 1236, 254, 26, { weight: 600 })
  const rows = Math.min(10, Math.floor((H - 380) / 92))
  for (let k = 0; k < rows; k++) {
    const y = 310 + k * 92
    dot(c, 1258, y, 24, ['#cfe0ff', '#e6d8ff', '#ffd9e5', '#d4f1e5', '#ffe5cf'][k % 5])
    bar(c, 1296, y - 16, 120 - (k % 3) * 20, 12, '#d3d9ee')
    bar(c, 1296, y + 6, 80, 10, '#e9ecf6')
    rr(c, W - 128, y - 16, 70, 32, 16, ['#dff6ec', '#e8eeff', '#fff0e4'][k % 3])
  }
}

export function drawServer(c: C, W: number, H: number) {
  c.fillStyle = grad(c, 0, 0, W, H, ['#121a3d', '#0c1230'])
  c.fillRect(0, 0, W, H)
  ;['#ff8a8a', '#ffd36b', '#6fdc9b'].forEach((col, i) => dot(c, 44 + i * 30, 44, 9, col))
  ;['server.ts', 'routes.ts', 'auth.ts'].forEach((f, i) => {
    if (i === 0) rr(c, 160 + i * 190, 18, 176, 52, 14, '#1d2752')
    text(c, f, 182 + i * 190, 45, 24, { font: FONT.mono, color: i ? '#7f89b8' : '#e4e9ff' })
  })
  const K = '#c9a6ff', S = '#9fe3c4', Fn = '#8fb8ff', P = '#d6dcff', Cm = '#6f7aa8'
  const code: [string, string][][] = [
    [['import ', K], ['express ', P], ['from ', K], ["'express'", S]],
    [['import ', K], ['{ auth, validate } ', P], ['from ', K], ["'./middleware'", S]],
    [],
    [['const ', K], ['app ', P], ['= ', P], ['express', Fn], ['()', P]],
    [['app.', P], ['use', Fn], ['(express.', P], ['json', Fn], ['())', P]],
    [],
    [['// every route checks the token first', Cm]],
    [['app.', P], ['get', Fn], ["('/api/appointments'", S], [', auth, list)', P]],
    [['app.', P], ['post', Fn], ["('/api/appointments'", S], [', auth, ', P], ['validate', Fn], ['(slot), book)', P]],
    [['app.', P], ['post', Fn], ["('/api/login'", S], [', ', P], ['validate', Fn], ['(login), signIn)', P]],
    [],
    [['app.', P], ['listen', Fn], ['(process.env.PORT)', P]],
  ]
  code.forEach((line, i) => {
    const y = 140 + i * 50
    text(c, String(i + 1).padStart(2, ' '), 44, y, 24, { font: FONT.mono, color: '#46507d' })
    let x = 110
    for (const [s, col] of line) { text(c, s, x, y, 26, { font: FONT.mono, color: col }); x += c.measureText(s).width }
  })
  rr(c, 30, H - 290, W - 60, 260, 22, '#0a0f27')
  text(c, 'Terminal', 62, H - 250, 22, { font: FONT.mono, color: '#7f89b8' })
  const out: [string, string][] = [['$ npm run deploy', '#e4e9ff'], ['✓ build finished', '#9fe3c4'], ['✓ uploaded to S3, CloudFront refreshed', '#9fe3c4'], ['✓ live', '#9fe3c4']]
  out.forEach(([s, col], i) => text(c, s, 62, H - 196 + i * 44, 25, { font: FONT.mono, color: col }))
}

// ---------------------------------------------------------------- Skills: a legend for each key

export const KEY_LABEL: Record<string, string> = { react: 'React', js: 'JS', node: 'Node', ts: 'TS', mongo: 'Mongo', rest: 'REST', git: 'Git', frontend: 'Front', backend: 'Back', ai: 'AI', webapps: 'Apps', deploy: 'Deploy' }

/** One key's legend. `t` is the time and `a` how awake the key is, 0 to 1: each key moves its own way. */
export function drawKey(c: C, id: string, t: number, a: number) {
  const S = c.canvas.width
  c.clearRect(0, 0, S, S)
  c.save()
  c.scale(S / 256, S / 256)
  const ink = INK
  c.strokeStyle = ink
  c.fillStyle = ink
  c.lineWidth = 9
  c.lineCap = 'round'
  c.lineJoin = 'round'
  const cx = 128, cy = 100
  const e = a * a * (3 - 2 * a)
  switch (id) {
    case 'react': {
      for (let k = 0; k < 3; k++) { c.beginPath(); c.ellipse(cx, cy, 52, 19, (k * Math.PI) / 3 + t * 1.4 * e, 0, Math.PI * 2); c.lineWidth = 7; c.stroke() }
      dot(c, cx, cy, 11, ink)
      const ang = t * 4 * e
      dot(c, cx + Math.cos(ang) * 52 * Math.cos(t * 1.4 * e) - Math.sin(ang) * 19 * Math.sin(t * 1.4 * e), cy + Math.cos(ang) * 52 * Math.sin(t * 1.4 * e) + Math.sin(ang) * 19 * Math.cos(t * 1.4 * e), 8 * e, '#2d55f5')
      break
    }
    case 'js': {
      const s = 1 + Math.sin(t * 6) * 0.05 * e
      c.translate(cx, cy); c.scale(s, s)
      rr(c, -52, -52, 104, 104, 24, undefined, ink, 8)
      text(c, 'JS', 2, 6, 50, { weight: 800, font: FONT.display, align: 'center' })
      c.globalAlpha = e
      text(c, '{', -78 - e * 6, 4, 46, { weight: 600, font: FONT.mono, align: 'center' })
      text(c, '}', 78 + e * 6, 4, 46, { weight: 600, font: FONT.mono, align: 'center' })
      break
    }
    case 'node': {
      c.translate(cx, cy); c.rotate(Math.round(t * 1.2 * e) * (Math.PI / 3) * 0 + Math.sin(t * 2) * 0.5 * e)
      c.beginPath(); for (let k = 0; k < 6; k++) { const q = (k / 6) * Math.PI * 2 + Math.PI / 6; c[k ? 'lineTo' : 'moveTo'](Math.cos(q) * 56, Math.sin(q) * 56) } c.closePath(); c.stroke()
      const r = 20 + Math.sin(t * 5) * 6 * e
      c.beginPath(); for (let k = 0; k < 6; k++) { const q = (k / 6) * Math.PI * 2 + Math.PI / 6; c[k ? 'lineTo' : 'moveTo'](Math.cos(q) * r, Math.sin(q) * r) } c.closePath(); c.fill()
      break
    }
    case 'ts': {
      rr(c, cx - 54, cy - 54, 108, 108, 24, ink)
      text(c, 'TS', cx - 6, cy + 10, 46, { weight: 800, font: FONT.display, align: 'center', color: '#fff' })
      if (Math.sin(t * 7) > -0.2 || a < 0.05) rr(c, cx + 30, cy - 6, 6, 40, 3, '#9fb6ff')
      rr(c, cx - 38, cy + 34, 76 * (0.35 + 0.65 * e), 6, 3, '#9fb6ff')
      break
    }
    case 'mongo': {
      c.translate(cx, cy + 56); c.rotate(Math.sin(t * 2.6) * 0.2 * e)
      c.beginPath(); c.moveTo(0, -116); c.bezierCurveTo(46, -80, 46, -26, 0, 0); c.bezierCurveTo(-46, -26, -46, -80, 0, -116); c.fill()
      c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, -100); c.lineTo(0, -6); c.stroke()
      c.strokeStyle = ink; c.lineWidth = 7; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 16); c.stroke()
      break
    }
    case 'rest': {
      const L = cx - 54, R = cx + 54
      dot(c, L, cy, 15, ink); dot(c, R, cy, 15, ink)
      c.lineWidth = 6
      c.beginPath(); c.moveTo(L + 26, cy - 18); c.lineTo(R - 26, cy - 18); c.lineTo(R - 38, cy - 30); c.stroke()
      c.beginPath(); c.moveTo(R - 26, cy + 18); c.lineTo(L + 26, cy + 18); c.lineTo(L + 38, cy + 30); c.stroke()
      const u = (Math.sin(t * 3.2) * 0.5 + 0.5)
      if (e > 0.02) dot(c, L + 26 + u * (R - L - 52), cy - 18 + (Math.cos(t * 3.2) > 0 ? 0 : 36), 9 * e, '#2d55f5')
      break
    }
    case 'git': {
      c.lineWidth = 8
      c.beginPath(); c.moveTo(cx - 24, cy - 60); c.lineTo(cx - 24, cy + 60); c.stroke()
      const draw = a < 0.05 ? 1 : (t * 0.7) % 1.25
      c.save(); c.setLineDash([200]); c.lineDashOffset = 200 * (1 - Math.min(1, draw)); c.beginPath(); c.moveTo(cx - 24, cy - 34); c.bezierCurveTo(cx + 40, cy - 30, cx + 40, cy + 30, cx - 24, cy + 34); c.stroke(); c.restore()
      ;[-60, -34, 34, 60].forEach((y) => { dot(c, cx - 24, cy + y, 13, ink); dot(c, cx - 24, cy + y, 6, '#fff') })
      dot(c, cx + 24, cy, 13, '#2d55f5')
      break
    }
    case 'frontend': {
      rr(c, cx - 62, cy - 50, 124, 100, 16, undefined, ink, 7)
      c.beginPath(); c.moveTo(cx - 62, cy - 26); c.lineTo(cx + 62, cy - 26); c.lineWidth = 6; c.stroke()
      const sw = (Math.sin(t * 2.4) * 0.5 + 0.5) * e
      rr(c, cx - 48 + sw * 56, cy - 14, 40, 52, 7, ink)
      rr(c, cx + 8 - sw * 56, cy - 14, 40, 22, 7, '#9fb6ff')
      rr(c, cx + 8 - sw * 56, cy + 16, 40, 22, 7, '#c9b6ff')
      break
    }
    case 'backend': {
      for (let k = 0; k < 3; k++) {
        const y = cy - 52 + k * 36
        rr(c, cx - 58, y, 116, 28, 9, undefined, ink, 6)
        const on = e > 0.05 ? Math.floor(t * 4) % 3 === k : k === 0
        dot(c, cx + 38, y + 14, 6, on ? '#14b27a' : ink)
        bar(c, cx - 44, y + 11, 44, 6, ink)
      }
      break
    }
    case 'ai': {
      const star = (x: number, y: number, r: number, rot: number) => { c.save(); c.translate(x, y); c.rotate(rot); c.beginPath(); for (let k = 0; k < 8; k++) { const q = (k / 8) * Math.PI * 2; const rad = k % 2 ? r * 0.28 : r; c.lineTo(Math.cos(q) * rad, Math.sin(q) * rad) } c.closePath(); c.fill(); c.restore() }
      star(cx - 6, cy + 6, 48 * (1 + Math.sin(t * 4) * 0.08 * e), t * 0.8 * e)
      star(cx + 46, cy - 38, 18 * (0.8 + (Math.sin(t * 5 + 1) * 0.5 + 0.5) * 0.5 * e + 0.2), 0)
      star(cx + 42, cy + 44, 12 * (0.7 + (Math.sin(t * 6 + 2) * 0.5 + 0.5) * 0.6 * e + 0.3), 0)
      break
    }
    case 'webapps': {
      rr(c, cx - 60, cy - 52, 120, 104, 18, undefined, ink, 7)
      for (let k = 0; k < 4; k++) {
        const x = cx - 38 + (k % 2) * 44, y = cy - 30 + Math.floor(k / 2) * 44
        const p = e > 0.05 ? Math.min(1, Math.max(0, Math.sin(t * 3 - k * 0.7) * 0.5 + 0.7)) : 1
        c.save(); c.translate(x + 16, y + 16); c.scale(p, p); rr(c, -16, -16, 32, 32, 8, k === 1 ? '#2d55f5' : ink); c.restore()
      }
      break
    }
    case 'deploy': {
      c.lineWidth = 8
      c.beginPath(); c.arc(cx - 26, cy + 16, 26, Math.PI * 0.5, Math.PI * 1.5); c.arc(cx + 2, cy - 12, 34, Math.PI, Math.PI * 1.85); c.arc(cx + 34, cy + 14, 28, Math.PI * 1.5, Math.PI * 0.5); c.closePath(); c.stroke()
      const up = e > 0.05 ? (t * 0.9) % 1 : 0
      c.globalAlpha = 1 - up * 0.8
      const y = cy + 30 - up * 40
      c.beginPath(); c.moveTo(cx + 4, y + 26); c.lineTo(cx + 4, y - 14); c.moveTo(cx - 12, y + 2); c.lineTo(cx + 4, y - 14); c.lineTo(cx + 20, y + 2); c.strokeStyle = '#2d55f5'; c.stroke()
      break
    }
  }
  c.restore()
  c.save()
  c.scale(S / 256, S / 256)
  text(c, KEY_LABEL[id], 128, 206, 31, { weight: 700, align: 'center', color: ink })
  c.restore()
}

// ---------------------------------------------------------------- Work: a screen for each project

export const SCREEN: Record<string, { w: number; h: number }> = { easyboard: { w: 1600, h: 900 }, careloop: { w: 1600, h: 1030 }, healthcare: { w: 720, h: 1500 }, ott: { w: 1680, h: 720 }, intentguard: { w: 1600, h: 1030 } }

/** Draws a project's screen. Where video plays (see film.ts) the canvas stays clear and only the controls are drawn. */
export function drawProject(c: C, id: string, f: number, t: number, playing = true) {
  const { w: W, h: H } = SCREEN[id]
  c.clearRect(0, 0, W, H)
  c.save()
  if (id === 'easyboard') easyboard(c, W, H, f, t, playing)
  else if (id === 'careloop') careloop(c, W, H, f)
  else if (id === 'healthcare') healthcare(c, W, H, f, t)
  else if (id === 'ott') ott(c, W, H, f, t, playing)
  else intentguard(c, W, H, f, t)
  c.restore()
}

function scene(c: C, x: number, y: number, w: number, h: number, t: number, warm = false) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip()
  c.fillStyle = grad(c, x, y, x, y + h, warm ? ['#ffd9c7', '#ffc2d6', '#c9b6ff'] : ['#a9c8ff', '#cdb8ff', '#ffd3e0'])
  c.fillRect(x, y, w, h)
  dot(c, x + w * 0.68, y + h * 0.36, h * 0.16, 'rgba(255,255,255,0.9)')
  wave(c, x, y + h * 0.42, w, h * 0.58, t * 0.6, 'rgba(255,255,255,0.35)')
  wave(c, x, y + h * 0.55, w, h * 0.45, t * 0.8 + 2, 'rgba(140,120,255,0.35)', 0.14)
  wave(c, x, y + h * 0.7, w, h * 0.3, t + 4, 'rgba(90,110,230,0.45)', 0.12)
  c.restore()
}

/** A round play button, shown while the video is paused. */
function playButton(c: C, x: number, y: number, r: number, color: string) {
  soft(c, 40, 12, 'rgba(20,10,60,0.3)'); dot(c, x, y, r, 'rgba(255,255,255,0.94)'); flat(c)
  c.fillStyle = color; c.beginPath(); c.moveTo(x - r * 0.24, y - r * 0.42); c.lineTo(x + r * 0.46, y); c.lineTo(x - r * 0.24, y + r * 0.42); c.closePath(); c.fill()
}

function easyboard(c: C, W: number, H: number, f: number, t: number, playing: boolean) {
  if (f > 1) scene(c, 0, 0, W, H, t)
  if (f === 0) {
    ;['Samsung Tizen', 'LG webOS'].forEach((s, i) => {
      const x = 70 + i * 340
      soft(c, 30, 10, 'rgba(20,30,90,0.2)'); rr(c, x, 70, 310, 90, 45, 'rgba(255,255,255,0.88)'); flat(c)
      rr(c, x + 18, 88, 54, 54, 27, i ? '#ffd2e0' : '#cfe0ff')
      rr(c, x + 31, 104, 28, 18, 4, undefined, INK, 4)
      text(c, s, x + 88, 116, 30, { weight: 600 })
    })
  }
  if (f === 1) {
    if (!playing) playButton(c, W / 2, H / 2, 70, INK)
    rr(c, 70, H - 110, W - 140, 60, 30, 'rgba(255,255,255,0.86)')
    bar(c, 110, H - 86, W - 220, 12, '#dfe5fb')
  }
  if (f === 2) {
    rr(c, 0, 0, W, H, 0, 'rgba(244,246,255,0.78)')
    text(c, 'Screens', 80, 90, 44, { weight: 600, font: FONT.display })
    for (let k = 0; k < 6; k++) {
      const x = 80 + (k % 3) * 490, y = 160 + Math.floor(k / 3) * 350
      card(c, x, y, 450, 310, 26)
      c.save(); c.beginPath(); c.roundRect(x + 20, y + 20, 410, 200, 16); c.clip(); scene(c, x + 20, y + 20, 410, 200, t + k, k % 2 === 1); c.restore()
      dot(c, x + 42, y + 262, 10, '#14b27a')
      text(c, `Screen ${k + 1}`, x + 64, y + 262, 30, { weight: 600 })
      bar(c, x + 300, y + 254, 110, 16, '#e3e8f7')
    }
  }
  if (f === 3) {
    soft(c, 40, 12, 'rgba(20,30,90,0.25)'); rr(c, 60, H - 300, W - 120, 250, 32, 'rgba(255,255,255,0.9)'); flat(c)
    text(c, 'Playlist', 100, H - 250, 34, { weight: 600, font: FONT.display })
    for (let k = 0; k < 5; k++) {
      const x = 100 + k * 286
      c.save(); c.beginPath(); c.roundRect(x, H - 200, 260, 110, 16); c.clip(); scene(c, x, H - 200, 260, 110, k * 2, k % 2 === 0); c.restore()
      if (k === 1) { rr(c, x - 6, H - 206, 272, 122, 20, undefined, '#2d55f5', 6); bar(c, x, H - 76, 260 * ((t * 0.15) % 1), 8, '#2d55f5') }
    }
  }
}

function careloop(c: C, W: number, H: number, f: number) {
  c.fillStyle = '#f6f8fd'; c.fillRect(0, 0, W, H)
  chrome(c, W, 72, f === 3)
  rr(c, 0, 72, 240, H - 72, 0, '#ffffff')
  const tenants = [['#c4eedf', '#12976f'], ['#cfe0ff', '#3d6bff'], ['#ffd9e4', '#d9436f']]
  tenants.forEach(([bg, fg], i) => {
    rr(c, 30, 104 + i * 78, 60, 60, 18, bg, f === 0 && i === 0 ? fg : undefined, 4)
    text(c, 'ABC'[i], 60, 136 + i * 78, 28, { weight: 700, align: 'center', color: fg })
    bar(c, 108, 126 + i * 78, 96, 14, '#e3e7f4')
  })
  for (let k = 0; k < 5; k++) { rr(c, 30, 380 + k * 62, 30, 30, 9, k === 1 ? '#12976f' : '#dfe3f1'); bar(c, 76, 388 + k * 62, 120, 14, k === 1 ? '#a8e3cc' : '#e3e7f4') }
  const X = 280
  if (f === 0) {
    text(c, 'Hospitals', X, 140, 46, { weight: 600, font: FONT.display })
    tenants.forEach(([bg, fg], i) => {
      const x = X + i * 430
      card(c, x, 200, 400, 560, 28)
      rr(c, x, 200, 400, 150, [28, 28, 0, 0] as unknown as number, bg)
      c.strokeStyle = fg; c.lineWidth = 6; rr(c, x + 150, 236, 100, 84, 10, undefined, fg, 6); c.beginPath(); c.moveTo(x + 200, 254); c.lineTo(x + 200, 298); c.moveTo(x + 178, 276); c.lineTo(x + 222, 276); c.stroke()
      text(c, `Hospital ${'ABC'[i]}`, x + 30, 400, 34, { weight: 600 })
      for (let k = 0; k < 4; k++) bar(c, x + 30, 450 + k * 50, 300 - k * 40, 16, '#e6e9f4')
      rr(c, x + 30, 680, 150, 46, 23, '#f1f3fa')
      rr(c, x + 48, 693, 18, 16, 4, undefined, SLATE, 3); text(c, 'Own data', x + 78, 703, 22, { weight: 600, color: SLATE })
    })
  }
  if (f === 1) {
    text(c, 'Appointments', X, 140, 46, { weight: 600, font: FONT.display })
    for (let d = 0; d < 7; d++) { const x = X + d * 112; rr(c, x, 196, 96, 110, 22, d === 2 ? '#12976f' : '#fff'); bar(c, x + 24, 226, 48, 12, d === 2 ? '#a8e3cc' : '#e3e7f4'); text(c, String(d + 12), x + 48, 272, 34, { weight: 700, align: 'center', color: d === 2 ? '#fff' : INK }) }
    for (let k = 0; k < 5; k++) {
      const y = 350 + k * 120
      card(c, X, y, 760, 100, 22)
      dot(c, X + 56, y + 50, 28, ['#cfe0ff', '#ffd9e4', '#c4eedf', '#e6d8ff', '#ffe5cf'][k])
      bar(c, X + 104, y + 32, 220, 16, '#d6dbef'); bar(c, X + 104, y + 60, 140, 12, '#e8ebf5')
      rr(c, X + 600, y + 30, 130, 40, 20, k === 0 ? '#12976f' : '#eef7f3'); bar(c, X + 626, y + 45, 78, 10, k === 0 ? '#bdf0db' : '#a8e3cc')
    }
    card(c, X + 800, 196, W - X - 840, 760, 28)
    dot(c, X + 800 + (W - X - 840) / 2, 320, 70, '#c4eedf')
    bar(c, X + 860, 430, W - X - 960, 20, '#d6dbef'); bar(c, X + 900, 470, W - X - 1040, 14, '#e8ebf5')
    for (let k = 0; k < 4; k++) bar(c, X + 840, 560 + k * 70, W - X - 920 - k * 30, 16, '#eef0f7')
  }
  if (f === 2) {
    text(c, 'Roles', X, 140, 46, { weight: 600, font: FONT.display })
    card(c, X, 200, W - X - 40, 760, 28)
    const cols = ['View', 'Edit', 'Manage']
    cols.forEach((s, i) => text(c, s, X + 560 + i * 240, 260, 26, { weight: 600, color: SLATE, align: 'center' }))
    ;['Admin', 'Doctor', 'Staff', 'Patient'].forEach((r, k) => {
      const y = 340 + k * 150
      bar(c, X + 40, y - 70, W - X - 120, 2, '#eef0f7')
      dot(c, X + 70, y, 28, ['#c4eedf', '#cfe0ff', '#ffe5cf', '#ffd9e4'][k])
      text(c, r, X + 120, y, 32, { weight: 600 })
      cols.forEach((_, i) => {
        const on = i <= 2 - Math.max(0, k - 1) && !(k === 3 && i > 0)
        const x = X + 560 + i * 240
        rr(c, x - 44, y - 24, 88, 48, 24, on ? '#12976f' : '#e3e7f2')
        dot(c, on ? x + 20 : x - 20, y, 18, '#fff')
      })
    })
  }
  if (f === 3) {
    text(c, 'One address, one hospital', X, 140, 42, { weight: 600, font: FONT.display })
    tenants.forEach(([bg, fg], i) => {
      const y = 240 + i * 240
      rr(c, X, y, 400, 80, 40, '#fff', fg, 4)
      rr(c, X + 26, y + 30, 14, 14, 3, undefined, SLATE, 3); bar(c, X + 56, y + 32, 140, 14, '#d6dbef'); text(c, `.hospital-${'abc'[i]}`, X + 206, y + 40, 26, { font: FONT.mono, color: fg })
      c.strokeStyle = fg; c.lineWidth = 5; c.setLineDash([12, 12]); c.beginPath(); c.moveTo(X + 420, y + 40); c.bezierCurveTo(X + 560, y + 40, X + 560, y + 60, X + 700, y + 60); c.stroke(); c.setLineDash([])
      card(c, X + 700, y - 10, 520, 160, 26)
      rr(c, X + 730, y + 20, 100, 100, 22, bg)
      text(c, 'ABC'[i], X + 780, y + 72, 44, { weight: 700, align: 'center', color: fg })
      bar(c, X + 860, y + 40, 240, 18, '#d6dbef'); bar(c, X + 860, y + 80, 160, 14, '#e8ebf5')
    })
  }
}

function healthcare(c: C, W: number, H: number, f: number, t: number) {
  c.save()
  c.beginPath(); c.roundRect(0, 0, W, H, 96); c.clip()
  c.fillStyle = grad(c, 0, 0, 0, H, ['#fff5f8', '#f7f3ff']); c.fillRect(0, 0, W, H)
  rr(c, W / 2 - 110, 26, 220, 56, 28, '#0c1846')
  text(c, '9:41', 70, 56, 28, { weight: 700 })
  dot(c, 92, 160, 40, '#ffd3e2'); dot(c, 92, 160, 22, '#ff9fbd')
  bar(c, 150, 138, 160, 16, '#e3d9e8'); text(c, 'Find your doctor', 150, 178, 34, { weight: 700 })
  const tabs = ['Admin', 'Doctor', 'Patient']
  rr(c, 40, 240, W - 80, 76, 38, '#ffffff')
  tabs.forEach((s, i) => {
    const w = (W - 96) / 3, x = 44 + i * w
    if (i === (f === 0 ? Math.floor(t * 0.7) % 3 : 2)) rr(c, x, 244, w, 68, 34, '#d9436f')
    text(c, s, x + w / 2, 279, 28, { weight: 600, align: 'center', color: i === (f === 0 ? Math.floor(t * 0.7) % 3 : 2) ? '#fff' : SLATE })
  })
  if (f === 0) {
    const role = Math.floor(t * 0.7) % 3
    for (let k = 0; k < 4; k++) {
      const y = 360 + k * 250
      card(c, 40, y, W - 80, 220, 32)
      rr(c, 74, y + 34, 70, 70, 20, ['#ffd3e2', '#cfe0ff', '#c4eedf'][role])
      bar(c, 170, y + 50, 300 - k * 30, 18, '#e0d8e6'); bar(c, 170, y + 84, 200, 14, '#efe9f2')
      for (let j = 0; j < 3; j++) rr(c, 74 + j * 170, y + 140, 150, 44, 22, '#f6f1f7')
    }
  }
  if (f === 1) {
    card(c, 40, 360, W - 80, 170, 32)
    text(c, 'How do you feel?', 76, 410, 30, { weight: 600, color: SLATE })
    bar(c, 76, 456, 420, 16, '#e8dfe9'); bar(c, 76, 488, 300, 16, '#e8dfe9')
    if (Math.sin(t * 6) > 0) rr(c, 384, 478, 4, 34, 2, '#d9436f')
    rr(c, 40, 570, W - 80, 200, 32, '#fde4ec')
    text(c, 'Suggested specialty', 76, 620, 28, { weight: 600, color: '#b2335a' })
    rr(c, 76, 660, 300, 70, 35, '#d9436f'); text(c, 'Specialist', 226, 696, 30, { weight: 700, align: 'center', color: '#fff' })
    for (let k = 0; k < 2; k++) {
      const y = 810 + k * 240
      card(c, 40, y, W - 80, 210, 32)
      dot(c, 120, y + 105, 50, ['#ffd3e2', '#cfe0ff'][k])
      bar(c, 196, y + 70, 240, 18, '#e0d8e6'); bar(c, 196, y + 104, 160, 14, '#efe9f2')
      rr(c, 196, y + 140, 180, 44, 22, '#f6f1f7')
    }
  }
  if (f === 2) {
    text(c, 'Pick a slot', 44, 400, 36, { weight: 700 })
    for (let d = 0; d < 5; d++) { const x = 40 + d * 128; rr(c, x, 440, 112, 120, 28, d === 1 ? '#d9436f' : '#fff'); text(c, String(d + 8), x + 56, 500, 36, { weight: 700, align: 'center', color: d === 1 ? '#fff' : INK }) }
    for (let k = 0; k < 12; k++) {
      const x = 40 + (k % 3) * 214, y = 610 + Math.floor(k / 3) * 120
      const taken = k === 2 || k === 7, picked = k === 4
      rr(c, x, y, 194, 96, 26, picked ? '#d9436f' : taken ? '#f1ecf2' : '#fff', taken ? undefined : picked ? undefined : '#f0d6e0', 3)
      if (taken) { c.save(); c.beginPath(); c.roundRect(x, y, 194, 96, 26); c.clip(); c.strokeStyle = '#e4dbe7'; c.lineWidth = 6; for (let s = -100; s < 300; s += 26) { c.beginPath(); c.moveTo(x + s, y + 96); c.lineTo(x + s + 96, y); c.stroke() } c.restore() }
      bar(c, x + 50, y + 42, 94, 14, picked ? '#ffd3e2' : taken ? '#dcd2df' : '#e0d8e6')
    }
    rr(c, 40, H - 200, W - 80, 110, 55, '#0c1846'); text(c, 'Book this slot', W / 2, H - 145, 34, { weight: 700, align: 'center', color: '#fff' })
  }
  if (f === 3) {
    card(c, 40, 360, W - 80, 520, 40)
    c.fillStyle = '#d9436f'; c.beginPath(); c.moveTo(W / 2, 430); c.lineTo(W / 2 + 120, 480); c.lineTo(W / 2 + 120, 600); c.bezierCurveTo(W / 2 + 120, 690, W / 2, 750, W / 2, 750); c.bezierCurveTo(W / 2, 750, W / 2 - 120, 690, W / 2 - 120, 600); c.lineTo(W / 2 - 120, 480); c.closePath(); c.fill()
    c.strokeStyle = '#fff'; c.lineWidth = 14; c.beginPath(); c.moveTo(W / 2 - 50, 590); c.lineTo(W / 2 - 10, 630); c.lineTo(W / 2 + 56, 556); c.stroke()
    rr(c, W / 2 - 80, 790, 160, 56, 28, '#fde4ec'); text(c, 'JWT', W / 2, 818, 28, { weight: 700, align: 'center', color: '#b2335a', font: FONT.mono })
    ;['/appointments', '/doctors', '/patients'].forEach((s, k) => {
      const y = 930 + k * 130
      card(c, 40, y, W - 80, 104, 28)
      rr(c, 74, y + 34, 26, 22, 5, undefined, '#d9436f', 4); c.beginPath(); c.arc(87, y + 34, 9, Math.PI, 0); c.stroke()
      text(c, s, 126, y + 52, 30, { font: FONT.mono })
    })
  }
  c.restore()
}

function ott(c: C, W: number, H: number, f: number, t: number, playing: boolean) {
  if (f === 0) {
    // The film plays under all of this: only the controls are drawn.
    c.fillStyle = grad(c, 0, H * 0.45, 0, H, ['rgba(20,14,60,0)', 'rgba(20,14,60,0.6)']); c.fillRect(0, 0, W, H)
    if (!playing) playButton(c, W / 2, H / 2 - 20, 70, '#6a3ff0')
    else { c.fillStyle = 'rgba(255,255,255,0.92)'; c.beginPath(); c.roundRect(70, H - 140, 9, 30, 3); c.roundRect(86, H - 140, 9, 30, 3); c.fill() }
    bar(c, 70, H - 70, W - 140, 10, 'rgba(255,255,255,0.3)')
    bar(c, 112, H - 136, 240, 22, 'rgba(255,255,255,0.75)')
    bar(c, W - 250, H - 136, 180, 22, 'rgba(255,255,255,0.4)')
  } else {
    c.fillStyle = grad(c, 0, 0, W, H, ['#1a1440', '#2a1d5c']); c.fillRect(0, 0, W, H)
    // A hole for the trailer to play through.
    c.save(); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.roundRect(60, 60, 700, 380, 30); c.fill(); c.restore()
    c.fillStyle = grad(c, 0, 240, 0, 440, ['rgba(20,14,60,0)', 'rgba(20,14,60,0.5)']); c.beginPath(); c.roundRect(60, 60, 700, 380, 30); c.fill()
    text(c, 'Watch now', 100, 400, 34, { weight: 700, color: '#fff' })
    rr(c, 100, 290, 64, 64, 32, '#fff'); c.fillStyle = '#6a3ff0'
    if (playing) { c.beginPath(); c.roundRect(120, 308, 8, 28, 2); c.roundRect(136, 308, 8, 28, 2); c.fill() }
    else { c.beginPath(); c.moveTo(124, 306); c.lineTo(146, 322); c.lineTo(124, 338); c.closePath(); c.fill() }
    for (let k = 0; k < 8; k++) {
      const x = 800 + (k % 4) * 210, y = 60 + Math.floor(k / 4) * 300
      const focus = k === Math.floor(t * 0.8) % 8
      c.save(); c.translate(x + 95, y + 135); c.scale(focus ? 1.06 : 1, focus ? 1.06 : 1)
      c.beginPath(); c.roundRect(-95, -135, 190, 270, 20); c.clip(); scene(c, -95, -135, 190, 270, k * 1.7, k % 2 === 0); c.restore()
      if (focus) rr(c, x - 6, y - 14, 202, 298, 24, undefined, '#fff', 5)
    }
    for (let k = 0; k < 4; k++) bar(c, 60 + k * 180, 500, 150, 14, 'rgba(255,255,255,0.35)')
    for (let k = 0; k < 6; k++) { c.save(); c.beginPath(); c.roundRect(60 + k * 120, 550, 104, 140, 14); c.clip(); scene(c, 60 + k * 120, 550, 104, 140, k, k % 2 === 1); c.restore() }
  }
}

function intentguard(c: C, W: number, H: number, f: number, t: number) {
  c.fillStyle = '#f7f6fb'; c.fillRect(0, 0, W, H)
  chrome(c, W, 72)
  const A = '#d9661c'
  card(c, 40, 110, 560, H - 150, 26)
  text(c, 'Requirement', 76, 160, 28, { weight: 700 })
  for (let k = 0; k < 9; k++) {
    const y = 214 + k * 52
    const hit = f === 0 && (k === 1 || k === 4 || k === 6)
    if (hit) rr(c, 64, y - 16, 500, 40, 12, '#ffe8d6')
    bar(c, 80, y - 6, 460 - (k % 3) * 70, 14, hit ? '#f3b48a' : '#e5e3ee')
  }
  const X = 630, Wd = W - X - 40
  card(c, X, 110, Wd, H - 150, 26, '#141a3a')
  const lines = [[60, 200], [90, 260], [60, 140], [120, 300], [90, 220], [90, 340], [60, 180], [120, 240], [90, 160], [60, 280], [90, 200], [60, 120]]
  lines.forEach(([x, w], k) => {
    const y = 170 + k * 54
    const bad = f === 1 && (k === 4 || k === 8)
    if (bad) rr(c, X + 18, y - 22, Wd - 36, 44, 10, k === 4 ? 'rgba(255,107,107,0.22)' : 'rgba(255,180,90,0.22)')
    text(c, String(k + 1).padStart(2, ' '), X + 30, y, 22, { font: FONT.mono, color: '#4b5585' })
    bar(c, X + x, y - 7, w, 14, ['#8fb8ff', '#c9a6ff', '#9fe3c4', '#d6dcff'][k % 4])
    bar(c, X + x + w + 16, y - 7, 90 + (k % 4) * 30, 14, '#3a4373')
  })
  if (f === 0) {
    ;['Who can book', 'What must be checked', 'What is never allowed'].forEach((s, k) => {
      const y = 760 + k * 74
      soft(c, 24, 8); rr(c, X + 60, y, Wd - 120, 58, 29, '#fff'); flat(c)
      dot(c, X + 92, y + 29, 10, A); text(c, s, X + 116, y + 30, 24, { weight: 600 })
    })
  }
  if (f === 1) {
    soft(c, 30, 10, 'rgba(0,0,0,0.25)'); rr(c, X + Wd - 470, 380, 430, 190, 24, '#fff'); flat(c)
    rr(c, X + Wd - 440, 410, 110, 40, 20, '#ffe1e1'); text(c, 'Mismatch', X + Wd - 385, 431, 22, { weight: 700, align: 'center', color: '#c23b3b' })
    bar(c, X + Wd - 440, 476, 350, 14, '#e5e3ee'); bar(c, X + Wd - 440, 506, 260, 14, '#e5e3ee')
  }
  if (f === 2 || f === 3) {
    rr(c, X, 110, Wd, H - 150, 26, 'rgba(20,26,58,0.72)')
    const cx = X + Wd / 2, cy = f === 2 ? 470 : 360
    if (f === 2) {
      c.lineCap = 'round'
      c.strokeStyle = 'rgba(255,255,255,0.15)'; c.lineWidth = 34; c.beginPath(); c.arc(cx, cy, 190, Math.PI * 0.75, Math.PI * 2.25); c.stroke()
      const sweep = 0.78 * Math.min(1, (t % 6) / 1.6)
      c.strokeStyle = grad(c, cx - 190, 0, cx + 190, 0, ['#ffb27a', '#ff8a5c', '#d9661c']); c.beginPath(); c.arc(cx, cy, 190, Math.PI * 0.75, Math.PI * (0.75 + 1.5 * sweep)); c.stroke()
      text(c, 'Trust Score', cx, cy - 10, 44, { weight: 600, font: FONT.display, align: 'center', color: '#fff' })
      text(c, 'every finding backed by evidence', cx, cy + 50, 26, { align: 'center', color: '#c9cde8' })
      ;['evidence', 'evidence', 'evidence'].forEach((_, k) => { rr(c, X + 80, 760 + k * 64, Wd - 160, 50, 25, 'rgba(255,255,255,0.1)'); dot(c, X + 110, 785 + k * 64, 9, k === 1 ? '#ffb45a' : '#7fe0b0'); bar(c, X + 136, 779 + k * 64, 380 - k * 60, 12, 'rgba(255,255,255,0.35)') })
    } else {
      const v = [['PASS', '#3ec28f'], ['REVIEW', '#ffb45a'], ['BLOCK', '#ff6b6b']]
      const on = Math.floor(t * 0.5) % 3
      v.forEach(([s, col], k) => {
        const x = cx - 330 + k * 230
        rr(c, x, cy - 50, 200, 100, 50, k === on ? col : 'rgba(255,255,255,0.1)', k === on ? undefined : col, 3)
        text(c, s, x + 100, cy + 2, 32, { weight: 700, align: 'center', color: k === on ? '#141a3a' : col, font: FONT.mono })
      })
      for (let k = 0; k < 4; k++) { rr(c, X + 80, 500 + k * 84, Wd - 160, 66, 20, 'rgba(255,255,255,0.1)'); dot(c, X + 116, 533 + k * 84, 11, v[k % 3][1]); bar(c, X + 146, 526 + k * 84, 420 - k * 50, 14, 'rgba(255,255,255,0.35)') }
    }
  }
}
