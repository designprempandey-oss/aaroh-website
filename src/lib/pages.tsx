import * as React from 'react'
import { caseSlug } from '@/cases'

/* The pages beside home, each in its own chunk. A page can be fetched before it is shown
   (`preload`), so a page turn opens straight onto it and never onto an empty sheet. */
type Page<P extends object> = React.FC<P> & { preload: () => Promise<void> }
function page<P extends object>(load: () => Promise<React.ComponentType<P>>): Page<P> {
  let Ready: React.ComponentType<P> | null = null, going: Promise<void> | null = null
  const preload = () => (going ??= load().then((C) => { Ready = C }, (e) => { going = null; throw e }))
  const Later = React.lazy(() => preload().then(() => ({ default: Ready! }))) as unknown as React.ComponentType<P>
  const Shown: React.FC<P> = (props) => { const [C] = React.useState(() => Ready ?? Later); return <C {...props} /> }
  return Object.assign(Shown, { preload })
}

/* home below the hero, the footer and the orange floor under the page */
export const Below = page<object>(() => import('@/sections/Below').then((m) => m.default))
export const Footer = page<object>(() => import('@/sections/Footer').then((m) => m.Footer))
export const Underlay = page<object>(() => import('@/sections/Closing').then((m) => m.Underlay))

export const CaseStudy = page<{ slug: string }>(() => import('@/pages/CaseStudy').then((m) => m.CaseStudy))
export const WorkPage = page<object>(() => import('@/pages/Work').then((m) => m.WorkPage))
export const BookPage = page<object>(() => import('@/pages/Book').then((m) => m.BookPage))
export const Playground = page<object>(() => import('@/pages/Playground').then((m) => m.Playground))
export const SystemPage = page<object>(() => import('@/pages/System').then((m) => m.SystemPage))

export const LostPage = page<{ path: string }>(() => import('@/pages/Lost').then((m) => m.LostPage))
/** the Cmd+K menu, fetched the first time it is asked for */
export const Jump = page<{ onClose: () => void }>(() => import('@/components/Jump').then((m) => m.Jump))

export type PageName = 'home' | 'lost' | 'work' | 'case' | 'book' | 'playground' | 'system'
const AT: Record<string, PageName> = { '': 'home', '/index.html': 'home', '/work': 'work', '/book': 'book', '/playground': 'playground', '/swipe-files': 'playground', '/system': 'system' }
/** the page at an address; anything we do not know is the 404 page */
export const pageOf = (p: string): PageName => (caseSlug(p) ? 'case' : AT[p.replace(/\/+$/, '')] ?? 'lost')

const PAGES = { work: WorkPage, case: CaseStudy, book: BookPage, playground: Playground, system: SystemPage, lost: LostPage }
/** Fetch the page at this address. A page that fails to arrive never blocks the turn. */
export const preload = (path: string): Promise<unknown> => { const n = pageOf(path); return (n === 'home' ? Promise.all([Below.preload(), Footer.preload()]) : PAGES[n].preload()).catch(() => {}) }
