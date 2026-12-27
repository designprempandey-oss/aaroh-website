import * as React from 'react'
import { animate, motion, useInView, useMotionValue, type AnimationPlaybackControls } from 'motion/react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Copy01Icon, PauseIcon, PlayIcon, Search01Icon, Tick02Icon } from '@hugeicons/core-free-icons'
import { Browser, Loop, rich } from '@/components/kit'
import { asset } from '@/components/primitives'
import { useLook } from './viewer'
import { dims, shot, type Case, type Shot, type Swatch, type WalkPage } from '@/cases/types'
import { useCalm } from '@/lib/calm'
import { sfx } from '@/lib/sfx'
import { cn } from '@/lib/utils'
import { EASE_OUT, UI } from '@/lib/motion'

/* The quiet parts of a case study: titles, figures, the quote, the decisions, the colours. */

/** A title where *starred words* carry the colour. They stay together on a line when they fit. */
export const Hl = ({ t }: { t: string }) => <>{t.split(/\*([^*]+)\*/).map((s, i) => (i % 2 ? <span key={i} className="hl inline-block">{s}</span> : s))}</>

/** The ground the work stands on: the project's own colour in light, a trace of it in dark. */
export function Canvas({ tone, className, style, ...rest }: { tone: string } & React.HTMLAttributes<HTMLDivElement>) {
  return <div {...rest} className={cn('canvas relative overflow-hidden rounded-card border border-line', className)} style={{ ['--tone' as string]: tone, ...style }} />
}

/** Comes into view once: rises a little and sharpens. */
export function Rise({ children, className, i = 0, ...rest }: { children: React.ReactNode; className?: string; i?: number } & Omit<React.ComponentProps<typeof motion.div>, 'children'>) {
  return <motion.div {...rest} className={className} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '0px 0px -8% 0px' }} transition={{ duration: 0.6, ease: EASE_OUT, delay: i * 0.06 }}>{children}</motion.div>
}

/** A picture you can open. The corner says so before you try. */
export function Fig({ m, list, at = 0, className, i = 0, round = 'rounded-tile' }: { m: Shot; list?: Shot[]; at?: number; className?: string; i?: number; round?: string }) {
  const look = useLook()
  const el = React.useRef<HTMLButtonElement>(null)
  if (m.video) return <Rise i={i} className={cn('overflow-hidden border border-line', round, className)} style={{ aspectRatio: String(m.r) }}><Loop m={m} fit="contain" /></Rise>
  return (
    <Rise i={i} className={className}>
      <button ref={el} type="button" data-sound="none" aria-label={`Look closer: ${m.cap ?? m.alt}`} onClick={() => look(list ?? [m], at, el.current)} className={cn('group/f relative block w-full cursor-zoom-in overflow-hidden border border-line bg-paper-2', round)} style={{ aspectRatio: String(m.r) }}>
        <img src={m.src} alt={m.alt ?? ''} loading="lazy" decoding="async" draggable={false} className="block size-full transition-transform duration-[600ms] ease-[var(--ease-smooth-out)] group-hover/f:scale-[1.015]" />
        <span aria-hidden="true" className="absolute right-3 top-3 grid size-8 scale-90 place-items-center rounded-full bg-black/60 text-white opacity-0 backdrop-blur-md transition-[opacity,scale] duration-150 group-hover/f:scale-100 group-hover/f:opacity-100 group-focus-visible/f:scale-100 group-focus-visible/f:opacity-100"><HugeiconsIcon icon={Search01Icon} size={15} strokeWidth={2} /></span>
      </button>
    </Rise>
  )
}
const Cap = ({ children }: { children?: React.ReactNode }) => (children ? <p className="t-small mt-3 max-w-[62ch] text-muted">{children}</p> : null)

export function Figs({ items, cols = 2, tone }: { items: Shot[]; cols?: 1 | 2 | 3; tone?: string }) {
  const stills = items.filter((m) => !m.video)
  const grid = (
    <div className={cn('grid items-start gap-x-4 gap-y-7 md:gap-x-5', cols === 2 && 'sm:grid-cols-2', cols === 3 && 'sm:grid-cols-2 lg:grid-cols-3')}>
      {items.map((m, i) => <figure key={m.src} className={cn(cols === 3 && i === 2 && items.length === 3 && 'sm:max-lg:col-span-2')}><Fig m={m} list={stills} at={stills.indexOf(m)} i={i % cols} /><figcaption><Cap>{m.cap}</Cap></figcaption></figure>)}
    </div>
  )
  return tone ? <Canvas tone={tone} className="p-4 md:p-7">{grid}</Canvas> : grid
}

/** A page or an app moving in its own window. */
export function WindowLoop({ m, url, dark, tone }: { m: Shot; url: string; dark?: boolean; tone: string }) {
  return (
    <Rise>
      <Canvas tone={tone} className="p-3 md:p-10 lg:px-20">
        <Browser name={url} dark={dark} className="mx-auto max-w-[1000px]"><div style={{ aspectRatio: String(m.r) }}><Loop m={m} fit="contain" /></div></Browser>
      </Canvas>
      <Cap>{m.cap}</Cap>
    </Rise>
  )
}

/** What made it hard: a few short things, side by side. */
export function Hard({ items }: { items: [string, string][] }) {
  return (
    <ul className={cn('grid gap-x-8 gap-y-6 sm:grid-cols-2', items.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4')}>
      {items.map(([t, b], i) => <li key={t}><Rise i={i} className="h-full border-t border-line-2 pt-4"><h3 className="t-sub">{t}</h3><p className="t-small mt-1.5 max-w-[40ch] text-muted">{b}</p></Rise></li>)}
    </ul>
  )
}

/** What the client said, whole, at the size of something you read. */
export function Quote({ q }: { q: NonNullable<Case['quote']> }) {
  const mask = `url(${asset(`svg/${q.logo}`)})`
  return (
    <Rise>
      <figure className="grid overflow-hidden rounded-card border border-line bg-card md:grid-cols-[minmax(0,1fr)_240px]">
        <blockquote className="p-6 text-[clamp(1.0625rem,1.5vw,1.25rem)] font-medium leading-[1.55] tracking-[-0.018em] text-ink text-pretty md:p-8"><p>“{rich(q.text)}”</p></blockquote>
        <figcaption className="flex items-center justify-between gap-5 border-t border-line p-6 md:flex-col md:items-start md:border-l md:border-t-0 md:p-8">
          <span className="flex items-center gap-3">
            <img src={asset(`images/${q.avatar}`)} alt="" width="44" height="44" loading="lazy" className="size-11 rounded-ctl object-cover" />
            <span><span className="t-sub block text-[15px]">{q.name}</span><span className="t-small block text-muted">{q.role}</span></span>
          </span>
          <span role="img" aria-label={`${q.role.split(', ').pop()} logo`} className="block h-6 w-[104px] shrink-0 bg-ink opacity-80" style={{ WebkitMask: `${mask} left center / contain no-repeat`, mask: `${mask} left center / contain no-repeat` }} />
        </figcaption>
      </figure>
    </Rise>
  )
}

/** The decisions that shaped it: what we chose, why, and what it could have been. */
export function Chose({ rows }: { rows: [string, string, string][] }) {
  return (
    <div role="table" aria-label="Decisions" className="border-t border-line-2">
      <div role="row" className="t-label hidden gap-8 border-b border-line py-3 text-muted md:grid md:grid-cols-[1fr_1.35fr_0.9fr]"><span role="columnheader">We chose</span><span role="columnheader">Because</span><span role="columnheader">Instead of</span></div>
      {rows.map(([a, b, c], i) => (
        <Rise key={a} i={i} role="row" className="group/r relative grid gap-x-8 gap-y-2 border-b border-line py-5 md:grid-cols-[1fr_1.35fr_0.9fr]">
          <span aria-hidden="true" className="absolute -left-3 bottom-5 top-5 hidden w-[2px] origin-top scale-y-0 rounded-full bg-orange transition-transform duration-200 ease-[var(--ease-smooth-out)] group-hover/r:scale-y-100 md:block" />
          <h3 role="cell" className="t-sub text-balance">{a}</h3>
          <p role="cell" className="t-small text-[15px] text-ink-2">{b}</p>
          <p role="cell" className="t-small text-[15px] text-muted"><span className="md:hidden">Instead of: </span><span className="decoration-line-2 decoration-[1.5px] group-hover/r:line-through">{c}</span></p>
        </Rise>
      ))}
    </div>
  )
}

/** Colours, as bars. Lean on one and it makes room for itself; press to copy it. */
const light = (hex: string) => { const [r, g, b] = [1, 3, 5].map((k) => { const v = parseInt(hex.slice(k, k + 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }); return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.2 }
export function Palette({ swatches }: { swatches: Swatch[] }) {
  const [hot, setHot] = React.useState(-1), [done, setDone] = React.useState(-1)
  const t = React.useRef(0)
  const copy = (i: number) => { navigator.clipboard?.writeText(swatches[i].hex).catch(() => {}); sfx('copied'); setDone(i); clearTimeout(t.current); t.current = window.setTimeout(() => setDone(-1), 1300) }
  return (
    <div className="flex flex-wrap gap-1.5 md:h-28 md:flex-nowrap" onPointerLeave={() => setHot(-1)}>
      {swatches.map((s, i) => (
        <motion.button key={s.name + s.hex} type="button" data-sound="none" aria-label={`Copy ${s.name}, ${s.hex}`} onPointerEnter={() => setHot(i)} onFocus={() => setHot(i)} onClick={() => copy(i)}
          initial={false} animate={{ flexGrow: hot === i ? 2.1 : 1 }} transition={UI} style={{ background: s.hex, color: light(s.hex) ? '#111' : '#fff' }}
          className="relative flex h-[72px] min-w-0 basis-[30%] flex-col items-start justify-end overflow-hidden rounded-ctl border border-black/10 p-2.5 text-left dark:border-white/15 md:h-auto md:basis-0 md:p-3">
          <span className="t-label w-full truncate">{s.name}</span>
          <span className="t-micro flex items-center gap-1 font-mono uppercase opacity-80"><span>{done === i ? 'Copied' : s.hex}</span><HugeiconsIcon icon={done === i ? Tick02Icon : Copy01Icon} size={12} strokeWidth={2} className={cn('transition-opacity duration-150', hot === i || done === i ? 'opacity-100' : 'opacity-0')} /></span>
        </motion.button>
      ))}
      <span role="status" className="sr-only">{done >= 0 ? `${swatches[done].hex} copied` : ''}</span>
    </div>
  )
}

/** A page that scrolls itself, the way a person would: it rests on a part, then moves on. */
const places = (page: WalkPage, W: number, H: number) => {
  let y = 0; const out: { y: number; part: number }[] = []
  const all = page.parts.map(([k]) => (dims(k)[1] * W) / dims(k)[0]), end = all.reduce((a, b) => a + b, 0) - H
  all.forEach((h, part) => { for (const t of h > H * 1.3 ? [y, y + h - H] : [y]) { const v = Math.max(0, Math.min(end, t)); if (!out.length || v - out[out.length - 1].y > H * 0.3) out.push({ y: v, part }) } y += h })
  return out
}
export function Drift({ page, className, rest = 1500, after = 0, held: hold }: { page: WalkPage; className?: string; /** how long it stays on a part */ rest?: number; /** how long it waits before the first move */ after?: number; /** paused from outside: then it has no button of its own */ held?: boolean }) {
  const view = React.useRef<HTMLDivElement>(null), calm = useCalm(), y = useMotionValue(0)
  const near = useInView(view, { margin: '0px 0px -15% 0px' }), [own, setHeld] = React.useState(false), [far, setFar] = React.useState(2), held = hold ?? own
  const at = React.useRef(0), run = near && !held && !calm
  React.useEffect(() => {
    if (!run) return
    let on = true, t = 0, ctl: AnimationPlaybackControls | undefined
    const go = async () => {
      if (after) { await new Promise((r) => { t = window.setTimeout(r, after) }); if (!on) return }
      while (on) {
        await new Promise((r) => { t = window.setTimeout(r, rest) }); if (!on) return
        const v = view.current; if (!v) return
        const stops = places(page, v.clientWidth, v.clientHeight), n = (at.current + 1) % stops.length
        setFar((f) => Math.max(f, stops[n].part + 2))
        const d = Math.abs(stops[n].y + y.get())
        ctl = animate(y, -stops[n].y, { duration: n ? Math.min(1.7, 0.8 + d / 1500) : 1.6, ease: [0.65, 0, 0.2, 1] })
        await ctl; if (!on) return
        at.current = n
      }
    }
    go(); return () => { on = false; clearTimeout(t); ctl?.stop() }
  }, [run, page, y, rest, after])
  return (
    <div ref={view} className={cn('group/v relative overflow-hidden', className)} style={{ background: page.dark ? '#0d0d0f' : '#fff' }}>
      <motion.div role="img" aria-label={`The ${page.tab} page, scrolling`} style={{ y }} className="will-change-transform">
        {page.parts.map(([k], i) => { const [w, h] = dims(k); return i <= far ? <img key={k} src={shot(k).src} alt="" width={w} height={h} decoding="async" fetchPriority={i ? 'auto' : 'high'} draggable={false} className="block h-auto w-full" /> : <span key={k} className="block w-full" style={{ aspectRatio: `${w} / ${h}` }} /> })}
      </motion.div>
      {!calm && hold === undefined && <button type="button" aria-label={held ? 'Let the page scroll' : 'Pause the page'} onClick={() => setHeld((h) => !h)} className="press absolute bottom-3 right-3 z-[2] grid size-8 place-items-center rounded-full bg-black/55 text-white opacity-0 backdrop-blur-md transition-opacity duration-150 focus-visible:opacity-100 group-hover/v:opacity-100 max-md:opacity-80"><HugeiconsIcon icon={held ? PlayIcon : PauseIcon} size={14} strokeWidth={2} /></button>}
    </div>
  )
}

/** Three pages side by side, scrolling in turns: one moves while the others rest. */
export function Trio({ pages, className }: { pages: WalkPage[]; className?: string }) {
  const [held, setHeld] = React.useState(false), calm = useCalm()
  return (
    <div className={cn('group/t relative grid h-[84vw] max-h-[78svh] grid-cols-2 grid-rows-1 gap-3 px-3 md:h-[46vw] md:grid-cols-3 md:gap-6 md:px-10 lg:h-[640px] lg:px-16', className)}>
      {pages.map((p, i) => (
        <div key={p.tab} className={cn('min-h-0 overflow-hidden rounded-t-tile border border-b-0 shadow-[0_20px_50px_-20px_rgb(20_20_60/.35)]', p.dark ? 'border-white/12' : 'border-black/10', i === 1 ? 'mt-3 md:mt-8' : 'mt-8 md:mt-16', i === 2 && 'max-md:hidden')}>
          <Drift page={p} held={held} rest={3300} after={i * 1500} className="h-full" />
        </div>
      ))}
      {!calm && <button type="button" aria-label={held ? 'Let the pages scroll' : 'Pause the pages'} onClick={() => setHeld((h) => !h)} className="press absolute bottom-3 right-3 z-[2] grid size-8 place-items-center rounded-full bg-black/55 text-white opacity-0 backdrop-blur-md transition-opacity duration-150 focus-visible:opacity-100 group-hover/t:opacity-100 max-md:opacity-80"><HugeiconsIcon icon={held ? PlayIcon : PauseIcon} size={14} strokeWidth={2} /></button>}
    </div>
  )
}
