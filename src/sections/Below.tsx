import * as React from 'react'
import { Problems } from '@/sections/Problems'
import { Services } from '@/sections/Services'
import { Work } from '@/sections/Work'
import { Process } from '@/sections/Process'
import { Pricing } from '@/sections/Pricing'
import { Guarantee } from '@/sections/Guarantee'
import { Testimonials, Faq, FinalCta } from '@/sections/Closing'
import { returningTo } from '@/lib/route'

const PARTS = [Problems, Services, Work, Process, Pricing, Testimonials, Guarantee, Faq, FinalCta]

/* Everything on the home page under the hero, in its own chunk. Sections mount one by one as you
   scroll toward them, so the first screen never waits on the rest of the page. A link to a section
   that isn't there yet (#pricing, the section nav) mounts everything and then goes there. */
export default function Below() {
  const [n, setN] = React.useState(() => (window.location.hash || returningTo() ? PARTS.length : 1))
  const [goTo, setGoTo] = React.useState(() => window.location.hash.slice(1))
  const edge = React.useRef<HTMLDivElement>(null)

  /* the next section mounts once the end of the page comes within reach */
  React.useEffect(() => {
    const el = edge.current
    if (!el || n >= PARTS.length) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) setN((v) => Math.min(PARTS.length, v + 1)) }, { rootMargin: '1400px 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [n])

  /* asked for a section: mount the lot, then scroll to it */
  React.useEffect(() => {
    const need = (id: string) => { if (id && !document.getElementById(id)) { setN(PARTS.length); setGoTo(id); return true } return false }
    const click = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.('a[href^="#"]') as HTMLAnchorElement | null
      if (a && need(a.getAttribute('href')!.slice(1))) e.preventDefault()
    }
    const ask = (e: Event) => need((e as CustomEvent<string>).detail)
    const hash = () => need(window.location.hash.slice(1))
    document.addEventListener('click', click, true); window.addEventListener('aaroh:need', ask); window.addEventListener('hashchange', hash)
    return () => { document.removeEventListener('click', click, true); window.removeEventListener('aaroh:need', ask); window.removeEventListener('hashchange', hash) }
  }, [])
  React.useEffect(() => {
    if (!goTo || n < PARTS.length) return
    /* sections above may still be settling (lazy layout, images), so land on it, then check again as it settles */
    const id = goTo; setGoTo('')
    const land = () => document.getElementById(id)?.scrollIntoView({ behavior: 'instant' as ScrollBehavior, block: 'start' })
    ;[0, 150, 400, 800].forEach((ms) => window.setTimeout(land, ms))
  }, [goTo, n])

  return <>{PARTS.slice(0, n).map((P, i) => <P key={i} />)}{n < PARTS.length && <div ref={edge} className="h-[150vh]" />}</>
}
