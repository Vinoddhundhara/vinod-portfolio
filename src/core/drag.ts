/** How each 3D object has been turned by hand. The scene eases towards these numbers. */
export type Spin = { yaw: number; pitch: number; v: number; held: boolean }
const spins = new Map<string, Spin>()

export function getSpin(id: string): Spin {
  let s = spins.get(id)
  if (!s) spins.set(id, (s = { yaw: 0, pitch: 0, v: 0, held: false }))
  return s
}

type Options = {
  /** A press that hardly moves: a tap or a click. */
  onTap?: () => void
  /** Whether a finger turns the object. Off in the swipe rows, where a finger swipes instead. */
  touchSpins?: () => boolean
}

/** Pointer handlers that turn an object: sideways drags spin it, vertical ones tip it a little. */
export function dragHandlers(id: string, { onTap, touchSpins }: Options = {}) {
  let x = 0
  let y = 0
  let x0 = 0
  let y0 = 0
  let at = 0
  let down = false
  let spinning = false
  const end = () => { getSpin(id).held = false; down = false; spinning = false }
  return {
    onPointerDown(e: React.PointerEvent<HTMLElement>) {
      if (e.button !== 0) return
      down = true
      x = x0 = e.clientX
      y = y0 = e.clientY
      at = performance.now()
      spinning = e.pointerType !== 'touch' || !touchSpins || touchSpins()
      if (!spinning) return
      const s = getSpin(id)
      s.held = true
      s.v = 0
      e.currentTarget.setPointerCapture(e.pointerId)
    },
    onPointerMove(e: React.PointerEvent<HTMLElement>) {
      if (!down || !spinning) return
      const s = getSpin(id)
      const dx = e.clientX - x
      const dy = e.clientY - y
      x = e.clientX
      y = e.clientY
      s.yaw += dx * 0.0095
      s.pitch = Math.max(-0.45, Math.min(0.45, s.pitch + dy * 0.005))
      s.v = dx * 0.0095
    },
    onPointerUp(e: React.PointerEvent<HTMLElement>) {
      const tap = down && Math.hypot(e.clientX - x0, e.clientY - y0) < 8 && performance.now() - at < 450
      end()
      if (tap) onTap?.()
    },
    onPointerCancel: end,
    onLostPointerCapture() { getSpin(id).held = false; spinning = false },
  }
}
