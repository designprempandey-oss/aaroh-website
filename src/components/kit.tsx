import * as React from 'react'
import { motion, useInView } from 'motion/react'
import { HugeiconsIcon } from '@hugeicons/react'
import { PauseIcon, PlayIcon } from '@hugeicons/core-free-icons'
import { cn } from '@/lib/utils'
import { UI } from '@/lib/motion'
import { useCalm } from '@/lib/calm'
import { Film } from '@/lib/film'

/* The kit: the parts every page is built from. If something on a page looks
   like one of these, it is one of these. The rules for using them are in
   DESIGN.md; the living version is at /system. */

export type Icon = React.ComponentProps<typeof HugeiconsIcon>['icon']

/* ------------------------------------------------------------------ Card */
/** A surface. Flat at rest: a border, no shadow. `live` cards answer the pointer with a border step. */
export function Card({ as: As = 'div', live, pad = true, className, children, ...rest }: { as?: 'div' | 'article' | 'figure' | 'li' | 'section'; live?: boolean; pad?: boolean } & React.HTMLAttributes<HTMLElement>) {
  return (
    <As {...rest} className={cn('relative rounded-card border border-line bg-card', pad && 'p-5 md:p-6', live && 'transition-colors duration-150 ease-[var(--ease-ui)] hover:border-line-2', className)} style={{ ['--hairline-plate' as string]: 'var(--card)', ...rest.style }}>
      {children}
    </As>
  )
}

/** The ground illustrations stand on: quiet, dotted, one level below a card. */
export function Stage({ className, dots = true, children, ...rest }: { dots?: boolean } & React.HTMLAttributes<HTMLDivElement>) {
  return <div {...rest} className={cn('relative overflow-hidden rounded-card border border-line bg-paper-2', dots && 'stage-dots', className)} style={{ ['--hairline-plate' as string]: 'var(--card)', ...rest.style }}>{children}</div>
}

/* ------------------------------------------------------------------ Chip */
/** A fact about the thing beside it. Never a button. */
export function Chip({ icon, tone = 'quiet', className, children }: { icon?: Icon; tone?: 'quiet' | 'ink'; className?: string; children: React.ReactNode }) {
  return (
    <span className={cn('inline-flex h-7 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-[12.5px] font-medium tracking-[-0.01em]', tone === 'ink' ? 'bg-ink text-paper' : 'bg-fill-h text-ink-2', className)}>
      {icon && <HugeiconsIcon icon={icon} size={14} strokeWidth={1.7} className={tone === 'ink' ? '' : 'text-muted'} />}{children}
    </span>
  )
}

/* -------------------------------------------------------------- IconTile */
export function IconTile({ icon, tone, size = 'md', className }: { icon: Icon; tone?: string; size?: 'sm' | 'md' | 'lg'; className?: string }) {
  const s = { sm: ['size-8 rounded-[9px]', 16], md: ['size-10 rounded-ctl', 19], lg: ['size-12 rounded-tile', 22] }[size] as [string, number]
  return (
    <span aria-hidden="true" className={cn('grid shrink-0 place-items-center', s[0], !tone && 'bg-fill-h text-ink-2', className)} style={tone ? { background: `color-mix(in oklab, ${tone} 13%, var(--card))`, color: tone } : undefined}>
      <HugeiconsIcon icon={icon} size={s[1]} strokeWidth={1.6} />
    </span>
  )
}

/* ------------------------------------------------------------------ Btn */
type Dir = 'right' | 'left' | 'up' | 'down' | 'out'
const DRAW: Record<Dir, string> = { right: 'M3 8h9.5M8.5 4l4 4-4 4', left: 'M13 8H3.5M7.5 4l-4 4 4 4', up: 'M8 13V3.5M4 7.5l4-4 4 4', down: 'M8 3v9.5M4 8.5l4 4 4-4', out: 'M4.5 11.5l7-7M5.5 4.5h6v6' }
const NUDGE: Record<Dir, string> = { right: 'group-hover/b:translate-x-[3px]', left: 'group-hover/b:-translate-x-[3px]', up: 'group-hover/b:-translate-y-[3px]', down: 'group-hover/b:translate-y-[3px]', out: 'group-hover/b:translate-x-[2px] group-hover/b:-translate-y-[2px]' }
export const Dart = ({ dir = 'right', className, size = 15 }: { dir?: Dir; className?: string; size?: number }) => (
  <svg viewBox="0 0 16 16" width={size} height={size} aria-hidden="true" className={cn('shrink-0 transition-transform duration-[230ms] ease-[var(--ease-release)]', NUDGE[dir], className)}><path d={DRAW[dir]} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
)
const BTN = {
  quiet: 'bg-fill-h text-ink hover:bg-fill-a',
  solid: 'bg-ink text-paper hover:opacity-90',
  card: 'border border-line bg-card text-ink hover:border-line-2',
  plain: 'text-muted hover:bg-fill-h hover:text-ink',
  orange: 'bg-orange text-white hover:bg-[#ff6a1f]',
} as const
export type BtnProps = {
  kind?: keyof typeof BTN; size?: 'sm' | 'md'; icon?: Icon; dir?: Dir; children?: React.ReactNode; className?: string
  href?: string; onClick?: (e: React.MouseEvent) => void; label?: string; 'data-sound'?: string; disabled?: boolean
}
/** Every small button and link. A leading icon says what it is, a trailing dart says where it goes. */
export const Btn = React.forwardRef<HTMLElement, BtnProps>(function Btn({ kind = 'quiet', size = 'md', icon, dir, children, className, href, onClick, label, disabled, ...rest }, ref) {
  const cls = cn('press group/b inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full text-[13.5px] font-medium tracking-[-0.01em]', size === 'sm' ? 'h-9' : 'h-10', children ? (size === 'sm' ? 'px-3.5' : 'px-4') : size === 'sm' ? 'w-9' : 'w-10', BTN[kind], disabled && 'pointer-events-none opacity-40', className)
  const body = <>{dir === 'left' && <Dart dir="left" />}{icon && <HugeiconsIcon icon={icon} size={16} strokeWidth={1.7} />}{children}{dir && dir !== 'left' && <Dart dir={dir} />}</>
  if (href) {
    const away = /^https?:/.test(href)
    return <a ref={ref as React.Ref<HTMLAnchorElement>} href={href} onClick={onClick} aria-label={label} className={cls} {...(away ? { target: '_blank', rel: 'noreferrer' } : null)} {...rest}>{body}{away && <span className="sr-only"> (opens in a new tab)</span>}</a>
  }
  return <button ref={ref as React.Ref<HTMLButtonElement>} type="button" onClick={onClick} aria-label={label} disabled={disabled} className={cls} {...rest}>{body}</button>
})

/* ------------------------------------------------------------------ Seg */
export type SegOption<T extends string> = { value: T; label: React.ReactNode; count?: number; icon?: Icon; name?: string }
/** One of a few. The highlight travels; arrow keys move it. */
export function Seg<T extends string>({ value, onChange, options, label, className, tone = 'fill' }: { value: T; onChange: (v: T) => void; options: readonly SegOption<T>[]; label: string; className?: string; tone?: 'fill' | 'glass' }) {
  const id = React.useId()
  const box = React.useRef<HTMLDivElement>(null)
  const key = (e: React.KeyboardEvent, i: number) => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
    if (!d) return
    e.preventDefault(); e.stopPropagation()
    const n = (i + d + options.length) % options.length
    onChange(options[n].value); (box.current?.children[n] as HTMLElement | undefined)?.focus()
  }
  /* on narrow screens the row scrolls: keep the chosen one in view */
  React.useEffect(() => {
    const el = box.current, on = el?.querySelector<HTMLElement>('[aria-checked="true"]')
    if (el && on && el.scrollWidth > el.clientWidth) el.scrollTo({ left: on.offsetLeft - el.clientWidth / 2 + on.offsetWidth / 2, behavior: 'smooth' })
  }, [value])
  return (
    <div ref={box} role="radiogroup" aria-label={label} className={cn('inline-flex max-w-full items-center gap-0.5 overflow-x-auto rounded-full p-1 [scrollbar-width:none]', tone === 'fill' ? 'bg-fill-h' : 'border border-line bg-card/80 shadow-[var(--shadow-lg)] backdrop-blur-xl', className)}>
      {options.map((o, i) => {
        const on = o.value === value
        return (
          <button key={o.value} type="button" role="radio" aria-checked={on} aria-label={o.name} tabIndex={on ? 0 : -1} onKeyDown={(e) => key(e, i)} onClick={() => onChange(o.value)}
            className={cn('press relative inline-flex h-8 shrink-0 items-center rounded-full px-3.5 text-[13px] font-medium tracking-[-0.01em]', on ? 'text-ink' : 'text-muted hover:text-ink')}>
            {on && <motion.span layoutId={id} transition={UI} aria-hidden="true" className={cn('absolute inset-0 rounded-full', tone === 'fill' ? 'bg-card shadow-[0_0_0_1px_var(--line),0_1px_2px_rgb(0_0_0/.06)]' : 'bg-fill-a')} />}
            <span className="relative inline-flex items-center gap-1.5">{o.icon && <HugeiconsIcon icon={o.icon} size={15} strokeWidth={1.7} />}{o.label}{o.count !== undefined && <span className="tnum text-[11px] opacity-80">{o.count}</span>}</span>
          </button>
        )
      })}
    </div>
  )
}

/* ------------------------------------------------------------------ Mark */
/** The phrase that matters in a paragraph: a marker stroke draws under it as it comes into view. */
export function Mark({ children }: { children: React.ReactNode }) {
  const ref = React.useRef<HTMLElement>(null)
  const on = useInView(ref, { once: true, margin: '0px 0px -18% 0px' })
  return <mark ref={ref} data-on={on ? '1' : '0'} className="marked box-decoration-clone bg-transparent font-medium text-ink">{children}</mark>
}
/** Text where *starred phrases* are marked. Keeps copy in the content files plain. */
export const rich = (text: string) => text.split(/\*([^*]+)\*/).map((t, i) => (i % 2 ? <Mark key={i}>{t}</Mark> : <React.Fragment key={i}>{t}</React.Fragment>))

/* ------------------------------------------------------------------ Media */
/** a picture or a looping video, with its width/height ratio */
export type Media = { src: string; poster?: string; video?: boolean; r: number; alt?: string; /** crop in, from the top */ zoom?: number }

/** A loop: plays only while it is on screen, and can always be paused. */
export function Loop({ m, className, fit = 'cover', control = true }: { m: Media; className?: string; fit?: 'cover' | 'contain'; control?: boolean }) {
  const c = React.useRef<HTMLCanvasElement>(null), film = React.useRef<Film | null>(null)
  const calm = useCalm()
  const [held, setHeld] = React.useState(false)
  const [playing, setPlaying] = React.useState(false), [shown, setShown] = React.useState(false)
  const stop = calm || held
  React.useEffect(() => { const f = (film.current = new Film(c.current!, m.src, setPlaying, () => setShown(true))); return () => f.end() }, [m.src])
  React.useEffect(() => {
    const f = film.current!; if (stop) { f.pause(); return }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) f.play(); else f.pause() }, { rootMargin: '60px' })
    io.observe(c.current!); return () => io.disconnect()
  }, [stop, m.src])
  const look = cn('size-full', fit === 'cover' ? 'object-cover object-top' : 'object-contain'), zoom = m.zoom ? { scale: String(m.zoom), transformOrigin: '50% 0' } : undefined
  return (
    <span className={cn('group/v relative block size-full overflow-hidden', className)}>
      {m.poster && <img src={m.poster} alt="" loading="lazy" decoding="async" draggable={false} className={cn('block', look)} style={zoom} />}
      <canvas ref={c} role="img" aria-label={m.alt} data-src={m.src} className={cn('absolute inset-0 transition-opacity duration-200', look, !shown && 'opacity-0')} style={zoom} />
      {control && (
        <button type="button" aria-label={playing ? 'Pause this video' : 'Play this video'} onClick={(e) => { e.preventDefault(); e.stopPropagation(); if (calm) { if (playing) film.current?.pause(); else film.current?.play() } else setHeld((h) => !h) }}
          className="press absolute bottom-3 right-3 z-[2] grid size-8 place-items-center rounded-full bg-black/55 text-white opacity-0 backdrop-blur-md transition-opacity duration-150 focus-visible:opacity-100 group-hover/v:opacity-100 max-md:opacity-80">
          <HugeiconsIcon icon={playing ? PauseIcon : PlayIcon} size={14} strokeWidth={2} />
        </button>
      )}
    </span>
  )
}
export const Pic = ({ m, className, fit = 'cover', eager }: { m: Media; className?: string; fit?: 'cover' | 'contain'; eager?: boolean }) => (
  <img src={m.src} alt={m.alt ?? ''} loading={eager ? 'eager' : 'lazy'} decoding="async" draggable={false} className={cn('block size-full', fit === 'cover' ? 'object-cover object-top' : 'object-contain', className)} />
)
export const Shot = ({ m, className, fit, control }: { m: Media; className?: string; fit?: 'cover' | 'contain'; control?: boolean }) => (m.video ? <Loop m={m} className={className} fit={fit} control={control} /> : <Pic m={m} className={className} fit={fit} />)

/** Browser chrome around a page, light or dark to match it. */
export function Browser({ name, dark, className, children, right }: { name: string; dark?: boolean; className?: string; children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <div className={cn('flex flex-col overflow-hidden rounded-tile border', dark ? 'border-white/12 bg-[#17171a]' : 'border-black/10 bg-white', className)}>
      <div className={cn('flex h-9 shrink-0 items-center gap-1.5 border-b px-3.5', dark ? 'border-white/10' : 'border-black/[.07]')}>
        {[0, 1, 2].map((k) => <i key={k} className={cn('size-2 rounded-full', dark ? 'bg-white/20' : 'bg-black/15')} />)}
        <span className={cn('mx-auto truncate text-[11.5px]', dark ? 'text-white/60' : 'text-black/55')}>{name}</span>
        <span className="flex w-[30px] justify-end">{right}</span>
      </div>
      <div className="relative min-h-0 flex-1">{children}</div>
    </div>
  )
}
