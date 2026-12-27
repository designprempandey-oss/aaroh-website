import * as React from 'react'

/** Follows a media query. */
export function useMedia(q: string) {
  return React.useSyncExternalStore((f) => { const m = window.matchMedia(q); m.addEventListener('change', f); return () => m.removeEventListener('change', f) }, () => window.matchMedia(q).matches, () => false)
}
