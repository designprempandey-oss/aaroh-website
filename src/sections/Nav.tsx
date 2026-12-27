import * as React from 'react'
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from 'motion/react'
import { HugeiconsIcon } from '@hugeicons/react'
import { PaintBoardIcon, DashboardSquare01Icon, Globe02Icon, PresentationBarChart01Icon, AiMagicIcon, ArrowRight01Icon, Moon02Icon, Sun03Icon } from '@hugeicons/core-free-icons'
import { Logo, AButton, spring, toBook } from '@/components/primitives'
import { Dart } from '@/components/kit'
import { CASES, coverOf } from '@/cases'
import { href as routeHref } from '@/lib/route'
import { goHome } from '@/lib/mark-turn'
import { switchTheme, useTheme } from '@/lib/theme'
import { cn } from '@/lib/utils'
import { dropdown, menuItem, iconOn, iconOff, iconSwap, UI, TURN, PRESS, PRESS_SCALE } from '@/lib/motion'

const SERVICES = [
  { icon: DashboardSquare01Icon, title: 'Product UI/UX', body: 'Flows, dashboards and apps people finish', href: '#services' },
  { icon: PaintBoardIcon, title: 'Brand identity', body: 'A visual language only you can own', href: '#services' },
  { icon: Globe02Icon, title: 'Websites & landing pages', body: 'Copy, design and Framer build', href: '#services' },
  { icon: PresentationBarChart01Icon, title: 'Launch & sales assets', body: 'Decks, App Store, launch kits', href: '#services' },
  { icon: AiMagicIcon, title: 'AI-ready design systems', body: 'Tokens your AI tools can build from', href: '#services' },
]
const LINKS = [{ label: 'Playground', href: '/playground' }, { label: 'Process', href: '#process' }, { label: 'Pricing', href: '#pricing' }]
type Menu = 'services' | 'work'
const WIDE: Record<Menu, number> = { services: 440, work: 620 }

export function Nav({ path }: { path: string }) {
  const [scrolled, setScrolled] = React.useState(false)
  const { dark, setDark } = useTheme()
  const [open, setOpen] = React.useState(false)
  const [menu, setMenu] = React.useState<Menu | null>(null)
  /* which link the pointer is on: one soft highlight slides between them (a DialKit segmented pill) */
  const [hot, setHot] = React.useState<string | null>(null)
  const pill = (id: string) => hot === id ? <motion.span layoutId="nav-hot" aria-hidden="true" transition={UI} className="absolute inset-0 rounded-full bg-fill-h" /> : null
  const { scrollY } = useScroll()
  useMotionValueEvent(scrollY, 'change', (v) => setScrolled(v > 24))
  const timer = React.useRef(0)
  const show = (m: Menu) => { clearTimeout(timer.current); setMenu(m) }
  const stay = () => clearTimeout(timer.current)
  const leave = () => { timer.current = window.setTimeout(() => setMenu(null), 140) }
  React.useEffect(() => { setMenu(null); setOpen(false) }, [path])
  React.useEffect(() => { if (!menu) return; const k = (e: KeyboardEvent) => e.key === 'Escape' && setMenu(null); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k) }, [menu])
  /* the open panel is as tall as what it holds, and moves there when that changes */
  const [tall, setTall] = React.useState(0)
  const fit = React.useCallback((el: HTMLDivElement | null) => { if (el) setTall(el.offsetHeight) }, [])
  const atWork = path.startsWith('/work'), here = (h: string) => path === h
  const link = 'relative block whitespace-nowrap rounded-full px-3.5 py-2 text-[15px] transition-colors duration-150 ease-[var(--ease-ui)] hover:text-ink'
  const chevron = (on: boolean) => <motion.svg animate={{ rotate: on ? 180 : 0 }} transition={TURN} viewBox="0 0 12 12" width="11" height="11" aria-hidden="true" className="relative"><path d="M3 4.5l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></motion.svg>

  return (
    <header className="fixed inset-x-0 top-0 z-50 flex justify-center px-3">
      <motion.nav aria-label="Main" animate={{ y: scrolled ? 12 : 20, maxWidth: scrolled ? 760 : 1080 }} transition={{ type: 'spring', duration: 0.7, bounce: 0.1 }} className="relative w-full">
        <div className={cn('relative flex h-[64px] items-center justify-between rounded-[100px] border border-line bg-card/80 pl-6 pr-2.5 backdrop-blur-xl transition-shadow duration-500', scrolled ? 'shadow-[var(--shadow-lg)]' : 'shadow-[var(--shadow)]')}>
          <a href={routeHref('/')} onClick={goHome} data-sound="none" className="flex items-center text-ink" aria-label="Aaroh home">
            <Logo className="h-[26px] w-auto" />
          </a>

          <ul className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-0.5 md:flex" onPointerLeave={() => setHot(null)}>
            <li onPointerEnter={() => { show('services'); setHot('services') }} onPointerLeave={leave}>
              <button type="button" aria-expanded={menu === 'services'} aria-controls="nav-panel" onClick={() => setMenu((m) => (m === 'services' ? null : 'services'))} className={cn(link, 'flex items-center gap-1', menu === 'services' ? 'text-ink' : 'text-muted')}>
                {pill('services')}
                <span className="relative">Services</span>
                {chevron(menu === 'services')}
              </button>
            </li>
            {/* Work is a page, and a menu of what's on it */}
            <li onPointerEnter={() => { show('work'); setHot('work') }} onPointerLeave={leave} className="relative flex items-center">
              {pill('work')}
              <motion.a href={routeHref('/work')} aria-current={atWork ? 'page' : undefined} whileTap={{ scale: PRESS_SCALE }} transition={PRESS} className={cn(link, 'pr-1', menu === 'work' || atWork ? 'text-ink' : 'text-muted')}>Work</motion.a>
              <button type="button" aria-label="Case studies" aria-expanded={menu === 'work'} aria-controls="nav-panel" onClick={() => setMenu((m) => (m === 'work' ? null : 'work'))} className={cn('relative grid h-9 w-6 place-items-center rounded-full pr-1.5 transition-colors duration-150', menu === 'work' || atWork ? 'text-ink' : 'text-muted')}>{chevron(menu === 'work')}</button>
            </li>
            {LINKS.map((l) => (
              <li key={l.href} onPointerEnter={() => setHot(l.href)}>
                <motion.a href={l.href} aria-current={here(l.href) ? 'page' : undefined} whileTap={{ scale: PRESS_SCALE }} transition={PRESS} className={cn(link, here(l.href) ? 'text-ink' : 'text-muted')}>
                  {pill(l.href)}
                  <span className="relative">{l.label}</span>
                </motion.a>
              </li>
            ))}
          </ul>

          <div className="hidden md:block"><AButton kind="call-small" /></div>

          <button type="button" className="grid size-11 place-items-center rounded-full md:hidden" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            <span className="grid text-orange" aria-hidden="true">
              <motion.svg initial={false} animate={open ? iconOff : iconOn} transition={iconSwap} viewBox="0 0 20 20" width="20" height="20" className="[grid-area:1/1]"><path d="M3 6.5h14M3 13.5h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></motion.svg>
              <motion.svg initial={false} animate={open ? iconOn : iconOff} transition={iconSwap} viewBox="0 0 20 20" width="20" height="20" className="[grid-area:1/1]"><path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></motion.svg>
            </span>
          </button>
        </div>

        {/* one panel for both menus: it grows and slides from the one to the other */}
        <AnimatePresence>
          {menu && (
            <motion.div key="panel" id="nav-panel" onPointerEnter={stay} onPointerLeave={leave} {...dropdown} className="absolute left-1/2 top-[74px] hidden -translate-x-1/2 md:block" style={{ transformOrigin: '50% 0' }}>
              <span aria-hidden="true" className="absolute inset-x-0 -top-3 h-3" />
              <motion.div initial={false} animate={{ width: WIDE[menu], height: tall || 'auto' }} transition={UI} className="relative overflow-hidden rounded-[22px] border border-line bg-card shadow-[var(--shadow-lg)]">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.div key={menu} ref={fit} style={{ width: WIDE[menu] - 2 }} initial={{ opacity: 0, x: menu === 'work' ? 28 : -28 }} animate={{ opacity: 1, x: 0, transition: UI }} exit={{ opacity: 0, x: menu === 'work' ? -28 : 28, transition: { duration: 0.12 } }} className="p-2">
                    {menu === 'services' ? SERVICES.map((s, i) => (
                      <motion.a key={s.title} href={s.href} onClick={() => setMenu(null)} {...menuItem(i)} className="group flex items-center gap-4 rounded-[16px] p-3 transition-colors duration-150 ease-[var(--ease-ui)] hover:bg-fill">
                        <span className="grid size-12 shrink-0 place-items-center rounded-[14px] border border-line bg-card text-ink-2 transition-colors duration-150 group-hover:text-orange"><HugeiconsIcon icon={s.icon} size={22} strokeWidth={1.5} /></span>
                        <span className="flex-1"><span className="block text-[16px] font-medium text-ink">{s.title}</span><span className="block text-[14px] text-muted">{s.body}</span></span>
                        <HugeiconsIcon icon={ArrowRight01Icon} size={18} className="text-faint transition-[transform,color] duration-[230ms] ease-[var(--ease-release)] group-hover:translate-x-[3px] group-hover:text-orange" />
                      </motion.a>
                    )) : (
                      <>
                        <div className="grid grid-cols-3 gap-1">
                          {CASES.map((c, i) => (
                            <motion.a key={c.slug} href={routeHref(`/work/${c.slug}`)} data-sound="none" aria-current={path === `/work/${c.slug}` ? 'page' : undefined} onClick={() => setMenu(null)} {...menuItem(i)} className="group rounded-[16px] p-2 transition-colors duration-150 ease-[var(--ease-ui)] hover:bg-fill">
                              <span className="block overflow-hidden rounded-[10px] border border-line"><img src={coverOf(c.slug).thumb} alt="" width={540} height={360} decoding="async" className="block aspect-[3/2] w-full object-cover object-top transition-transform duration-[400ms] ease-[var(--ease-smooth-out)] group-hover:scale-[1.04]" /></span>
                              <span className="mt-2 flex items-baseline justify-between gap-2 px-1 pb-0.5"><span className="text-[15px] font-medium text-ink">{c.name}</span><span className="text-[12.5px] text-muted">{c.kind}</span></span>
                            </motion.a>
                          ))}
                        </div>
                        <a href={routeHref('/work')} onClick={() => setMenu(null)} className="group/b mt-1 flex h-11 items-center justify-between rounded-[14px] bg-fill px-4 text-[14.5px] font-medium text-ink transition-colors duration-150 hover:bg-fill-h">All case studies <Dart /></a>
                      </>
                    )}
                  </motion.div>
                </AnimatePresence>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {open && (
            <motion.div {...dropdown} style={{ transformOrigin: '100% 0' }} className="mt-2 rounded-[24px] border border-line bg-card p-3 shadow-[var(--shadow-lg)] md:hidden">
              {[{ label: 'Work', href: routeHref('/work') }, { label: 'Services', href: '#services' }, ...LINKS].map((l, i) => (
                <motion.a key={l.href} href={l.href} onClick={() => setOpen(false)} {...menuItem(i)} className="press block rounded-xl px-4 py-3 text-[17px] text-ink hover:bg-fill active:bg-fill-a">{l.label}</motion.a>
              ))}
              <div className="mt-2 flex items-center gap-2">
                <button type="button" aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'} onClick={(e) => switchTheme(!dark, setDark, { x: e.clientX, y: e.clientY })} className="press grid size-[46px] shrink-0 place-items-center rounded-full bg-fill-h text-ink"><HugeiconsIcon icon={dark ? Sun03Icon : Moon02Icon} size={19} strokeWidth={1.7} /></button>
                <a href={routeHref('/book')} onClick={(e) => { setOpen(false); toBook(e) }} className="ab ab--primary ab--sm flex-1">Book A Call</a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>
    </header>
  )
}
