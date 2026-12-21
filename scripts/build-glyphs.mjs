/**
 * Outlines of V, I, N and D in Unbounded ExtraBold, so the 3D wordmark is cut from
 * the same letters as the page's type and no font file ships for it.
 * Units: cap height = 1, baseline at y = 0, x from the pen position.
 * Output: src/data/glyphs.json. Run with `npm run glyphs`.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import opentype from 'opentype.js'
import clipping from 'polygon-clipping'

const b = readFileSync('node_modules/@fontsource/unbounded/files/unbounded-latin-800-normal.woff')
const font = opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength))
const cap = (() => { const box = font.getPath('I', 0, 0, 1000).getBoundingBox(); return box.y2 - box.y1 })()
const r = (n) => Math.round(n * 10000) / 10000

function rings(char, steps = 14) {
  const out = []
  let ring = []
  let cur = [0, 0]
  const close = () => { if (ring.length > 2) out.push(ring); ring = [] }
  for (const c of font.getPath(char, 0, 0, 1000).commands) {
    if (c.type === 'M') { close(); ring = [[c.x, c.y]]; cur = [c.x, c.y] }
    else if (c.type === 'L') { ring.push([c.x, c.y]); cur = [c.x, c.y] }
    else if (c.type === 'Q' || c.type === 'C') {
      for (let i = 1; i <= steps; i++) {
        const t = i / steps, m = 1 - t
        ring.push(c.type === 'Q'
          ? [m * m * cur[0] + 2 * m * t * c.x1 + t * t * c.x, m * m * cur[1] + 2 * m * t * c.y1 + t * t * c.y]
          : [m ** 3 * cur[0] + 3 * m * m * t * c.x1 + 3 * m * t * t * c.x2 + t ** 3 * c.x,
             m ** 3 * cur[1] + 3 * m * m * t * c.y1 + 3 * m * t * t * c.y2 + t ** 3 * c.y])
      }
      cur = [c.x, c.y]
    } else if (c.type === 'Z') close()
  }
  close()
  // opentype draws with y down; flip so y is up, and scale so the cap height is 1.
  return out.map((p) => p.map(([x, y]) => [x / cap, -y / cap]))
}

const letters = {}
for (const ch of 'VIND') {
  const [a, ...rest] = rings(ch).map((x) => [[x]])
  // XOR of all contours gives the right holes whatever the winding.
  const shape = clipping.xor(a, ...rest)
  letters[ch] = {
    adv: r(font.charToGlyph(ch).advanceWidth / cap),
    polys: shape.map((poly) => poly.map((ring) => ring.slice(0, -1).map(([x, y]) => [r(x), r(y)]))),
  }
}
writeFileSync('src/data/glyphs.json', JSON.stringify({ letters }))
console.log(Object.entries(letters).map(([k, v]) => `${k}: adv ${v.adv}, ${v.polys.length} part(s), ${v.polys.flat().reduce((n, x) => n + x.length, 0)} points`).join('\n'))
