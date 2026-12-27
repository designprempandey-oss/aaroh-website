import * as React from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence } from 'motion/react'
import { Viewer, type Look } from '@/components/Viewer'
import { giveBack } from '@/lib/focus'
import { sfx } from '@/lib/sfx'

/* Any picture on a case page can be looked at closer: useLook()(set, which one, where it stands). */

type Open = (list: Look[], at: number, from: Element | null) => void
const Ctx = React.createContext<Open>(() => {})
export const useLook = () => React.useContext(Ctx)

const seen = (r: DOMRect) => r.width > 40 && r.bottom > 0 && r.top < window.innerHeight && r.right > 0 && r.left < window.innerWidth
/** the picture as it stands on the page now, if it can be seen */
const onPage = (m: Look) => {
  for (const el of document.querySelectorAll<HTMLElement>('#main img, #main canvas[data-src]')) { if ((el.dataset.src ?? el.getAttribute('src')) !== m.src) continue; const r = el.getBoundingClientRect(); if (seen(r)) return r }
  return null
}

export function LookProvider({ children }: { children: React.ReactNode }) {
  const [st, setSt] = React.useState<{ id: number; list: Look[]; at: number; first: number; from: Element | null } | null>(null)
  const back = React.useRef<HTMLElement | null>(null), id = React.useRef(0)
  const open = React.useCallback<Open>((list, at, from) => {
    back.current = document.activeElement as HTMLElement | null
    sfx('look-closer'); setSt({ id: ++id.current, list, at, first: at, from })
  }, [])
  const close = React.useCallback(() => { sfx('step-back'); setSt(null); giveBack(back.current) }, [])
  const at = React.useCallback((n: number) => setSt((s) => s && { ...s, at: n }), [])
  return (
    <Ctx.Provider value={open}>
      {children}
      {createPortal(
        <AnimatePresence>
          {st && <Viewer key={st.id} list={st.list} at={st.at} onAt={at} onClose={close} spot={(i) => { const r = i === st.first ? st.from?.getBoundingClientRect() : undefined; return r && seen(r) ? r : onPage(st.list[i]) }} />}
        </AnimatePresence>, document.body)}
    </Ctx.Provider>
  )
}
