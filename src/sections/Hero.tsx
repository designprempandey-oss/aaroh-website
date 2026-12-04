import * as React from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { hero, testimonials } from '@/content'
import { HugeiconsIcon } from '@hugeicons/react'
import { TextBoldIcon, TextItalicIcon, TextUnderlineIcon, TextStrikethroughIcon } from '@hugeicons/core-free-icons'
import { AButton, asset, spring, ease } from '@/components/primitives'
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
  { id: 'serif', label: 'Serif', css: '"Newsreader Variable", Georgia, serif', ls: '-0.035em', size: '1.04em' },
  { id: 'sans', label: 'Display', css: 'var(--font-sans)', ls: '-0.05em', size: '1em' },
  { id: 'hand', label: 'Hand', css: 'var(--font-hand)', ls: '0em', size: '1.1em' },
  { id: 'mono', label: 'Mono', css: '"Geist Mono Variable", ui-monospace, monospace', ls: '-0.07em', size: '0.84em' },
] as const
const COLORS = [
  { n: 'Orange', v: 'var(--orange)' }, { n: 'Blue', v: 'var(--blue)' }, { n: 'Green', v: 'var(--green)' },
  { n: 'Purple', v: 'var(--violet)' }, { n: 'Red', v: 'var(--red)' }, { n: 'Ink', v: 'var(--ink)' },
]
const TYPE_MS = 42, HOLD_MS = 2600, SELECT_MS = 520
const silk = { type: 'spring' as const, duration: 0.45, bounce: 0.12 }

type Style = { font: (typeof FONTS)[number]['id']; color: string; b: boolean; i: boolean; u: boolean; s: boolean }
type Phase = 'type' | 'hold' | 'select'

function EditorTitle() {
  const [k, setK] = React.useState(0)
  const [n, setN] = React.useState(0)
  const [phase, setPhase] = React.useState<Phase>('type')
  const [busy, setBusy] = React.useState(false)
  const [st, setSt] = React.useState<Style>({ font: 'serif', color: COLORS[0].v, b: true, i: true, u: false, s: false })
  const [touched, setTouched] = React.useState(false)
  const phrase = PHRASES[k % PHRASES.length]

  React.useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setN(phrase.length); setPhase('hold'); return }
    let t = 0
    if (phase === 'type') {
      if (n < phrase.length) t = window.setTimeout(() => setN(n + 1), n === 0 ? 420 : TYPE_MS + (phrase[n - 1] === ' ' ? 40 : 0))
      else setPhase('hold')
    } else if (phase === 'hold' && !busy) t = window.setTimeout(() => setPhase('select'), HOLD_MS)
    else if (phase === 'select') t = window.setTimeout(() => { setN(0); setK((v) => v + 1); setPhase('type') }, SELECT_MS)
    return () => clearTimeout(t)
  }, [n, phase, busy, phrase])

  /* Until the visitor edits it, the toolbar plays along: each new phrase
     picks the next colour and changes one style. */
  React.useEffect(() => {
    if (touched || k === 0) return
    setSt((s) => ({ ...s, color: COLORS[k % (COLORS.length - 1)].v, u: k % 3 === 1, b: k % 4 !== 3 }))
  }, [k, touched])

  const set = React.useCallback((p: Partial<Style>) => { setTouched(true); setSt((s) => ({ ...s, ...p })) }, [])
  React.useEffect(() => {
    if (!busy) return
    const on = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey)) return
      const key = e.key.toLowerCase()
      if (key === 'b' || key === 'i' || key === 'u') { e.preventDefault(); setTouched(true); setSt((s) => ({ ...s, [key]: !s[key as 'b' | 'i' | 'u'] })) }
    }
    window.addEventListener('keydown', on); return () => window.removeEventListener('keydown', on)
  }, [busy])

  const font = FONTS.find((f) => f.id === st.font)!
  const shown = phrase.slice(0, n)
  const typing = phase === 'type' && n < phrase.length

  return (
    <div className="relative flex flex-col items-center" onPointerEnter={() => setBusy(true)} onPointerLeave={() => setBusy(false)}>
      <h1 className="text-[clamp(28px,5.2vw,66px)] font-semibold leading-[1.08] tracking-[-0.05em] text-balance" aria-label={`Product and brand design for ${phrase}`}>
        <motion.span aria-hidden="true" initial={{ opacity: 0, y: 20, filter: 'blur(10px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ duration: 0.9, ease, delay: 0.1 }} className="block">
          Product and brand design
        </motion.span>
        <motion.span aria-hidden="true" initial={{ opacity: 0, y: 20, filter: 'blur(10px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ duration: 0.9, ease, delay: 0.2 }} className="mt-1 inline-flex min-h-[1.2em] items-center justify-center gap-[0.25em] whitespace-nowrap">
          for
          <span className="relative inline-flex items-center">
            <span className="relative inline-block" style={{
              fontFamily: font.css, fontSize: font.size, letterSpacing: font.ls, color: st.color,
              fontStyle: st.i ? 'italic' : 'normal', fontWeight: st.b ? 700 : 380,
              fontSynthesis: 'weight style', transition: 'color .45s ease, font-weight .35s ease',
            }}>
              {[...shown].map((ch, i) => (
                <motion.span key={`${k}-${i}`} className="inline-block whitespace-pre" initial={{ opacity: 0, filter: 'blur(8px)', y: '0.08em' }} animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }} transition={{ duration: 0.26, ease: 'easeOut' }}>{ch}</motion.span>
              ))}
              {/* the selection before a phrase is replaced */}
              <motion.span aria-hidden="true" className="pointer-events-none absolute inset-y-[0.06em] -inset-x-[0.04em] -z-10 rounded-[0.08em]" style={{ background: 'color-mix(in oklab, var(--blue) 26%, transparent)', transformOrigin: '100% 50%' }} initial={false} animate={{ scaleX: phase === 'select' ? 1 : 0, opacity: phase === 'select' ? 1 : 0 }} transition={{ duration: phase === 'select' ? 0.32 : 0.12, ease: [0.22, 1, 0.36, 1] }} />
              {/* underline + strike are drawn, so they grow in and work on every font */}
              <motion.i aria-hidden="true" className="absolute inset-x-0 bottom-[0.02em] block h-[0.065em] rounded-full bg-current" style={{ transformOrigin: '0 50%' }} initial={false} animate={{ scaleX: st.u && n ? 1 : 0 }} transition={silk} />
              <motion.i aria-hidden="true" className="absolute inset-x-0 top-[54%] block h-[0.06em] rounded-full bg-current" style={{ transformOrigin: '0 50%' }} initial={false} animate={{ scaleX: st.s && n ? 1 : 0 }} transition={silk} />
            </span>
            <span aria-hidden="true" className="ml-[0.05em] inline-block h-[0.9em] w-[3px] rounded-full bg-orange md:w-[4px]" style={{ animation: typing ? 'none' : 'caret 1.05s steps(1) infinite' }} />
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
      role="toolbar" aria-label="Edit the highlighted words" className="relative z-20 mt-6 flex items-center rounded-[16px] border border-line bg-card/90 p-1.5 text-ink shadow-[0_1px_0_rgb(255_255_255/.06)_inset,var(--shadow-lg)] backdrop-blur-xl">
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
const AUD = ['SaaS', 'AI', 'Fintech', 'Health', 'Dev tools']
function Trusted() {
  const [k, setK] = React.useState(0)
  const [on, setOn] = React.useState(false)
  React.useEffect(() => { const t = setInterval(() => setK((v) => v + 1), 2400); return () => clearInterval(t) }, [])
  const soft = { type: 'spring' as const, duration: 0.7, bounce: 0.1 }
  return (
    <motion.a href="#testimonials" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease }} onPointerEnter={() => setOn(true)} onPointerLeave={() => setOn(false)} className="beam mb-7">
      <span className={cn('relative z-[1] inline-flex h-9 items-center gap-2.5 rounded-full border border-line bg-card pl-1.5 pr-3.5 text-[13.5px] text-muted transition-colors duration-500', on && 'text-ink-2')}>
        <span className="flex">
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
        <span className="relative inline-flex h-5 w-[64px] overflow-hidden font-medium text-ink">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span key={k} initial={{ opacity: 0, filter: 'blur(6px)' }} animate={{ opacity: 1, filter: 'blur(0px)' }} exit={{ opacity: 0, filter: 'blur(6px)' }} transition={{ duration: 0.5 }} className="absolute inset-y-0 left-0 flex items-center whitespace-nowrap">{AUD[k % AUD.length]}</motion.span>
          </AnimatePresence>
        </span>
      </span>
    </motion.a>
  )
}

/* ==========================================================================
   Work reel inside a curved glass window (Align canvas): two rows moving
   in opposite directions; cards bend like the inside of a cylinder and
   slide under thick refracting glass edges. Drag either row.
   ========================================================================== */
const SHOTS = ['LatPMInXm1SQpikAibUn7HcVaY', 'YtJgRW4zELPcdh96WLaPYJYN0', 'fPmsbDRN5B6UfxbfLky13dN2nk', 'y0NhOb6hoyo9AQunP7hxBisQiXM', 'MjE4biVBPmlmRBSGrHvK6GYaHk', '7y5kg0jeN0IH5PUKnckwD4dVI', 'FJ191q3fzmT72WT9oYiwkAeUs', '4n1JChQsCLtfTUHwFugKDQTQML0', 'XHGkAD4lhgctNRUytJGSLNn0Qt4', 'OzbEcpReafl4uz6i1HipnGK3UVo', 'I4Csuhk7jL5sf6k4APjUVDG3R0', 'KLw8Kq6TZ2RxP4V1QxNF6vyrXU', 'xXV9NaXNZcYvpkmFxBTmiCgfYik', '9hLsfSwVPy8OZGHGmyyD7D1q8', 'gPQLViJFxXvnCm4OW01SR2ynkA', 'kYNk6TsL5rXUtoL8ciBLiXjFrTg']

function Row({ shots, dir, frame }: { shots: string[]; dir: 1 | -1; frame: React.RefObject<HTMLDivElement | null> }) {
  const root = React.useRef<HTMLDivElement>(null), track = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    const r = root.current!, t = track.current!, f = frame.current!
    const kids = [...t.children] as HTMLElement[]
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let off = 0, last = performance.now(), raf = 0, hovered = false, drag = false, mom: number | null = null, visible = true, loop = 0
    const measure = () => { loop = kids[shots.length].offsetLeft - kids[0].offsetLeft }
    measure()
    const ro = new ResizeObserver(measure); ro.observe(r)
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting)); io.observe(r)
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now
      if (visible && !drag && !reduce) {
        const base = -38 * dir * (hovered ? 0.3 : 1)
        if (mom !== null) { off += mom * dt; mom *= Math.exp(-dt / 0.4); if (Math.abs(mom) < Math.abs(base)) mom = null } else off += base * dt
      }
      if (loop) off = ((off % loop) + loop) % loop - loop
      t.style.transform = `translate3d(${off}px,0,0)`
      const W = f.clientWidth, cx = W / 2
      for (const k of kids) {
        const x = k.offsetLeft + off + k.offsetWidth / 2
        const n = Math.max(-1.3, Math.min(1.3, (x - cx) / (W / 2)))
        const a = Math.abs(n)
        k.style.transform = `perspective(1000px) rotateY(${(-n * 36).toFixed(2)}deg) translateZ(${(a * a * 70).toFixed(1)}px) scale(${(1 + a * 0.07).toFixed(3)})`
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    let sx = 0, so = 0, lx = 0, lt = 0, v = 0
    const move = (e: PointerEvent) => { const n = performance.now(); off = so + (e.clientX - sx); v = ((e.clientX - lx) / Math.max(1, n - lt)) * 1000; lx = e.clientX; lt = n }
    const up = () => { drag = false; mom = v; r.style.cursor = ''; window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up) }
    const down = (e: PointerEvent) => { drag = true; mom = null; sx = lx = e.clientX; so = off; lt = performance.now(); r.style.cursor = 'grabbing'; window.addEventListener('pointermove', move); window.addEventListener('pointerup', up) }
    const en = () => (hovered = true), le = () => (hovered = false)
    r.addEventListener('pointerdown', down); r.addEventListener('pointerenter', en); r.addEventListener('pointerleave', le)
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); r.removeEventListener('pointerdown', down); r.removeEventListener('pointerenter', en); r.removeEventListener('pointerleave', le) }
  }, [dir, frame, shots.length])
  const items = [...shots, ...shots]
  return (
    <div ref={root} className="relative h-[150px] cursor-grab touch-pan-y select-none md:h-[230px]" style={{ transformStyle: 'preserve-3d' }}>
      <div ref={track} className="absolute inset-y-0 left-0 flex items-center gap-3 will-change-transform md:gap-4" style={{ transformStyle: 'preserve-3d' }}>
        {items.map((id, i) => (
          <div key={i} className="shrink-0 overflow-hidden rounded-[12px] will-change-transform md:rounded-[16px]">
            <img src={asset(`images/${id}.png`)} alt="" draggable={false} loading="lazy" className="h-[136px] w-[218px] object-cover md:h-[212px] md:w-[340px]" />
          </div>
        ))}
      </div>
    </div>
  )
}

const FADE = 'linear-gradient(to right, transparent, #000 12%, #000 88%, transparent)'

/** Thick liquid glass at both ends of the reel: whatever slides under it
 *  is refracted, blurred and brightened, like looking through a lens. */
function GlassEdge({ side }: { side: 'l' | 'r' }) {
  const l = side === 'l'
  const fade = `linear-gradient(to ${l ? 'right' : 'left'}, #000 30%, transparent)`
  return (
    <div aria-hidden="true" className={cn('pointer-events-none absolute inset-y-0 z-10 w-[20%] md:w-[17%]', l ? 'left-0' : 'right-0')}>
      <div className="absolute inset-0" style={{ backdropFilter: 'blur(16px) saturate(200%) brightness(1.05)', WebkitBackdropFilter: 'blur(16px) saturate(200%) brightness(1.05)', maskImage: fade, WebkitMaskImage: fade }} />
      {/* the lens edge: a bright rim and a soft caustic */}
      <div className="absolute inset-y-[6%]" style={{ [l ? 'right' : 'left']: '35%', width: 1, background: 'linear-gradient(to bottom, transparent, rgb(255 255 255 / .55), transparent)', mixBlendMode: 'plus-lighter' }} />
      <div className="absolute inset-y-0" style={{ [l ? 'left' : 'right']: 0, width: '35%', background: `linear-gradient(to ${l ? 'right' : 'left'}, var(--paper) 0%, color-mix(in oklab, var(--paper) 60%, transparent) 55%, transparent)` }} />
    </div>
  )
}
function CurvedReel() {
  const frame = React.useRef<HTMLDivElement>(null)
  const half = Math.ceil(SHOTS.length / 2)
  return (
    <div ref={frame} className="relative overflow-hidden">
      <div className="flex flex-col gap-3 py-8 md:gap-4 md:py-12">
        <Row shots={SHOTS.slice(0, half)} dir={1} frame={frame} />
        <Row shots={SHOTS.slice(half)} dir={-1} frame={frame} />
      </div>
      <GlassEdge side="l" /><GlassEdge side="r" />
      {/* the window is curved: the top and bottom bow in like a cylinder */}
      <svg aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
        <path fillRule="evenodd" fill="var(--paper)" d="M-1 -1H101V101H-1Z M0 2Q50 13 100 2V98Q50 87 0 98Z" />
      </svg>
    </div>
  )
}

/* ==========================================================================
   Logos: a ticker under thin glass, one flat colour in both themes (the
   logo shapes are masks); hover lights one up and says what we did.
   ========================================================================== */
const LOGOS = [
  { f: 'logo-pcospal.svg', n: 'PCOS Pal', did: 'Product · Brand · Website' },
  { f: 'logo-apptics.svg', n: 'Apptics', did: 'Website · Brand' },
  { f: 'logo-devlop.svg', n: 'Devlop AI', did: 'Website' },
  { f: 'logo-linkforcoders.svg', n: 'Link for coders', did: 'Brand' },
  { f: 'logo-mplus.svg', n: 'Mplus', did: 'Website' },
  { f: 'logo-stealth.svg', n: 'Stealth', did: 'Product' },
]
function LogoItem({ l }: { l: (typeof LOGOS)[number] }) {
  const [on, setOn] = React.useState(false)
  const url = `url(${asset('svg/' + l.f)})`
  return (
    <div onPointerEnter={() => setOn(true)} onPointerLeave={() => setOn(false)} className="relative flex h-[92px] w-[190px] shrink-0 flex-col items-center justify-center md:w-[220px]" role="img" aria-label={`${l.n}: ${l.did}`}>
      <motion.span animate={{ y: on ? -9 : 0, scale: on ? 1.1 : 1 }} transition={spring} className="block h-10 w-[140px]"
        style={{ backgroundColor: on ? 'var(--ink)' : 'var(--muted)', WebkitMaskImage: url, maskImage: url, WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat', WebkitMaskPosition: 'center', maskPosition: 'center', WebkitMaskSize: 'contain', maskSize: 'contain', transition: 'background-color .3s' }} />
      <motion.span initial={false} animate={{ opacity: on ? 1 : 0, y: on ? 0 : 6 }} transition={spring} className="absolute bottom-2.5 whitespace-nowrap text-[12px] text-muted">{l.did}</motion.span>
    </div>
  )
}
function Logos() {
  return (
    <div className="relative mt-4 overflow-hidden">
      <p className="pt-4 text-center text-[13px] text-muted">{'Founders and teams we’ve designed for'}</p>
      <div style={{ maskImage: FADE, WebkitMaskImage: FADE }}><Ticker velocity={30} hoverFactor={0.2} draggable gap={0}>{LOGOS.map((l) => <LogoItem key={l.f} l={l} />)}</Ticker></div>
    </div>
  )
}

/* ========================================================================== */
export function Hero() {
  return (
    <section id="top" className="relative px-4 pt-[96px] md:px-10 md:pt-[112px]">
      <div className="rails wrap relative mx-auto">
        <span className="dot -left-[5px] top-0" /><span className="dot -right-[5px] top-0" />
        <div className="relative mx-auto flex max-w-[860px] flex-col items-center px-5 pb-10 pt-12 text-center md:pb-12 md:pt-14">
          <Trusted />
          <EditorTitle />
          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease, delay: 0.45 }} className="mt-6 max-w-[54ch] text-[clamp(16px,1.35vw,18px)] leading-[1.6] text-muted text-pretty">
            {hero.sub}
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease, delay: 0.6 }} className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:gap-4">
            <AButton kind="call-big" />
            <AButton kind="work-big" />
          </motion.div>
          {/* PromiseTag is hidden for now */}
        </div>
        <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.3, ease, delay: 0.5 }} className="px-3 pb-3 md:px-4 md:pb-4">
          <CurvedReel />
          <Logos />
        </motion.div>
        <span className="dot -bottom-[5px] -left-[5px]" /><span className="dot -bottom-[5px] -right-[5px]" />
      </div>
    </section>
  )
}
