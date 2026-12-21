import { useEffect, useState } from 'react'
import { useStore } from '@/core/store'

/** A capsule that fills while the scene gets ready on the graphics card. */
export function Loader() {
  const ready = useStore((s) => s.ready)
  const [p, setP] = useState(0.08)
  useEffect(() => {
    if (ready) { setP(1); return }
    const id = setInterval(() => setP((v) => v + (0.88 - v) * 0.1), 120)
    return () => clearInterval(id)
  }, [ready])
  return (
    <div className="loader" data-done={ready} aria-hidden={ready} role="status" aria-label="Loading">
      <div className="grid justify-items-center gap-5">
        <span className="font-display text-lg font-semibold tracking-[-0.03em]">Vinod Dhundhara</span>
        <span className="bar"><i style={{ scale: `${p} 1` }} /></span>
      </div>
    </div>
  )
}
