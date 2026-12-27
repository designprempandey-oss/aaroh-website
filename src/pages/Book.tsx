import * as React from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Video01Icon, FileValidationIcon, Calendar03Icon, Shield01Icon, FigmaIcon } from '@hugeicons/core-free-icons'
import { Rail, Reveal, RevealItem, asset } from '@/components/primitives'
import { loadCal } from '@/sections/Closing'
import { Footer } from '@/sections/Footer'
import { finalCta, testimonials } from '@/content'
import { useTheme } from '@/lib/theme'

/* The booking page. Every Book a call button on the site lands here
   (the final CTA on the home page keeps its own calendar). Left: what
   happens and who you'll talk to. Right: the live calendar. */

const ICONS = [FileValidationIcon, Video01Icon, Calendar03Icon]

function Quotes() {
  const [i, setI] = React.useState(0)
  React.useEffect(() => { const t = setInterval(() => setI((n) => (n + 1) % testimonials.items.length), 6000); return () => clearInterval(t) }, [])
  const t = testimonials.items[i]
  return (
    <div className="relative min-h-[190px] overflow-hidden rounded-[20px] border border-line bg-card p-6">
      <AnimatePresence mode="wait">
        <motion.figure key={i} initial={{ opacity: 0, y: 10, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -10, filter: 'blur(6px)' }} transition={{ duration: 0.5 }}>
          <blockquote className="text-[15.5px] leading-[1.6] text-ink-2">“{t.text.split('. ').slice(0, 2).join('. ').replace(/\.?$/, '.')}”</blockquote>
          <figcaption className="mt-4 flex items-center gap-3">
            <img src={asset('images/' + t.avatar)} alt="" className="size-9 rounded-full object-cover" />
            <span><span className="block text-[14px] font-medium">{t.name}</span><span className="block text-[12.5px] text-muted">{t.role}</span></span>
          </figcaption>
        </motion.figure>
      </AnimatePresence>
      <div className="absolute bottom-5 right-6 flex gap-1.5">{testimonials.items.map((_, k) => <i key={k} className={k === i ? 'h-1.5 w-4 rounded-full bg-ink' : 'size-1.5 rounded-full bg-line-2'} />)}</div>
    </div>
  )
}

export function BookPage() {
  const { pageDark } = useTheme()
  const [plan] = React.useState(() => sessionStorage.getItem('aaroh:plan') || undefined)
  React.useEffect(() => { document.title = 'Book a call · Aaroh'; sessionStorage.removeItem('aaroh:plan') }, [])
  React.useEffect(() => {
    const theme = pageDark ? 'dark' : 'light'
    const el = document.getElementById('book-cal'); if (!el) return
    el.innerHTML = ''
    const Cal = loadCal()
    Cal.ns['15min']('inline', { elementOrSelector: '#book-cal', config: { layout: 'month_view', useSlotsViewOnSmallScreen: 'true', theme }, calLink: 'prempandey/15min' })
    Cal.ns['15min']('ui', { hideEventTypeDetails: false, layout: 'month_view', theme, cssVarsPerTheme: { light: { 'cal-brand': '#171717' }, dark: { 'cal-brand': '#fafafa' } } })
  }, [pageDark])

  return (
    <main id="main" tabIndex={-1} className="overflow-x-clip pt-[72px] outline-none">
      <Rail id="book" lazy={false} inner="px-5 pb-16 pt-14 md:px-12 md:pb-24 md:pt-20">
        <Reveal className="flex flex-col items-start" stagger={0.07}>
          <RevealItem><span className="inline-flex h-8 items-center gap-2 rounded-full border border-line bg-card px-3 text-[13px] text-ink-2"><span className="relative flex size-2"><span className="absolute inset-0 animate-ping rounded-full bg-green opacity-60" /><span className="relative size-2 rounded-full bg-green" /></span>Taking 2 new projects this month</span></RevealItem>
          <RevealItem as="h1" className="mt-6 max-w-[16ch] text-[clamp(40px,6vw,80px)] font-semibold leading-[0.98] tracking-[-0.055em]">
            Let’s see if we’re a <span className="hl">fit.</span>
          </RevealItem>
          <RevealItem as="p" className="mt-5 max-w-[52ch] text-[18px] leading-[1.6] text-muted">{finalCta.sub}</RevealItem>
        </Reveal>

        <div className="mt-12 grid items-start gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] lg:gap-10">
          <Reveal className="flex flex-col gap-3 lg:sticky lg:top-24" stagger={0.07}>
            {finalCta.steps.map((s, i) => (
              <RevealItem key={s.n} className="flex gap-4 rounded-[20px] border border-line bg-card p-5">
                <span className="grid size-10 shrink-0 place-items-center rounded-[10px] bg-paper-2 text-ink-2"><HugeiconsIcon icon={ICONS[i]} size={19} strokeWidth={1.7} /></span>
                <span><span className="block text-[16px] font-semibold tracking-[-0.02em]">{s.title}</span><span className="mt-0.5 block text-[14px] leading-[1.55] text-muted">{s.body}</span></span>
              </RevealItem>
            ))}
            <RevealItem><Quotes /></RevealItem>
            <RevealItem className="flex flex-wrap gap-2">
              {[[Shield01Icon, 'Week-one refund'], [FigmaIcon, 'Every file is yours'], [Video01Icon, '15 min · Google Meet · free']].map(([ic, l]) => (
                <span key={l as string} className="inline-flex h-8 items-center gap-1.5 rounded-full bg-paper-2 px-3 text-[13px] text-ink-2"><HugeiconsIcon icon={ic as typeof Shield01Icon} size={14} />{l as string}</span>
              ))}
            </RevealItem>
          </Reveal>

          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
            className="overflow-hidden rounded-[24px] border border-line bg-card shadow-[0_30px_60px_-30px_rgb(0_0_0/.3)]">
            <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-4 md:px-7">
              <div>
                <p className="text-[17px] font-semibold tracking-[-0.02em]">Pick a time</p>
                <p className="text-[13.5px] text-muted">15 minutes on Google Meet{plan ? ` · about ${plan}` : ''}</p>
              </div>
              <span className="text-[12.5px] text-muted">Times in your timezone</span>
            </div>
            <div id="book-cal" className="min-h-[640px] w-full overflow-auto" />
          </motion.div>
        </div>
      </Rail>
      <Footer />
    </main>
  )
}
