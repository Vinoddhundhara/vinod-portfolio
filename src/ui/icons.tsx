type Id = 'github' | 'linkedin' | 'leetcode' | 'arrow' | 'up' | 'down' | 'copy' | 'check' | 'close' | 'left' | 'right' | 'mail' | 'external' | 'drag' | 'play' | 'pause'

/** Simple line icons. Brand marks are paths so they can draw themselves on hover. */
export function Icon({ id, size = 20 }: { id: Id; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden className="icon" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {id === 'github' && <path pathLength={1} d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21" />}
      {id === 'linkedin' && <><path pathLength={1} d="M4 9.5V20M9.5 20V9.5M9.5 13.5c0-2.4 1.7-4 4.5-4s5 1.6 5 4.5v6" /><circle pathLength={1} cx="4" cy="5" r="1.3" /></>}
      {id === 'leetcode' && <path pathLength={1} d="M14.5 3 6.3 11.2a3.2 3.2 0 0 0 0 4.6l3.7 3.7a3.2 3.2 0 0 0 4.6 0l2.2-2.2M8.2 9.3l2.2-2.2a3.2 3.2 0 0 1 4.6 0l2 2M11.5 13.4h9" />}
      {id === 'arrow' && <path d="M7 17 17 7M8 7h9v9" />}
      {id === 'external' && <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />}
      {id === 'up' && <path d="M12 19V5M6 11l6-6 6 6" />}
      {id === 'down' && <path d="M12 5v14M6 13l6 6 6-6" />}
      {id === 'copy' && <><rect x="8" y="8" width="12" height="12" rx="3" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></>}
      {id === 'check' && <path d="m5 12.5 4.5 4.5L19 7.5" />}
      {id === 'close' && <path d="M6 6l12 12M18 6 6 18" />}
      {id === 'left' && <path d="M15 5l-7 7 7 7" />}
      {id === 'right' && <path d="M9 5l7 7-7 7" />}
      {id === 'mail' && <><rect x="3" y="5" width="18" height="14" rx="3" /><path d="m4 7 8 6 8-6" /></>}
      {id === 'play' && <path d="M8 5.5v13l10-6.5z" fill="currentColor" />}
      {id === 'pause' && <path d="M8.5 5.5v13M15.5 5.5v13" strokeWidth="3" />}
      {id === 'drag' && <path d="M8 12H3m0 0 2.5-2.5M3 12l2.5 2.5M16 12h5m0 0-2.5-2.5M21 12l-2.5 2.5" />}
    </svg>
  )
}
