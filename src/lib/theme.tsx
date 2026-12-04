import * as React from 'react'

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
