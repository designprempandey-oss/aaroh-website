import * as React from 'react'

/* Calm: nothing moves on its own. It is on when the visitor's system asks for
   less motion, or when they press "Motion" in the footer. WCAG 2.2.2 asks for a
   way to stop anything that keeps moving; this is that one switch. */
const KEY = 'aaroh-calm'
const mq = typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null
let chosen: boolean | null = (() => { try { const v = localStorage.getItem(KEY); return v === null ? null : v === '1' } catch { return null } })()
const subs = new Set<() => void>()
export const isCalm = () => chosen ?? mq?.matches ?? false
const apply = () => { if (typeof document !== 'undefined') document.documentElement.toggleAttribute('data-calm', isCalm()); subs.forEach((f) => f()) }
if (typeof document !== 'undefined') document.documentElement.toggleAttribute('data-calm', isCalm())
mq?.addEventListener('change', apply)

export function setCalm(v: boolean) {
  chosen = v
  try { localStorage.setItem(KEY, v ? '1' : '0') } catch { /* private mode */ }
  apply()
}
const sub = (f: () => void) => { subs.add(f); return () => { subs.delete(f) } }
export const useCalm = () => React.useSyncExternalStore(sub, isCalm, () => false)
