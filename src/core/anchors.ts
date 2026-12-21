/**
 * The page decides where things are; the 3D follows. Each 3D object is tied to an
 * element in the layout, so CSS keeps it responsive and in step with the text.
 */
const elements = new Map<string, HTMLElement>()
const rects = new Map<string, DOMRect>()
let stamp = -1

export const anchor = (id: string) => (el: HTMLElement | null) => {
  if (el) elements.set(id, el)
  else elements.delete(id)
}

/** The element's box on screen, measured at most once per frame. */
export function rectOf(id: string, frame: number): DOMRect | null {
  if (frame !== stamp) { rects.clear(); stamp = frame }
  let r = rects.get(id)
  if (!r) {
    const el = elements.get(id)
    if (!el) return null
    r = el.getBoundingClientRect()
    rects.set(id, r)
  }
  return r
}

/** True when a box is on screen, or within `margin` screens of it (sideways too, for the swipe rows on phones). */
export const onScreen = (r: DOMRect | null, margin = 0.25): r is DOMRect =>
  !!r && r.width > 0 &&
  r.bottom > -innerHeight * margin && r.top < innerHeight * (1 + margin) &&
  r.right > -innerWidth * margin && r.left < innerWidth * (1 + margin)
