/** Where video plays on a project's screen, in canvas pixels. Kept free of three.js so the page can use it. */
export type Spot = { rect: [number, number, number, number]; bar: [number, number, number, number] | null; warm: boolean }

export const hasFilm = (id: string) => id === 'ott' || id === 'easyboard'

/** True when the project's screen shows video at feature `f`. */
export const plays = (id: string, f: number) => id === 'ott' || (id === 'easyboard' && f < 2)

export function filmSpot(id: string, f: number, W: number, H: number): Spot | null {
  if (!plays(id, f)) return null
  if (id === 'ott') return f === 0 ? { rect: [0, 0, W, H], bar: [70, H - 70, W - 140, 10], warm: true } : { rect: [60, 60, 700, 380], bar: null, warm: true }
  return { rect: [0, 0, W, H], bar: f === 1 ? [110, H - 86, W - 220, 12] : null, warm: false }
}
