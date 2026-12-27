import * as React from 'react'
import { motion, AnimatePresence, animate, useMotionValue, useTransform, type MotionValue } from 'motion/react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Tag01Icon, Mail01Icon, NewTwitterIcon, Calendar03Icon, BalanceScaleIcon, Money03Icon, Clock01Icon, Layers01Icon, Search01Icon, Shield01Icon, UserIcon, Building03Icon, UserAccountIcon, Cancel01Icon } from '@hugeicons/core-free-icons'
import { Aakar, Arambh, Shilpa, Sarathi } from '@/components/figures'
import { pricing, compare } from '@/content'
import { Rail, SectionHead, Reveal, RevealItem, Check, Logo, Arrow } from '@/components/primitives'
import { useTheme } from '@/lib/theme'
import { Mat } from '@/components/Mat'
import { sfx, scaleNote } from '@/lib/sfx'
import { cn } from '@/lib/utils'
import { navigate } from '@/lib/route'

/* Metal finish for the hardware (rail, clip, ring, buckle): a brushed-steel
   ramp is the one place a gradient belongs: it IS the material. */
const SILVER = 'linear-gradient(145deg,#ffffff 0%,#c9ccd3 22%,#f6f7f9 44%,#a9adb6 66%,#eef0f3 84%,#b9bdc6 100%)'
const GUNMETAL = 'linear-gradient(145deg,#71717a 0%,#27272a 22%,#52525b 44%,#18181b 66%,#3f3f46 84%,#27272a 100%)'
const FIGS = [Aakar, Arambh, Shilpa, Sarathi]
const ACCENT = ['var(--blue)', 'var(--red)', 'var(--green)', 'var(--orange)']
const IDS = ['AA-035', 'AA-045', 'AA-060', 'AA-500']
const LEVEL = [1, 2, 3, 3]
const STRAP = 110
/* the offer: OFF percent off every plan, applied only while the toggle is on */
const OFF = pricing.offer.off
const usd = (n: number) => '$' + n.toLocaleString('en-US')
/* hold-to-book washes, one per plan: Aakar blue, Arambh red, Shilpa green, Sarathi orange */
const WASH = [
  'linear-gradient(to top, oklch(62% 0.19 245), oklch(72% 0.15 235) 60%, transparent)',
  'linear-gradient(to top, oklch(60% 0.23 18), oklch(70% 0.19 28) 60%, transparent)',
  'linear-gradient(to top, oklch(63% 0.2 150), oklch(76% 0.18 145) 60%, transparent)',
  'linear-gradient(to top, #ff5600, #ff8a1f 60%, transparent)',
]

/** Badge physics: a pendulum on a retractable lanyard. It sways on its
 *  own; grab it and swing it sideways, or pull it down and the strap pays
 *  out of the reel (it never stretches). Keep it pulled down and the card
 *  slowly fills up and books that plan; let go and it reels back with a
 *  bounce. The pull never changes the layout (the extra strap is paid back
 *  with a negative margin), so nothing below moves, and the pulled card
 *  rides above the next section. On touch screens only the strap and clip
 *  grab, so a swipe on the card still scrolls. */
const HOLD_S = 1.9 // seconds of holding to book
function useBadge(baseDeg: number, delay: number, onHold: () => void) {
  const card = React.useRef<HTMLDivElement>(null)
  const strap = React.useRef<HTMLDivElement>(null)
  const hold = useMotionValue(0)
  const [phase, setPhase] = React.useState<0 | 1 | 2>(0) // idle, holding, booked
  const holdRef = React.useRef(onHold); holdRef.current = onHold
  React.useEffect(() => {
    const b = card.current!, s = strap.current!
    const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let ang = baseDeg, vel = 0, tilt = 0, drag = false, raf = 0, px = 0, py = 0, sx = 0, sy = 0, sa = 0, prev = 0, fill = 0, fired = false, last = performance.now()
    let pull = 0, pv = 0, ph = 0, lastDet = 0
    const setP = (v: 0 | 1 | 2) => { if (v !== ph) { ph = v; setPhase(v) } }
    const MAX = window.matchMedia('(pointer: coarse)').matches ? 120 : 220
    const t0 = performance.now() + delay
    const frame = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000); last = t
      if (drag) {
        const target = Math.max(baseDeg - 35, Math.min(baseDeg + 35, sa - (px - sx) * 0.12))
        vel = (target - ang) * 0.25; ang += vel
        tilt += ((px - prev) * 0.4 - tilt) * 0.2; prev = px
        const raw = Math.max(0, py - sy)
        const want = raw < 140 ? raw : 140 + (raw - 140) * 0.35 // the reel gets stiff near the end
        pv = (Math.min(MAX, want) - pull) * 0.2; pull += pv
        if (pull > 64 && !fired) { fill = Math.min(1, fill + dt / HOLD_S); hold.set(fill); setP(1); if (fill >= 1) { fired = true; setP(2); holdRef.current() } }
        else if (!fired && fill > 0) { fill = Math.max(0, fill - dt * 0.9); hold.set(fill); if (!fill) setP(0) }
      } else {
        const sway = RM ? 0 : Math.sin((t - t0) / 1000 * 1.1) * 0.8 + Math.sin((t - t0) / 1000 * 0.47) * 0.35
        vel += (-(ang - baseDeg - sway) * 0.012); vel *= 0.975; ang += vel
        tilt *= 0.9
        pv += -pull * 0.09; pv *= 0.8; pull += pv; if (Math.abs(pull) < 0.05 && Math.abs(pv) < 0.05) pull = 0
        if (fill > 0) { fill = Math.max(0, fill - dt * (fired ? 0.6 : 1.2)); hold.set(fill); if (!fill) setP(0) }
      }
      /* the reel pays out in detents: a ratchet click every 16px, each a note higher */
      const det = Math.floor(pull / 16); if (drag && det > lastDet && det > 0) sfx('notch', { transpose: scaleNote(det) - 7 }); lastDet = det
      const p = Math.max(-12, pull)
      s.style.height = `${STRAP + p}px`; b.style.marginBottom = `${-p}px`; b.style.zIndex = p > 2 || drag ? '40' : ''
      b.style.transform = `rotate(${ang.toFixed(3)}deg) rotateY(${Math.max(-18, Math.min(18, tilt)).toFixed(2)}deg)`
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    const down = (e: PointerEvent) => {
      const el = e.target as HTMLElement
      if (el.closest('a,button')) return
      if (e.pointerType === 'touch' && !el.closest('[data-grip]')) return
      drag = true; fired = false; px = prev = sx = e.clientX; py = sy = e.clientY; sa = ang; b.style.cursor = 'grabbing'; b.setPointerCapture(e.pointerId); sfx('lift') }
    const move = (e: PointerEvent) => { if (drag) { px = e.clientX; py = e.clientY } }
    const up = () => { if (!drag) return; drag = false; b.style.cursor = ''; if (pull > 18 && !fired) sfx('throw', { gain: Math.min(1, 0.4 + pull / 160) }); vel *= 1.6; pv = -pull * 0.25 }
    b.addEventListener('pointerdown', down); b.addEventListener('pointermove', move); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up)
    return () => { cancelAnimationFrame(raf); b.removeEventListener('pointerdown', down); b.removeEventListener('pointermove', move); b.removeEventListener('pointerup', up); b.removeEventListener('pointercancel', up) }
  }, [baseDeg, delay, hold])
  return { card, strap, hold, phase }
}

/** Opens the booking page (the plan rides along), with the warm page turn. */
export function bookCall(plan?: string) {
  if (plan) sessionStorage.setItem('aaroh:plan', plan); else sessionStorage.removeItem('aaroh:plan')
  navigate('/book')
}

function Badge({ p, i, off }: { p: (typeof pricing.plans)[number]; i: number; off: number }) {
  const { dark } = useTheme()
  const base = [2.2, -1, 1, -2.2][i]
  const Fig = FIGS[i]
  const { card, strap, hold, phase } = useBadge(base, i * 900, () => { sfx('booked'); bookCall(p.sk) })
  const featured = p.featured
  const METAL = dark ? GUNMETAL : SILVER
  const soft = 'text-black/60'
  const line = 'rgba(0,0,0,.1)'
  /* holding on charges it: six notes climb the scale over a soft riser, all cut the moment it's let go */
  React.useEffect(() => {
    if (phase !== 1) return
    const stops = [sfx('hold'), ...[0, 1, 2, 3, 4, 5].map((i) => sfx('charge', { transpose: scaleNote(i), delay: 60 + i * (HOLD_S * 1000 / 6.4) }))]
    return () => stops.forEach((s) => s())
  }, [phase])
  return (
    <div ref={card} className="relative flex shrink-0 cursor-grab touch-auto select-none snap-center flex-col items-center md:touch-none" style={{ transformOrigin: '50% 0', transform: `rotate(${base}deg)`, transformStyle: 'preserve-3d' }}>
      {/* lanyard: woven strap folded through the clip; it pays out of the reel */}
      <div ref={strap} aria-hidden="true" data-grip className="relative w-[28px] touch-none overflow-hidden rounded-b-[3px]" style={{ height: STRAP, background: 'var(--orange)', boxShadow: 'inset 3px 0 4px -2px rgb(0 0 0 / .25), inset -3px 0 4px -2px rgb(0 0 0 / .25), 0 8px 14px -8px rgb(0 0 0 / .4)' }}>
        <span className="absolute inset-0 opacity-25" style={{ backgroundImage: 'repeating-linear-gradient(0deg, rgb(0 0 0 / .35) 0 1px, transparent 1px 3px)' }} />
        <span className="absolute inset-y-0 left-[3px] border-l border-dashed border-white/35" /><span className="absolute inset-y-0 right-[3px] border-r border-dashed border-white/35" />
        <span className="absolute bottom-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap text-[8.5px] font-bold tracking-[3px] text-white/85" style={{ writingMode: 'vertical-rl' }}>AAROH · AAROH · AAROH · AAROH · AAROH · AAROH · AAROH · AAROH</span>
      </div>
      {/* hardware */}
      <span aria-hidden="true" className="-mt-1 h-[14px] w-[26px] rounded-[4px_4px_8px_8px]" style={{ background: METAL, boxShadow: `0 2px 4px rgba(0,0,0,.3), inset 0 1px 0 ${dark ? '#a1a1aa' : '#fff'}` }} />
      <span aria-hidden="true" className="-mt-[3px] size-4 rounded-full border-[3.5px]" style={{ borderColor: dark ? '#52525b' : '#c3c7cf', boxShadow: 'inset 0 1px 1px rgba(0,0,0,.3)' }} />
      <span aria-hidden="true" data-grip className="relative -mt-1 h-[32px] w-[20px] touch-none rounded-[10px_10px_7px_7px]" style={{ background: METAL, boxShadow: `0 4px 8px -2px rgba(0,0,0,.4), inset 0 1px 0 ${dark ? '#a1a1aa' : '#fff'}` }}><span className="absolute left-1 top-2 h-4 w-[3px] rounded bg-black/25" /></span>
      <span aria-hidden="true" className="-mt-[3px] h-4 w-[54px] rounded-[6px_6px_3px_3px]" style={{ background: dark ? '#3f3f46' : 'rgba(255,255,255,.85)', boxShadow: 'inset 0 0 0 1px rgba(0,0,0,.15), 0 3px 6px -2px rgba(0,0,0,.25)' }} />
      {/* the card, in a metal frame; always a light card */}
      <div className="relative -mt-1.5 rounded-[24px] p-[7px]" style={{ background: METAL, boxShadow: `0 44px 70px -36px rgba(0,0,0,${dark ? '.9' : '.45'}), inset 0 2px 0 ${dark ? 'rgba(255,255,255,.25)' : 'rgba(255,255,255,.8)'}, 0 0 0 1px rgba(0,0,0,.12)` }}>
        <article data-theme="light" className="relative flex w-[236px] flex-col gap-3.5 overflow-hidden rounded-[18px] px-4 pb-4 pt-6 text-[#171717]" style={{ background: '#fff', ['--accent' as string]: ACCENT[i], ['--hairline-plate' as string]: '#f8f8f8' }}>
          <span aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 rounded-[18px]" style={{ background: 'linear-gradient(115deg, rgb(255 255 255 / .55) 0%, rgb(255 255 255 / 0) 28%, rgb(255 255 255 / 0) 70%, rgb(255 255 255 / .25) 100%)', boxShadow: 'inset 0 0 0 1px rgb(0 0 0 / .06)' }} />
          <span aria-hidden="true" className="absolute left-1/2 top-2.5 h-2.5 w-14 -translate-x-1/2 rounded-full" style={{ background: '#efefef', boxShadow: 'inset 0 1px 3px rgba(0,0,0,.3)' }} />
          <div className="mt-1 flex items-center justify-between px-1">
            <span className="flex items-center gap-1.5"><Logo className="h-[15px] w-auto" /><span className={cn('text-[10px] font-semibold tracking-[.08em]', soft)}>{featured ? 'PARTNER' : 'SPRINT'}</span></span>
            <span className={cn('text-[10.5px] tabular-nums tracking-[1px]', soft)}>{IDS[i]}</span>
          </div>
          <div className="relative rounded-[12px] px-2 py-1" style={{ background: 'rgba(0,0,0,.025)' }}>
            {['-left-0.5 -top-0.5 border-l border-t rounded-tl-[6px]', '-right-0.5 -top-0.5 border-r border-t rounded-tr-[6px]', '-bottom-0.5 -left-0.5 border-b border-l rounded-bl-[6px]', '-bottom-0.5 -right-0.5 border-b border-r rounded-br-[6px]'].map((c) => <span key={c} className={cn('absolute size-3', c)} style={{ borderColor: ACCENT[i] }} />)}
            <Fig accent={ACCENT[i]} />
          </div>
          <div className="flex items-end justify-between gap-2 px-1">
            <div className="min-w-0">
              <b className="block font-serif text-[27px] font-semibold italic leading-none tracking-[-0.03em]" style={{ color: `color-mix(in oklab, ${ACCENT[i]} 82%, black)` }}>{p.sk}</b>
              <span className={cn('mt-1 block text-[12px]', soft)}>{p.name}</span>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1">
              <span className={cn('text-[11px] font-semibold tracking-[.03em]', soft)}>CLEARANCE · L{LEVEL[i]}</span>
              <span className="flex gap-1">{[0, 1, 2].map((k) => <i key={k} className="h-1.5 w-3.5 rounded-[2px]" style={{ background: k < LEVEL[i] ? ACCENT[i] : line }} />)}</span>
            </div>
          </div>
          <div className="flex items-end justify-between border-t border-dashed px-1 pt-3" style={{ borderColor: line }}>
            <div>
              <span className={cn('text-[11px] font-semibold tracking-[.03em]', soft)}>{p.from ? 'FEE · FROM' : 'note' in p ? `FEE · ${(p as { note: string }).note.toUpperCase()}` : 'FEE'}</span>
              {/* the old price keeps its line either way, so nothing jumps when the offer flips */}
              <motion.p className={cn('mt-0.5 h-[16px] text-[12px] tabular-nums', soft)} aria-hidden={!off} initial={false} animate={{ opacity: off ? 1 : 0, y: off ? 0 : 4, filter: off ? 'blur(0px)' : 'blur(2px)' }} transition={{ type: 'spring', duration: 0.6, bounce: 0, delay: off ? i * 0.06 + 0.15 : 0 }}>
                <span className="relative">{usd(p.price)}{p.per}<motion.i className="absolute inset-x-0 top-1/2 h-px origin-left bg-current" initial={false} animate={{ scaleX: off ? 1 : 0 }} transition={{ type: 'spring', duration: 0.6, bounce: 0, delay: off ? i * 0.06 + 0.3 : 0 }} /></span>
              </motion.p>
              <p className="flex text-[28px] font-semibold leading-none tracking-[-0.05em] tabular-nums">
                <Price value={Math.round(p.price * (1 - off / 100))} delay={i * 0.06} hot={!!off} />
                <span className={cn('self-end text-[13px] font-normal tracking-normal', soft)}>{p.per}</span>
              </p>
            </div>
            <div className="text-right">
              <span className={cn('text-[11px] font-semibold tracking-[.03em]', soft)}>TIMELINE</span>
              <p className="text-[12.5px]">{p.time.replace(' · pause anytime', '')}</p>
            </div>
          </div>
          <ul className="flex flex-col gap-1.5 px-1">
            {p.items.map((it) => <li key={it} className="flex items-start gap-2 text-[12.5px] leading-snug text-black/75"><Check className="mt-[2px] shrink-0" />{it}</li>)}
          </ul>
          {/* the guarantees that come with this plan */}
          <div className="rounded-[12px] border border-dashed px-3 py-2.5" style={{ borderColor: ACCENT[i], background: `color-mix(in oklab, ${ACCENT[i]} 6%, #fff)` }}>
            <span className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[.03em]" style={{ color: `color-mix(in oklab, ${ACCENT[i]} 62%, black)` }}><HugeiconsIcon icon={Shield01Icon} size={11} strokeWidth={2} />GUARANTEED</span>
            <ul className="mt-1.5 flex flex-col gap-1">
              {p.perks.map((g) => <li key={g} className="text-[12px] leading-snug text-black/75">{g}</li>)}
            </ul>
          </div>
          <div aria-hidden="true" className="flex h-6 items-end gap-[2px] px-1 opacity-60">
            {Array.from({ length: 40 }, (_, k) => <i key={k} className="bg-black" style={{ width: (k * 7) % 5 === 0 ? 3 : 1, height: '100%' }} />)}
          </div>
          <button type="button" onClick={() => bookCall(p.sk)} className={cn('group/h relative z-20 flex h-10 items-center justify-center gap-1.5 overflow-hidden rounded-full text-[13.5px] font-semibold text-white transition-[background-color,box-shadow] duration-300', featured ? 'bg-orange hover:bg-[#ff6a1f]' : 'bg-[#171717] hover:bg-[#2a2a2a]')} style={{ boxShadow: 'inset 0 1px 0 rgb(255 255 255 / .18), 0 6px 14px -8px rgb(0 0 0 / .6)' }}>
            Hire {p.sk}
            <span className="relative inline-block h-[15px] w-[15px] overflow-hidden">
              <Arrow className="absolute inset-0 transition-transform duration-300 group-hover/h:translate-x-[120%]" />
              <Arrow className="absolute inset-0 -translate-x-[120%] transition-transform duration-300 group-hover/h:translate-x-0" />
            </span>
          </button>

          <Sheen trigger={off} delay={i * 0.06} />
          <HoldWash hold={hold} phase={phase} i={i} sk={p.sk} />
        </article>
      </div>
    </div>
  )
}

/** The wash in the plan's colour that rises while you hold, and the words
 *  that ease in after it: driven by a motion value, so no re-renders. */
function HoldWash({ hold, phase, i, sk }: { hold: MotionValue<number>; phase: 0 | 1 | 2; i: number; sk: string }) {
  const ease = (v: number) => 1 - (1 - v) ** 2
  const h = useTransform(hold, (v) => `${Math.min(100, ease(v) * 112)}%`)
  const on = useTransform(hold, (v) => Math.min(1, v * 6))
  const words = useTransform(hold, (v) => Math.max(0, Math.min(1, (v - 0.12) / 0.35)))
  const wy = useTransform(words, (v) => (1 - v) * 12)
  const bar = useTransform(hold, (v) => `${v * 100}%`)
  const done = phase === 2
  return (
    <div aria-hidden={phase === 0} className="pointer-events-none absolute inset-0 z-30 overflow-hidden rounded-[18px]">
      <motion.div className="absolute inset-x-0 bottom-0" style={{ height: h, background: WASH[i], opacity: useTransform(on, (v) => v * 0.55), mixBlendMode: 'plus-lighter' }} />
      <motion.div className="absolute inset-x-0 bottom-0" style={{ height: h, background: WASH[i], opacity: useTransform(on, (v) => v * 0.5) }} />
      {phase > 0 && (
        <motion.div className="absolute inset-x-0 bottom-6 px-4 text-center text-white" style={{ opacity: words, y: wy, textShadow: '0 1px 14px rgb(0 0 0 / .18)' }}>
          <p className="text-[11.5px] font-semibold uppercase tracking-[2px] opacity-85">{done ? 'Here we go' : 'Keep holding'}</p>
          <p className="mt-1.5 text-[26px] font-semibold leading-[1.02] tracking-[-0.04em]">{done ? <>Booking <span className="font-serif italic">{sk}</span>…</> : <>to book <span className="font-serif italic">{sk}</span></>}</p>
          <div className="mx-auto mt-3 h-[3px] w-24 overflow-hidden rounded-full bg-white/30"><motion.i className="block h-full rounded-full bg-white" style={{ width: bar }} /></div>
        </motion.div>
      )}
    </div>
  )
}

/* The Black Friday ticket: a small orange mat with a switch. Off by default;
   switch it on and every price below drops by the offer. */
function OfferToggle({ on, set }: { on: boolean; set: (v: boolean) => void }) {
  const [press, setPress] = React.useState(false)
  /* iOS-style switch: the knob stretches while held, then springs across */
  const W = 44, H = 26, K = 20, P = 3, stretch = press ? 6 : 0
  const spring = { type: 'spring' as const, stiffness: 520, damping: 34, mass: 0.9 }
  return (
    <Mat tone="orange" unit={8} rulers={false} arcs="none" ariaHidden={false} className="mx-auto mt-7 w-fit max-w-full rounded-[16px] shadow-[0_12px_26px_-16px_rgb(255_86_0/.7)]">
      <motion.button type="button" role="switch" aria-checked={on} aria-label={`${pricing.offer.name}: ${OFF}% off every plan`}
        onClick={() => set(!on)}
        onPointerDown={() => setPress(true)} onPointerUp={() => setPress(false)} onPointerLeave={() => setPress(false)}
        whileTap={{ scale: 0.98 }} transition={spring}
        className="flex items-center gap-3 py-2 pl-2.5 pr-2.5 text-left text-white">
        <span className="whitespace-nowrap rounded-[7px] bg-[#F6F1EB] px-2 py-0.5 text-[10.5px] font-semibold tracking-[0.08em] text-[#B33C00]">{pricing.offer.name.toUpperCase()}</span>
        <span className="whitespace-nowrap text-[13.5px]"><b className="font-semibold">{OFF}% off</b>{' '}
          <span className="relative inline-grid text-white">
            <AnimatePresence initial={false} mode="popLayout">
              <motion.span key={String(on)} initial={{ opacity: 0, y: 6, filter: 'blur(3px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -6, filter: 'blur(3px)' }} transition={{ type: 'spring', duration: 0.45, bounce: 0 }}>{on ? 'on every plan' : 'switch on to apply'}</motion.span>
            </AnimatePresence>
          </span>
        </span>
        <motion.span className="relative shrink-0 rounded-full" style={{ width: W, height: H, boxShadow: 'inset 0 1px 2px rgb(0 0 0 / .25)' }} initial={false} animate={{ backgroundColor: on ? '#F6F1EB' : 'rgba(0,0,0,.24)' }} transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}>
          <motion.span className="absolute rounded-full" style={{ top: P, height: K, boxShadow: '0 3px 8px rgb(0 0 0 / .18), 0 1px 1px rgb(0 0 0 / .16)' }} initial={false}
            animate={{ left: on ? W - P - K - stretch : P, width: K + stretch, backgroundColor: on ? '#FF5600' : '#ffffff' }} transition={spring} />
        </motion.span>
      </motion.button>
    </Mat>
  )
}

/* A price that counts to its new value instead of swapping. */
function Price({ value, delay, hot }: { value: number; delay: number; hot: boolean }) {
  const mv = useMotionValue(value)
  const text = useTransform(mv, (v) => usd(Math.round(v)))
  React.useEffect(() => { const c = animate(mv, value, { type: 'spring', duration: 0.9, bounce: 0, delay }); return () => c.stop() }, [value, delay, mv])
  return <motion.span initial={false} animate={{ color: hot ? '#ff5600' : '#171717', scale: [1, hot ? 1.06 : 0.97, 1] }} transition={{ color: { duration: 0.4, delay }, scale: { duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] } }} className="tnum inline-block origin-left">{text}</motion.span>
}

/* A soft band of light that crosses the card when its price changes. */
function Sheen({ trigger, delay }: { trigger: number; delay: number }) {
  const first = React.useRef(true)
  const [n, setN] = React.useState(0)
  React.useEffect(() => { if (first.current) { first.current = false; return } setN((v) => v + 1) }, [trigger])
  if (!n) return null
  return (
    <motion.span key={n} aria-hidden="true" className="pointer-events-none absolute inset-y-0 z-10 w-1/2" style={{ background: 'linear-gradient(100deg, transparent, rgb(255 255 255 / .7), transparent)' }} initial={{ left: '-60%' }} animate={{ left: '120%' }} transition={{ duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] }} />
  )
}

/* For anyone who doesn't see their fit in the four badges. */
function TalkToUs() {
  const t = pricing.talk
  const chip = 'press inline-flex h-10 items-center gap-2 rounded-full bg-fill-h px-4 text-[13.5px] font-medium tracking-[-0.01em] text-ink-2 hover:bg-fill-a hover:text-ink'
  return (
    <div className="mx-auto mt-16 flex max-w-[1160px] flex-col items-center justify-between gap-5 rounded-[20px] border border-dashed border-line bg-paper-2/60 px-6 py-6 text-center md:mt-20 md:flex-row md:text-left">
      <div>
        <p className="text-[19px] font-semibold tracking-[-0.03em]">{t.title}</p>
        <p className="mt-1 max-w-[52ch] text-[14.5px] text-muted">{t.body}</p>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <button type="button" onClick={() => bookCall()} className={cn(chip, 'bg-orange text-white hover:bg-[#ff6a1f] hover:text-white')}><HugeiconsIcon icon={Calendar03Icon} size={16} />Talk with us</button>
        <a href={`mailto:${t.email}`} className={chip}><HugeiconsIcon icon={Mail01Icon} size={16} />Email us</a>
        <a href={t.x} target="_blank" rel="noreferrer" className={chip}><HugeiconsIcon icon={NewTwitterIcon} size={15} />Message on X</a>
      </div>
    </div>
  )
}

export function Pricing() {
  const { dark } = useTheme()
  const [bf, setBf] = React.useState(false)
  /* a discount code working; undone when the offer is switched off */
  const lastBf = React.useRef(bf)
  React.useEffect(() => { if (lastBf.current === bf) return; lastBf.current = bf; const t = setTimeout(() => sfx(bf ? 'offer' : 'offer-off'), 140); return () => clearTimeout(t) }, [bf])
  const METAL = dark ? GUNMETAL : SILVER
  return (
    <>
      <Rail id="pricing" lazy={false} className="z-20" inner="px-5 pb-16 pt-16 md:px-6 md:pb-24 md:pt-24">
        <SectionHead label={pricing.eyebrow} icon={<HugeiconsIcon icon={Tag01Icon} size={16} />} title={pricing.title} sub={pricing.sub} />
        {OFF > 0 && <OfferToggle on={bf} set={setBf} />}
        {/* phones: one row that scrolls sideways (pull a badge by its strap); desktop: the full rail */}
        <p className="mt-6 text-center text-[13px] text-muted md:hidden">Swipe for all four · pull a strap down and hold to book</p>
        <div className="-mx-5 mt-6 overflow-x-auto overscroll-x-contain px-5 pb-[110px] [scrollbar-width:none] max-md:-mb-[96px] max-md:snap-x max-md:snap-mandatory md:mx-auto md:mt-12 md:max-w-[1160px] md:overflow-visible md:px-0 md:pb-0">
          <div className="relative mx-auto w-max md:w-full">
            {/* the rail */}
            <span aria-hidden="true" className="absolute inset-x-6 top-0 z-10 h-3 rounded-full" style={{ background: METAL, boxShadow: '0 6px 12px -4px rgba(0,0,0,.35)' }} />
            <span aria-hidden="true" className="absolute -top-1 left-4 z-10 size-5 rounded-full" style={{ background: METAL, boxShadow: '0 2px 6px rgba(0,0,0,.3)' }} />
            <span aria-hidden="true" className="absolute -top-1 right-4 z-10 size-5 rounded-full" style={{ background: METAL, boxShadow: '0 2px 6px rgba(0,0,0,.3)' }} />
            <div className="relative flex items-start gap-5 px-8 pt-1.5 max-md:[zoom:.68] md:flex-wrap md:justify-center md:gap-x-8 md:gap-y-12 md:px-0" style={{ perspective: 1200 }}>
              {pricing.plans.map((p, i) => <Badge key={p.sk} p={p} i={i} off={bf ? OFF : 0} />)}
            </div>
          </div>
        </div>
        <TalkToUs />
      </Rail>
      <Compare />
    </>
  )
}

/* ---------------- Your options: icon-led comparison ---------------- */
const COL_ICONS = [null, UserIcon, Building03Icon, UserAccountIcon]
const ROW_ICONS = [Money03Icon, Clock01Icon, Layers01Icon, Search01Icon, Shield01Icon]
function Compare() {
  return (
    <Rail id="compare" inner="px-5 py-16 md:px-10 md:py-24">
      <SectionHead label={compare.eyebrow} icon={<HugeiconsIcon icon={BalanceScaleIcon} size={16} />} title={compare.title} />
      <Reveal className="mt-12 overflow-x-auto">
        <RevealItem>
          <table className="w-full min-w-[760px] border-separate border-spacing-0 overflow-hidden rounded-[20px] border border-line bg-card text-left text-[15px] shadow-[var(--shadow)]">
            <thead>
              <tr>
                <th className="w-[20%] border-b border-line p-5" />
                {compare.cols.map((c, k) => {
                  const I = COL_ICONS[k]
                  return (
                    <th key={c} className={cn('border-b border-line p-5 align-bottom text-[15px] font-semibold', k === 0 ? 'bg-orange-soft text-ink' : 'text-ink-2')}>
                      <span className="flex flex-col items-start gap-3">
                        <span className={cn('grid size-10 place-items-center rounded-[12px] border', k === 0 ? 'border-orange-line bg-card' : 'border-transparent bg-fill-h text-muted')}>
                          {I ? <HugeiconsIcon icon={I} size={20} strokeWidth={1.6} /> : <Logo markOnly className="h-5 w-auto" />}
                        </span>
                        {c}
                      </span>
                    </th>
                  )
                })}
              </tr>
            </thead>
            <tbody>
              {compare.rows.map((r, ri) => (
                <tr key={r.label} className="group">
                  <td className={cn('p-5 text-ink-2 transition-colors duration-150 ease-[var(--ease-ui)] group-hover:bg-fill group-hover:text-ink', ri && 'border-t border-line')}>
                    <span className="flex items-center gap-3"><span className="grid size-8 shrink-0 place-items-center rounded-[10px] bg-fill-h text-muted transition-colors duration-150 group-hover:text-orange"><HugeiconsIcon icon={ROW_ICONS[ri]} size={16} strokeWidth={1.7} /></span>{r.label}</span>
                  </td>
                  {r.cells.map((c, k) => (
                    <td key={k} className={cn('p-5 transition-colors duration-150 ease-[var(--ease-ui)]', ri && 'border-t border-line', k === 0 ? 'bg-orange-soft font-medium text-ink' : 'text-muted group-hover:bg-fill group-hover:text-ink-2')}>
                      <span className="flex items-start gap-2.5">
                        {k === 0
                          ? <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-orange text-white"><Check className="size-3" /></span>
                          : <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-fill-h text-faint"><HugeiconsIcon icon={Cancel01Icon} size={11} strokeWidth={2.2} /></span>}
                        {c}
                      </span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </RevealItem>
      </Reveal>
    </Rail>
  )
}
