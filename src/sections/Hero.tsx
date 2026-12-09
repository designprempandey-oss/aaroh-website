import * as React from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { hero, testimonials } from '@/content'
import { HugeiconsIcon } from '@hugeicons/react'
import { TextBoldIcon, TextItalicIcon, TextUnderlineIcon, TextStrikethroughIcon } from '@hugeicons/core-free-icons'
import { AButton, asset, ease } from '@/components/primitives'
import { LiquidReel } from '@/components/LiquidReel'
import { SWIPE } from '@/lib/swipe'
import { Ticker } from '@/components/Ticker'
import { cn } from '@/lib/utils'

/* ==========================================================================
   Headline: "Product and brand design for [phrase]". The phrase is typed
   into a live text field: the caret rides the end of the text, the old
   phrase is selected and replaced, and the toolbar under it really edits
   it (font, bold, italic, underline, strike, colour).
   ========================================================================== */
const PHRASES = ['SaaS and AI startups', 'founders who ship fast', 'seed to Series A teams', 'AI-native products', 'B2B and dev tools']
const FONTS = [
  { id: 'serif', label: 'Serif', css: 'var(--font-serif)', ls: '-0.04em', size: '1em' },
  { id: 'sans', label: 'Display', css: 'var(--font-sans)', ls: '-0.05em', size: '1em' },
  { id: 'hand', label: 'Hand', css: 'var(--font-hand)', ls: '0em', size: '1.1em' },
  { id: 'mono', label: 'Mono', css: '"Geist Mono Variable", ui-monospace, monospace', ls: '-0.07em', size: '0.84em' },
] as const
const COLORS = [
  { n: 'Orange', v: 'var(--orange)' }, { n: 'Blue', v: 'var(--blue)' }, { n: 'Green', v: 'var(--green)' },
  { n: 'Purple', v: 'var(--violet)' }, { n: 'Red', v: 'var(--red)' }, { n: 'Ink', v: 'var(--ink)' },
]
const TYPE_MS = 24, HOLD_MS = 2400, DEL_MS = 12
const silk = { type: 'spring' as const, duration: 0.45, bounce: 0.12 }

type Style = { font: (typeof FONTS)[number]['id']; color: string; b: boolean; i: boolean; u: boolean; s: boolean }
type Phase = 'type' | 'hold' | 'out'

function EditorTitle() {
  const [k, setK] = React.useState(0)
  const [n, setN] = React.useState(0)
  const [phase, setPhase] = React.useState<Phase>('type')
  const [busy, setBusy] = React.useState(false)
  const [st, setSt] = React.useState<Style>({ font: 'serif', color: COLORS[0].v, b: true, i: true, u: false, s: false })
  const phrase = PHRASES[k % PHRASES.length]

  React.useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setN(phrase.length); setPhase('hold'); return }
    let t = 0
    if (phase === 'type') {
      if (n < phrase.length) t = window.setTimeout(() => setN(n + 1), n === 0 ? 160 : TYPE_MS)
      else setPhase('hold')
    } else if (phase === 'hold' && !busy) t = window.setTimeout(() => setPhase('out'), HOLD_MS)
    else if (phase === 'out') {
      if (n > 0) t = window.setTimeout(() => setN(n - 1), DEL_MS)
      else { setK((v) => v + 1); setPhase('type') }
    }
    return () => clearTimeout(t)
  }, [n, phase, busy, phrase])

  const set = React.useCallback((p: Partial<Style>) => setSt((s) => ({ ...s, ...p })), [])
  React.useEffect(() => {
    if (!busy) return
    const on = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey)) return
      const key = e.key.toLowerCase()
      if (key === 'b' || key === 'i' || key === 'u') { e.preventDefault(); setSt((s) => ({ ...s, [key]: !s[key as 'b' | 'i' | 'u'] })) }
    }
    window.addEventListener('keydown', on); return () => window.removeEventListener('keydown', on)
  }, [busy])

  const font = FONTS.find((f) => f.id === st.font)!
  const shown = phrase.slice(0, n)
  const typing = phase === 'type' && n < phrase.length

  return (
    <div className="relative flex flex-col items-center" onPointerEnter={() => setBusy(true)} onPointerLeave={() => setBusy(false)}>
      <h1 className="text-[clamp(34px,9.2vw,44px)] font-semibold md:text-[clamp(28px,5.2vw,66px)] leading-[1.08] tracking-[-0.05em] text-balance" aria-label={`Product and brand design for ${phrase}`}>
        <motion.span aria-hidden="true" initial={{ opacity: 0, y: 20, filter: 'blur(10px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ duration: 0.9, ease, delay: 0.1 }} className="block">
          Product and brand design<span className="md:hidden"> for</span>
        </motion.span>
        <motion.span aria-hidden="true" initial={{ opacity: 0, y: 20, filter: 'blur(10px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ duration: 0.9, ease, delay: 0.2 }} className="mt-1 inline-flex min-h-[1.2em] items-baseline justify-center gap-[0.25em] whitespace-nowrap">
          <span className="max-md:hidden">for</span>
          <span className="relative inline-flex items-baseline">
            <span className="relative inline-block" style={{
              fontFamily: font.id === 'serif' && !st.i ? '"Newsreader Variable", Georgia, serif' : font.css, fontSize: font.size, letterSpacing: font.ls, color: st.color,
              fontStyle: st.i ? 'italic' : 'normal', fontWeight: st.b ? 600 : 400,
              fontSynthesis: 'weight style', transition: 'color .45s ease, font-weight .35s ease',
            }}>
              <AnimatePresence initial={false} mode="popLayout">
                {[...shown].map((ch, i) => (
                  <motion.span key={`${k}-${i}`} className="inline-block whitespace-pre" initial={{ opacity: 0, filter: 'blur(6px)', y: '0.06em' }} animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }} exit={{ opacity: 0, filter: 'blur(6px)', transition: { duration: 0.1 } }} transition={{ duration: 0.18, ease: 'easeOut' }}>{ch}</motion.span>
                ))}
              </AnimatePresence>
              {/* underline + strike are drawn, so they grow in and work on every font */}
              <motion.i aria-hidden="true" className="absolute inset-x-0 bottom-[0.02em] block h-[0.065em] rounded-full bg-current" style={{ transformOrigin: '0 50%' }} initial={false} animate={{ scaleX: st.u && n ? 1 : 0 }} transition={silk} />
              <motion.i aria-hidden="true" className="absolute inset-x-0 top-[54%] block h-[0.06em] rounded-full bg-current" style={{ transformOrigin: '0 50%' }} initial={false} animate={{ scaleX: st.s && n ? 1 : 0 }} transition={silk} />
            </span>
            <span aria-hidden="true" className="ml-[0.06em] inline-block h-[0.95em] w-[4px] translate-y-[0.14em] self-baseline rounded-full bg-orange md:w-[6px]" style={{ animation: typing || phase === 'out' ? 'none' : 'caret 1.05s steps(1) infinite' }} />
          </span>
        </motion.span>
      </h1>
      <Toolbar st={st} set={set} />
    </div>
  )
}

/** A toolbar button with a sliding pill and a tooltip that names the
 *  shortcut. */
function TBtn({ on, label, keys, onClick, children }: { on?: boolean; label: string; keys?: string; onClick: () => void; children: React.ReactNode }) {
  const [tip, setTip] = React.useState(false)
  return (
    <motion.button type="button" aria-label={label} aria-pressed={on} onClick={onClick} whileTap={{ scale: 0.9 }} transition={silk}
      onPointerEnter={() => setTip(true)} onPointerLeave={() => setTip(false)} onFocus={() => setTip(true)} onBlur={() => setTip(false)}
      className={cn('relative grid size-9 place-items-center rounded-[10px] transition-colors duration-200', on ? 'text-ink' : 'text-muted hover:bg-paper-2 hover:text-ink')}>
      <AnimatePresence initial={false}>
        {on && <motion.span key="on" initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.7 }} transition={silk} className="absolute inset-0 rounded-[10px] bg-paper-2 shadow-[inset_0_0_0_1px_var(--line)]" />}
      </AnimatePresence>
      <span className="relative">{children}</span>
      <AnimatePresence>
        {tip && (
          <motion.span role="tooltip" initial={{ opacity: 0, y: 4, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 2 }} transition={{ duration: 0.16 }}
            className="pointer-events-none absolute -top-10 left-1/2 z-40 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-[8px] bg-ink px-2 py-1 text-[12px] font-medium text-paper shadow-[var(--shadow-lg)]">
            {label}{keys && <kbd className="rounded-[4px] bg-paper/15 px-1 font-sans text-[11px] text-paper/80">{keys}</kbd>}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  )
}
const Sep = ({ className }: { className?: string }) => <span aria-hidden="true" className={cn('mx-1.5 h-6 w-px bg-line', className)} />

function Toolbar({ st, set }: { st: Style; set: (p: Partial<Style>) => void }) {
  const [open, setOpen] = React.useState(false)
  const font = FONTS.find((f) => f.id === st.font)!
  const mod = typeof navigator !== 'undefined' && /Mac|iP/.test(navigator.platform) ? '⌘' : 'Ctrl '
  return (
    <motion.div initial={{ opacity: 0, y: 14, scale: 0.96, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }} transition={{ ...silk, delay: 0.7 }}
      onPointerLeave={() => setOpen(false)}
      role="toolbar" aria-label="Edit the highlighted words" className="relative z-20 mt-3 hidden items-center md:flex rounded-[16px] border border-line bg-card/90 p-1.5 text-ink shadow-[0_1px_0_rgb(255_255_255/.06)_inset,var(--shadow-lg)] backdrop-blur-xl">
      <div className="relative hidden sm:block">
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-haspopup="listbox" className={cn('flex h-9 items-center gap-2 rounded-[10px] pl-2.5 pr-2 text-[13.5px] font-medium transition-colors', open ? 'bg-paper-2 text-ink' : 'text-ink-2 hover:bg-paper-2 hover:text-ink')}>
          <span className="grid size-6 place-items-center rounded-[6px] border border-line bg-paper text-[13px] leading-none" style={{ fontFamily: font.css }}>Aa</span>
          <span className="w-[52px] text-left">{font.label}</span>
          <motion.svg animate={{ rotate: open ? 180 : 0 }} transition={silk} viewBox="0 0 12 12" width="10" height="10" aria-hidden="true" className="text-muted"><path d="M3 4.5l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></motion.svg>
        </button>
        <AnimatePresence>
          {open && (
            <motion.ul role="listbox" initial={{ opacity: 0, y: -6, scale: 0.96, filter: 'blur(4px)' }} animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -4, scale: 0.97, filter: 'blur(4px)' }} transition={silk} style={{ transformOrigin: '20% 0' }}
              className="absolute left-0 top-[46px] z-30 w-[184px] rounded-[14px] border border-line bg-card p-1.5 text-left shadow-[var(--shadow-lg)]">
              {FONTS.map((f, i) => (
                <motion.li key={f.id} initial={{ opacity: 0, x: -4 }} animate={{ opacity: 1, x: 0 }} transition={{ ...silk, delay: i * 0.03 }}>
                  <button type="button" role="option" aria-selected={f.id === st.font} onClick={() => { set({ font: f.id }); setOpen(false) }} className="flex w-full items-center gap-3 rounded-[9px] px-2.5 py-2 text-left transition-colors hover:bg-paper-2">
                    <span className="w-7 text-[18px] leading-none" style={{ fontFamily: f.css }}>Aa</span>
                    <span className="flex-1 text-[13.5px] text-ink-2">{f.label}</span>
                    {f.id === st.font && <motion.svg layoutId="font-tick" viewBox="0 0 16 16" width="14" height="14" className="text-orange"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></motion.svg>}
                  </button>
                </motion.li>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>
      </div>
      <Sep className="hidden sm:block" />
      <div className="hidden items-center gap-1 sm:flex">
        <TBtn label="Bold" keys={`${mod}B`} on={st.b} onClick={() => set({ b: !st.b })}><HugeiconsIcon icon={TextBoldIcon} size={17} strokeWidth={2} /></TBtn>
        <TBtn label="Italic" keys={`${mod}I`} on={st.i} onClick={() => set({ i: !st.i })}><HugeiconsIcon icon={TextItalicIcon} size={17} strokeWidth={2} /></TBtn>
        <TBtn label="Underline" keys={`${mod}U`} on={st.u} onClick={() => set({ u: !st.u })}><HugeiconsIcon icon={TextUnderlineIcon} size={17} strokeWidth={2} /></TBtn>
        <TBtn label="Strikethrough" on={st.s} onClick={() => set({ s: !st.s })}><HugeiconsIcon icon={TextStrikethroughIcon} size={17} strokeWidth={2} /></TBtn>
      </div>
      <Sep className="hidden sm:block" />
      <div className="flex items-center gap-1 px-1" role="radiogroup" aria-label="Text colour">
        {COLORS.map((c) => {
          const on = st.color === c.v
          return (
            <button key={c.n} type="button" role="radio" aria-checked={on} aria-label={c.n} onClick={() => set({ color: c.v })} className="group/c relative grid size-8 place-items-center rounded-full" data-nosfx>
              {on && <motion.span layoutId="swatch-ring" transition={silk} className="absolute inset-[3px] rounded-full" style={{ boxShadow: `0 0 0 1.5px ${c.v}` }} />}
              <motion.span animate={{ scale: on ? 0.78 : 0.62 }} whileHover={{ scale: on ? 0.82 : 0.74 }} transition={silk} className="block size-[22px] rounded-full" style={{ background: c.v, boxShadow: 'inset 0 0 0 1px rgb(127 127 127 / .22), inset 0 1px 0 rgb(255 255 255 / .25)' }} />
            </button>
          )
        })}
      </div>
    </motion.div>
  )
}

/* ==========================================================================
   Trusted-by tag: beam border, avatars fan out, stars fill in, the
   audience word rotates.
   ========================================================================== */
const AUD = ['SaaS', 'AI', 'Fintech', 'Health', 'Dev tools', 'Seed-stage startups']
/** The audience word changes letter by letter, and its slot (so the whole
 *  pill) eases to the new word's width: short for "AI", long for a phrase. */
function SwapWord({ words, every = 2600 }: { words: string[]; every?: number }) {
  const [k, setK] = React.useState(0)
  const [w, setW] = React.useState<number[]>([])
  const meas = React.useRef<HTMLSpanElement>(null)
  React.useLayoutEffect(() => {
    const m = meas.current!; const fit = () => setW([...m.children].map((c) => (c as HTMLElement).offsetWidth))
    fit(); document.fonts?.ready.then(fit)
  }, [words])
  React.useEffect(() => { const t = setInterval(() => setK((v) => v + 1), every); return () => clearInterval(t) }, [every])
  const word = words[k % words.length]
  return (
    <motion.span className="relative inline-flex h-5 items-center overflow-hidden font-medium text-ink" initial={false} animate={{ width: w[k % words.length] ?? 'auto' }} transition={{ type: 'spring', duration: 0.6, bounce: 0.08 }}>
      <span ref={meas} aria-hidden="true" className="invisible absolute left-0 top-0 flex flex-col whitespace-nowrap">{words.map((x) => <span key={x} className="w-max">{x}</span>)}</span>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={k} className="absolute inset-y-0 left-0 flex items-center whitespace-pre" aria-label={word}>
          {[...word].map((ch, i) => (
            <motion.span key={i} aria-hidden="true" className="inline-block"
              initial={{ y: '0.7em', opacity: 0, filter: 'blur(3px)' }} animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }} exit={{ y: '-0.7em', opacity: 0, filter: 'blur(3px)', transition: { duration: 0.22, delay: i * 0.012 } }}
              transition={{ type: 'spring', duration: 0.5, bounce: 0.15, delay: 0.1 + i * 0.022 }}>{ch}</motion.span>
          ))}
        </motion.span>
      </AnimatePresence>
    </motion.span>
  )
}
function Trusted() {
  const [on, setOn] = React.useState(false)
  const soft = { type: 'spring' as const, duration: 0.7, bounce: 0.1 }
  return (
    <motion.a href="#testimonials" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease }} onPointerEnter={() => setOn(true)} onPointerLeave={() => setOn(false)} className="beam mb-6 max-w-full md:mb-7">
      <span className={cn('relative z-[1] inline-flex h-9 items-center gap-2 whitespace-nowrap rounded-full border border-line bg-card pl-1.5 pr-3.5 text-[13px] text-muted transition-colors duration-500 md:gap-2.5 md:text-[13.5px]', on && 'text-ink-2')}>
        <span className="flex shrink-0">
          {testimonials.items.map((t, i) => (
            <motion.img key={t.name} src={asset('images/' + t.avatar)} alt="" animate={{ marginLeft: i ? (on ? -3 : -8) : 0 }} transition={soft} className="size-6 rounded-full border-2 border-card object-cover" />
          ))}
        </span>
        <span className="hidden items-center gap-[2px] sm:flex" aria-label="Rated 5 out of 5">
          {[0, 1, 2, 3, 4].map((s) => (
            <motion.svg key={s} viewBox="0 0 12 12" width="11" height="11" animate={{ opacity: on ? [1, 0.35, 1] : 1 }} transition={{ duration: 0.6, delay: on ? s * 0.07 : 0, ease: 'easeInOut' }}><path d="M6 .8l1.5 3.2 3.5.4-2.6 2.4.7 3.5L6 8.6 2.9 10.3l.7-3.5L1 4.4l3.5-.4z" fill="var(--amber)" /></motion.svg>
          ))}
        </span>
        <span className="hidden h-3.5 w-px bg-line sm:block" />
        <span>Trusted by founders in</span>
        <SwapWord words={AUD} />
      </span>
    </motion.a>
  )
}

/* Work reel: see LiquidReel (WebGL, two rows, liquid glass at the sides). */
/* the uploaded work, each at its own shape: every card the same height, as wide as its picture */
const PICK = ['Almanac Hero Section', 'SpaceSheep Branding', 'Oryne Hero Design', 'Anuvra posts', 'Morrow Dashboard Animation', 'Branding', 'Climate App Animation', 'Suno AI Landing', 'SpaceSheep Mockup', 'Harvest Dashboard', 'Almanac Bentos', 'Logo B&W', 'Den Landing Page Animation', 'Text Editor Animation', 'Oryne Dashboard Animated', 'PCOS Pal · Landing page motion', 'Oryne Branding', 'Progress Bar UI', 'Apptics Works', 'State Mindfulness App Design', 'Didit Jitter Animation', 'Almanac Pricing']
const SHOTS = PICK.map((t) => SWIPE.find((x) => x.title === t)).filter((x): x is NonNullable<typeof x> => !!x).map((x) => ({ src: (x.poster ?? x.src).replace(/\.jpg$/, '.t.jpg'), r: x.w / x.h, video: x.video ? x.src.replace(/\.mp4$/, '.r.mp4') : undefined }))

/* ==========================================================================
   Logos ticker. The logos are the ones from Figma (Aaroh New, 1477:253):
   each mark is its exported SVG, set beside its name at the design's size
   and scaled up. They're light grey in dark mode and inverted to dark grey
   in light mode; hover lights one up and says what we did.
   ========================================================================== */
const C = (f: string) => asset('svg/clients/' + f)
const T = 'font-semibold text-[#bdbdbd] whitespace-nowrap leading-none'
const APPTICS = `url(${asset('svg/logo-apptics.svg')})`
const LOGOS: { n: string; did?: string; el: React.ReactNode }[] = [
  { n: 'Apptics', did: 'Website · Brand', el: <span className="block h-[20px] w-[78px] bg-[#bdbdbd]" style={{ WebkitMaskImage: APPTICS, maskImage: APPTICS, WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat', WebkitMaskPosition: 'center', maskPosition: 'center', WebkitMaskSize: 'contain', maskSize: 'contain' }} /> },
  { n: 'PCOS Pal', did: 'Product · Brand · Website', el: <span className="flex items-center gap-[4.1px]"><img src={C('pcospal-mark.svg')} alt="" width={20.428} height={20.428} /><span className={cn(T, 'text-[14.86px] font-medium tracking-[-0.15px]')}>PCOS Pal</span></span> },
  { n: 'Fackt', el: <span className="flex items-center gap-[4px]"><img src={C('fackt-mark.svg')} alt="" width={18.861} height={18.861} /><span className={cn(T, 'text-[17.7px] tracking-[-0.71px]')}>Fackt</span></span> },
  { n: 'Growthy', el: <span className="flex items-center gap-[4.8px]"><img src={C('growthy-mark.svg')} alt="" width={18.422} height={18.402} /><span className={cn(T, 'text-[16.56px] tracking-[-0.33px]')}>Growthy</span></span> },
  { n: 'Devlop AI', did: 'Website', el: <span className="flex items-center gap-[3.6px]"><span className="relative size-[20px] rounded-[4px] bg-[#bdbdbd]"><img src={C('devlop-mark.svg')} alt="" width={10.834} height={10.044} className="absolute left-[5.5px] top-[5px]" /></span><span className={cn(T, 'text-[13.06px] tracking-[-0.65px]')}>Devlop<span className="font-extralight">AI</span></span></span> },
  { n: 'PlayerZone', el: <span className="flex items-center gap-[3.9px]"><img src={C('playerzone-mark.svg')} alt="" width={17.472} height={22.491} /><span className={cn(T, 'text-[14.19px] tracking-[-0.43px]')}>PlayerZone</span></span> },
  { n: 'Marketing Plus', did: 'Website', el: <img src={C('marketingplus.svg')} alt="" width={87.393} height={19.998} /> },
  { n: 'Link for coders', did: 'Brand', el: <span className="flex items-center gap-[4.2px]"><span className="relative size-[28.4px] rounded-[7.7px] bg-[#bdbdbd]"><img src={C('linkforcoders-mark.svg')} alt="" width={17.299} height={17.284} className="absolute left-[5.5px] top-[5.6px]" /></span><span className="relative block h-[25px] w-[41px] font-medium leading-[1.16] text-[#bdbdbd]"><span className="absolute left-[1px] top-0 text-[12.78px] tracking-[-0.89px]">link</span><span className="absolute left-[23px] top-[3.8px] text-[9.2px] tracking-[-0.64px]">for</span><span className="absolute left-0 top-[9.8px] text-[12.78px] tracking-[-0.89px]">coders</span></span></span> },
]
function LogoItem({ l }: { l: (typeof LOGOS)[number] }) {
  const [on, setOn] = React.useState(false)
  return (
    <div onPointerEnter={() => setOn(true)} onPointerLeave={() => setOn(false)} className="relative flex h-[92px] w-[180px] shrink-0 flex-col items-center justify-center md:w-[220px]" role="img" aria-label={l.did ? `${l.n}: ${l.did}` : l.n}>
      <motion.span animate={{ y: on && l.did ? -9 : 0, scale: on ? 1.08 : 1, opacity: on ? 1 : 0.7 }} transition={silk} className="flex items-center justify-center invert dark:invert-0 [zoom:1.25] md:[zoom:1.4]" style={{ fontFamily: 'var(--font-sans)', filter: on ? 'brightness(1.25)' : undefined }}>{l.el}</motion.span>
      {l.did && <motion.span initial={false} animate={{ opacity: on ? 1 : 0, y: on ? 0 : 6 }} transition={silk} className="absolute bottom-2.5 whitespace-nowrap text-[12px] text-muted">{l.did}</motion.span>}
    </div>
  )
}
const FADE = 'linear-gradient(to right, transparent, #000 12%, #000 88%, transparent)'
function Logos() {
  return (
    <div className="relative mt-4 overflow-hidden">
      <p className="pt-4 text-center text-[13px] text-muted">{'Founders and teams we’ve designed for'}</p>
      <div style={{ maskImage: FADE, WebkitMaskImage: FADE }}><Ticker velocity={30} hoverFactor={0.2} draggable gap={0}>{LOGOS.map((l) => <LogoItem key={l.n} l={l} />)}</Ticker></div>
    </div>
  )
}

/* ========================================================================== */
export function Hero() {
  return (
    <section id="top" className="relative px-4 pt-[96px] md:px-10 md:pt-[112px]">
      <div className="rails wrap relative mx-auto">
        <span className="dot -left-[5px] top-0" /><span className="dot -right-[5px] top-0" />
        <div className="relative mx-auto flex max-w-[860px] flex-col items-center px-3 pb-7 pt-8 text-center md:px-5 md:pb-12 md:pt-14">
          <Trusted />
          <EditorTitle />
          <motion.p initial={{ y: 10 }} animate={{ y: 0 }} transition={{ duration: 0.8, ease, delay: 0.2 }} className="mt-4 max-w-[54ch] text-[15.5px] md:mt-6 md:text-[clamp(16px,1.35vw,18px)] leading-[1.6] text-muted text-pretty">
            {hero.sub}
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease, delay: 0.6 }} className="mt-6 flex items-center gap-2.5 md:mt-8 md:gap-4">
            <span className="md:hidden"><AButton kind="call-small" /></span><span className="md:hidden"><AButton kind="work-small" /></span>
            <span className="hidden md:block"><AButton kind="call-big" /></span><span className="hidden md:block"><AButton kind="work-big" /></span>
          </motion.div>
          {/* PromiseTag is hidden for now */}
        </div>
        <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.3, ease, delay: 0.5 }} className="pb-3 md:pb-4">
          <LiquidReel shots={SHOTS} className="relative -my-[60px] h-[400px] w-full select-none md:-my-[50px] md:h-[640px]" />
          <Logos />
        </motion.div>
        <span className="dot -bottom-[5px] -left-[5px]" /><span className="dot -bottom-[5px] -right-[5px]" />
      </div>
    </section>
  )
}
