import * as React from 'react'
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from 'motion/react'
import { HugeiconsIcon } from '@hugeicons/react'
import { PaintBoardIcon, DashboardSquare01Icon, Globe02Icon, PresentationBarChart01Icon, AiMagicIcon, ArrowRight01Icon } from '@hugeicons/core-free-icons'
import { Logo, AButton, spring, toBook } from '@/components/primitives'
import { href as routeHref } from '@/lib/route'
import { sfx } from '@/lib/sfx'
import { cn } from '@/lib/utils'

const SERVICES = [
  { icon: DashboardSquare01Icon, title: 'Product UI/UX', body: 'Flows, dashboards and apps people finish', href: '#services' },
  { icon: PaintBoardIcon, title: 'Brand identity', body: 'A visual language only you can own', href: '#services' },
  { icon: Globe02Icon, title: 'Websites & landing pages', body: 'Copy, design and Framer build', href: '#services' },
  { icon: PresentationBarChart01Icon, title: 'Launch & sales assets', body: 'Decks, App Store, launch kits', href: '#services' },
  { icon: AiMagicIcon, title: 'AI-ready design systems', body: 'Tokens your AI tools can build from', href: '#services' },
]
const LINKS = [{ label: 'Work', href: '#work' }, { label: 'Swipe files', href: '/swipe-files' }, { label: 'Process', href: '#process' }, { label: 'Pricing', href: '#pricing' }]

export function Nav() {
  const [scrolled, setScrolled] = React.useState(false)
  const [open, setOpen] = React.useState(false)
  const [menu, setMenu] = React.useState(false)
  const { scrollY } = useScroll()
  useMotionValueEvent(scrollY, 'change', (v) => setScrolled(v > 24))
  const timer = React.useRef(0)
  const openMenu = () => { clearTimeout(timer.current); setMenu(true) }
  const closeMenu = () => { timer.current = window.setTimeout(() => setMenu(false), 120) }

  return (
    <header className="fixed inset-x-0 top-0 z-50 flex justify-center px-3">
      <motion.nav aria-label="Main" animate={{ y: scrolled ? 12 : 20, maxWidth: scrolled ? 760 : 1080 }} transition={{ type: 'spring', duration: 0.7, bounce: 0.1 }} className="relative w-full">
        <div className={cn('relative flex h-[64px] items-center justify-between rounded-[100px] border border-line bg-card/80 pl-6 pr-2.5 backdrop-blur-xl transition-shadow duration-500', scrolled ? 'shadow-[var(--shadow-lg)]' : 'shadow-[var(--shadow)]')}>
          <a href="#top" className="flex items-center text-ink" aria-label="Aaroh home">
            <Logo className="h-[26px] w-auto" />
          </a>

          <ul className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-0.5 md:flex">
            <li onPointerEnter={openMenu} onPointerLeave={closeMenu}>
              <button type="button" aria-expanded={menu} onClick={() => setMenu((m) => !m)} className="flex items-center gap-1 rounded-full px-3.5 py-2 text-[15px] text-muted transition-colors hover:text-ink">
                Services
                <motion.svg animate={{ rotate: menu ? 180 : 0 }} transition={spring} viewBox="0 0 12 12" width="11" height="11" aria-hidden="true"><path d="M3 4.5l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></motion.svg>
              </button>
            </li>
            {LINKS.map((l) => (
              <li key={l.href}><a href={l.href} className="whitespace-nowrap rounded-full px-3.5 py-2 text-[15px] text-muted transition-colors hover:text-ink">{l.label}</a></li>
            ))}
          </ul>

          <div className="hidden md:block"><AButton kind="call-small" /></div>

          <button type="button" className="grid size-11 place-items-center rounded-full md:hidden" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            <span className="relative block h-3 w-5">
              <motion.span className="absolute left-0 h-[2px] w-5 rounded bg-orange" animate={open ? { top: 5, rotate: 45 } : { top: 0, rotate: 0 }} transition={spring} />
              <motion.span className="absolute left-0 h-[2px] w-5 rounded bg-orange" animate={open ? { top: 5, rotate: -45 } : { top: 10, rotate: 0 }} transition={spring} />
            </span>
          </button>
        </div>

        {/* Services dropdown (AlignUI) */}
        <AnimatePresence>
          {menu && (
            <motion.div onPointerEnter={openMenu} onPointerLeave={closeMenu} initial={{ opacity: 0, y: -6, scale: 0.98, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -6, scale: 0.98, filter: 'blur(6px)' }} transition={{ type: 'spring', duration: 0.45, bounce: 0.1 }} className="absolute left-1/2 top-[74px] hidden w-[440px] -translate-x-1/2 rounded-[22px] border border-line bg-card p-2 shadow-[var(--shadow-lg)] md:block" style={{ transformOrigin: '50% 0' }}>
              {SERVICES.map((s, i) => (
                <motion.a key={s.title} href={s.href} onClick={() => setMenu(false)} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ ...spring, delay: 0.03 * i }} className="group flex items-center gap-4 rounded-[16px] p-3 transition-colors hover:bg-paper">
                  <span className="grid size-12 shrink-0 place-items-center rounded-[14px] border border-line bg-card text-ink-2 transition-colors group-hover:text-orange"><HugeiconsIcon icon={s.icon} size={22} strokeWidth={1.5} /></span>
                  <span className="flex-1"><span className="block text-[16px] font-medium text-ink">{s.title}</span><span className="block text-[14px] text-muted">{s.body}</span></span>
                  <HugeiconsIcon icon={ArrowRight01Icon} size={18} className="text-faint transition-transform group-hover:translate-x-0.5 group-hover:text-orange" />
                </motion.a>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {open && (
            <motion.div initial={{ opacity: 0, y: -8, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8, scale: 0.98 }} transition={spring} className="mt-2 rounded-[24px] border border-line bg-card p-3 shadow-[var(--shadow-lg)] md:hidden">
              {[{ label: 'Services', href: '#services' }, ...LINKS].map((l, i) => (
                <motion.a key={l.href} href={l.href} onClick={() => setOpen(false)} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ ...spring, delay: 0.03 * i }} className="block rounded-xl px-4 py-3 text-[17px] text-ink hover:bg-paper">{l.label}</motion.a>
              ))}
              <div className="mt-2 flex items-center gap-2">
                <a href={routeHref('/book')} onClick={(e) => { setOpen(false); toBook(e) }} className="ab ab--primary ab--sm flex-1">Book A Call</a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>
    </header>
  )
}
