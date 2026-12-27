import * as React from 'react'
import { flushSync } from 'react-dom'
import { sfx } from '@/lib/sfx'

type Ctx = { dark: boolean; setDark: React.Dispatch<React.SetStateAction<boolean>>; inverted?: boolean }
const ThemeCtx = React.createContext<Ctx>({ dark: false, setDark: () => {} })

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [dark, setDark] = React.useState(() => {
    try { const s = localStorage.getItem('aaroh-theme'); if (s) return s === 'dark' } catch { /* ignore */ }
    return window.matchMedia('(prefers-color-scheme: dark)').matches
  })
  React.useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    try { localStorage.setItem('aaroh-theme', dark ? 'dark' : 'light') } catch { /* ignore */ }
  }, [dark])
  return <ThemeCtx.Provider value={{ dark, setDark }}>{children}</ThemeCtx.Provider>
}

/** `dark` is the theme of the surface you're on, so it flips inside an
 *  inverted section. `pageDark` is the page's own theme. */
export const useTheme = () => {
  const c = React.useContext(ThemeCtx)
  return { ...c, pageDark: c.inverted ? !c.dark : c.dark }
}

/** Used to flip a band to the opposite theme. The site now keeps one
 *  theme top to bottom, so this is a plain wrapper. */
export function Invert({ children, className, as: As = 'div', id }: { children: React.ReactNode; className?: string; as?: 'div' | 'section'; id?: string }) {
  return <As id={id} className={className}>{children}</As>
}

/** The new theme opens as a circle from the pull cord (top right) and
 *  grows until it covers the page. Falls back to a plain swap. */
export function switchTheme(next: boolean, setDark: (v: boolean) => void, at?: { x: number; y: number }) {
  /* the cord is a switch, so Tonette plays on and off; the light itself passes as air */
  sfx('air', { transpose: next ? -3 : 3, gain: 0.8 })
  const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void>; finished: Promise<void> } }
  const apply = () => { flushSync(() => setDark(next)); document.documentElement.dataset.theme = next ? 'dark' : 'light' }
  if (!doc.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return apply()
  const knob = document.querySelector('.pullcord-knob')?.getBoundingClientRect()
  const x = at ? at.x : knob ? knob.left + knob.width / 2 : window.innerWidth - 40
  const y = at ? at.y : knob ? knob.top + knob.height / 2 : 60
  const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
  const root = document.documentElement
  root.classList.add('vt-theme')
  const vt = doc.startViewTransition(apply)
  vt.ready.then(() => {
    root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] }, { duration: 520, easing: 'cubic-bezier(.55,0,.2,1)', pseudoElement: '::view-transition-new(root)' })
  })
  vt.finished.finally(() => root.classList.remove('vt-theme'))
}
