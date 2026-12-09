import * as React from 'react'
import { motion, useScroll, useTransform, useMotionValue, useSpring, type MotionValue } from 'motion/react'
import { Rail, Reveal, RevealItem, AButton, asset } from '@/components/primitives'
import { Footer } from '@/sections/Closing'
import { LiquidReel } from '@/components/LiquidReel'
import { LiquidImage } from '@/components/LiquidImage'
import { navigate, href } from '@/lib/route'
import { caseOf, type Case, type Section, type Media } from '@/lib/cases'
import { sfx } from '@/lib/sfx'
import { cn } from '@/lib/utils'

/* One template for every case study: the outcome and facts, then straight
   into the work (the WebGL reel), the client's words, the problem, one
   section per deliverable in a mix of layouts, results, one line on what we
   learned, and the next case. Images and loops keep their own shape, so
   nothing is cropped. */

const ease = [0.22, 1, 0.36, 1] as const
const shadow = 'shadow-[0_24px_50px_-24px_rgb(0_0_0/.5)]'

function Label({ children, className }: { children: React.ReactNode; className?: string }) {
  return <p className={cn('text-[13.5px] font-medium text-muted', className)}>{children}</p>
}
const Title = ({ t }: { t: [string, string] }) => <>{t[0]}<span className="hl">{t[1]}</span></>

/** Plays a loop only while it is on screen. */
function useOnScreenPlay() {
  const v = React.useRef<HTMLVideoElement>(null)
  React.useEffect(() => {
    const el = v.current; if (!el) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) el.play().catch(() => {}); else el.pause() }, { rootMargin: '120px' })
    io.observe(el); return () => io.disconnect()
  }, [])
  return v
}

/** A picture or a loop, in its own shape. Fades in from a blur. */
function Piece({ m, className, delay = 0 }: { m: Media; className?: string; delay?: number }) {
  const v = useOnScreenPlay()
  const media = m.video
    ? <video ref={v} src={m.src} poster={m.poster} muted loop playsInline preload="metadata" aria-label={m.alt} className="block size-full object-contain" />
    : <img src={m.src} alt={m.alt ?? ''} loading="lazy" decoding="async" draggable={false} className="block size-full object-contain" />
  return (
    <motion.div className={cn('overflow-hidden', className)} style={{ aspectRatio: String(m.r) }}
      initial={{ opacity: 0, filter: 'blur(14px)', scale: 1.03, y: 24 }} whileInView={{ opacity: 1, filter: 'blur(0px)', scale: 1, y: 0 }}
      viewport={{ once: true, margin: '-6% 0px' }} transition={{ duration: 0.9, ease, delay }}>{media}</motion.div>
  )
}

/** Browser chrome around a page or a page video. */
function Browser({ name, dark, children }: { name: string; dark?: boolean; children: React.ReactNode }) {
  return (
    <div className={cn('overflow-hidden rounded-[14px] shadow-[0_40px_80px_-30px_rgb(0_0_0/.55)]', dark ? 'bg-[#1a1a1d] ring-1 ring-white/10' : 'bg-white ring-1 ring-black/5')}>
      <div className={cn('flex h-8 items-center gap-1.5 px-3', dark ? 'border-b border-white/10' : 'border-b border-black/5')}>
        {[0, 1, 2].map((k) => <i key={k} className={cn('size-2.5 rounded-full', dark ? 'bg-white/20' : 'bg-black/15')} />)}
        <span className={cn('mx-auto text-[11px]', dark ? 'text-white/50' : 'text-black/45')}>{name}</span>
        <span className="w-[34px]" />
      </div>
      {children}
    </div>
  )
}

/** The whole page in a window. Hover and it scrolls itself; scroll or leave and it stops. */
function PageFrame({ src, name, dark }: { src: string; name: string; dark?: boolean }) {
  const box = React.useRef<HTMLDivElement>(null)
  const raf = React.useRef(0)
  const stop = () => { cancelAnimationFrame(raf.current); raf.current = 0 }
  const play = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || raf.current) return
    const el = box.current!
    const step = () => { el.scrollTop += 2.4; if (el.scrollTop + el.clientHeight < el.scrollHeight - 1) raf.current = requestAnimationFrame(step); else raf.current = 0 }
    raf.current = requestAnimationFrame(step)
  }
  React.useEffect(() => stop, [])
  return (
    <Browser name={name} dark={dark}>
      <div ref={box} onPointerEnter={play} onPointerLeave={stop} onWheel={stop} onTouchStart={stop} className="h-[420px] overflow-y-auto overscroll-contain [scrollbar-width:none] md:h-[600px]">
        <img src={src} alt={`${name}: the full page`} loading="lazy" decoding="async" className="block w-full" />
      </div>
    </Browser>
  )
}

/** Number, label, title and two lines above a deliverable. */
function Head({ s, i, stacked }: { s: Section; i: number; stacked?: boolean }) {
  return (
    <Reveal className={cn('flex flex-col gap-4', !stacked && 'md:flex-row md:items-end md:justify-between md:gap-10')} stagger={0.07}>
      <div>
        <RevealItem className="flex items-center gap-3"><span className="text-[13.5px] font-medium tabular-nums text-orange">{String(i + 1).padStart(2, '0')}</span><span className="h-px w-8 bg-line-2" /><span className="text-[14px] font-medium text-ink-2">{s.label}</span></RevealItem>
        <RevealItem as="h2" className="mt-3 max-w-[22ch] text-[clamp(26px,3vw,40px)] font-semibold leading-[1.05] tracking-[-0.045em] text-balance"><Title t={s.title} /></RevealItem>
      </div>
      <RevealItem as="p" className={cn('max-w-[42ch] text-[15.5px] leading-[1.6] text-muted', !stacked && 'md:text-right')}>{s.body}</RevealItem>
    </Reveal>
  )
}

function Canvas({ bg, children, className }: { bg: string; children: React.ReactNode; className?: string }) {
  return (
    <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-10%' }} transition={{ duration: 1, ease }}
      className={cn('mt-8 overflow-hidden rounded-[28px] p-3 md:p-10', className)} style={{ background: bg }}>{children}</motion.div>
  )
}

/** Rows of work sliding past in opposite directions; hover pauses them. */
function TickerRows({ rows }: { rows: Media[][] }) {
  return (
    <div className="mq flex flex-col gap-3 py-3 md:gap-5 md:py-10">
      {rows.map((row, r) => (
        <div key={r} className="overflow-hidden">
          <div className={cn('mq-row flex w-max gap-3 md:gap-5', r % 2 === 1 && 'mq-row--rev')} style={{ ['--d' as string]: `${50 + r * 10}s` }}>
            {[...row, ...row].map((m, k) => (
              <div key={k} className="h-[180px] shrink-0 overflow-hidden rounded-[14px] shadow-[0_18px_36px_-20px_rgb(0_0_0/.55)] md:h-[300px]" style={{ aspectRatio: String(m.r) }}>
                {m.video ? <TickerVideo m={m} /> : <img src={m.src} alt="" loading="lazy" decoding="async" draggable={false} className="size-full object-cover" />}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
function TickerVideo({ m }: { m: Media }) {
  const v = useOnScreenPlay()
  return <video ref={v} src={m.src} poster={m.poster} muted loop playsInline preload="none" className="size-full object-cover" />
}

function SectionView({ s, i }: { s: Section; i: number }) {
  if (s.kind === 'stack') {
    return (
      <Rail id={s.id} inner="px-5 py-12 md:px-12 md:py-20">
        <div className="grid gap-8 md:grid-cols-[0.85fr_1.5fr] md:gap-14">
          <div className="md:sticky md:top-28 md:self-start"><Head s={s} i={i} stacked /></div>
          <div className="flex flex-col gap-4 md:gap-6">
            {s.media.map((m, k) => <Piece key={m.src + k} m={m} delay={k * 0.05} className={cn('rounded-[18px] bg-paper-2', shadow)} />)}
          </div>
        </div>
      </Rail>
    )
  }
  return (
    <Rail id={s.id} inner="px-5 py-12 md:px-12 md:py-16">
      <Head s={s} i={i} />
      {s.kind === 'page' && (
        <Canvas bg={s.canvas}>
          <div className="grid items-center gap-3 md:grid-cols-[1fr_2.3fr_1fr] md:gap-6">
            <div className="hidden flex-col gap-6 md:flex">{s.side.slice(0, 2).map((m, k) => <Piece key={k} m={m} delay={k * 0.1} className={cn('rounded-[14px]', shadow)} />)}</div>
            <PageFrame src={s.page} name={s.name} dark={s.dark} />
            <div className="hidden flex-col gap-6 md:flex">{s.side.slice(2, 4).map((m, k) => <Piece key={k} m={m} delay={0.05 + k * 0.1} className={cn('rounded-[14px]', shadow)} />)}</div>
            <div className="grid grid-cols-2 gap-3 md:hidden">{s.side.slice(0, 2).map((m, k) => <Piece key={k} m={m} className="rounded-[12px]" />)}</div>
          </div>
          {s.live && <a href={s.live} target="_blank" rel="noreferrer" className={cn('mx-auto mt-6 flex w-fit items-center gap-2 rounded-full px-4 py-2 text-[13.5px] font-medium backdrop-blur', s.dark ? 'bg-white/10 text-white' : 'bg-black/5 text-black')}>See it live <span aria-hidden>↗</span></a>}
        </Canvas>
      )}
      {s.kind === 'video' && (
        <Canvas bg={s.canvas}>
          <div className="mx-auto max-w-[1100px]">
            {s.name ? <Browser name={s.name} dark={s.dark}><Piece m={s.media} /></Browser> : <Piece m={s.media} className={cn('rounded-[16px]', shadow)} />}
          </div>
        </Canvas>
      )}
      {s.kind === 'ticker' && <Canvas bg={s.canvas} className="px-0 md:px-0"><TickerRows rows={s.rows} /></Canvas>}
      {s.kind === 'gallery' && (
        <Canvas bg={s.canvas}>
          <div className={cn('grid items-start gap-3 md:gap-6', s.cols === 3 ? 'grid-cols-2 md:grid-cols-3' : 'md:grid-cols-2')}>
            {s.media.map((m, k) => (
              <Piece key={m.src + k} m={m} delay={(k % 3) * 0.07}
                className={cn('rounded-[14px]', shadow, s.wideFirst && k === 0 && (s.cols === 3 ? 'col-span-2 md:col-span-3' : 'md:col-span-2'))} />
            ))}
          </div>
        </Canvas>
      )}
      {s.kind === 'compare' && (
        <Canvas bg={s.canvas}>
          <div className="grid gap-6 md:gap-10">
            {([['Before', s.before], ['After', s.after]] as const).map(([l, m], k) => (
              <div key={l}>
                <span className={cn('mb-3 inline-block rounded-full px-3 py-1 text-[12.5px] font-medium', k ? 'bg-black text-white' : 'bg-black/10 text-black')}>{l}</span>
                <Piece m={m} delay={k * 0.1} className={cn('rounded-[14px]', shadow)} />
              </div>
            ))}
          </div>
        </Canvas>
      )}
    </Rail>
  )
}

/* ---------------- In their words: the testimonial, front and centre ---------------- */
function Word({ w, p, from, to }: { w: string; p: MotionValue<number>; from: number; to: number }) {
  const o = useTransform(p, [from, to], [0.16, 1])
  const y = useTransform(p, [from, to], [6, 0])
  return <motion.span style={{ opacity: o, y }} className="inline-block">{w}&nbsp;</motion.span>
}
function Words({ c }: { c: Case }) {
  const q = c.quote!
  const ref = React.useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'center 0.5'] })
  const words = `“${q.text}”`.split(' ')
  const mx = useMotionValue(50), my = useMotionValue(30)
  const sx = useSpring(mx, { stiffness: 120, damping: 20 }), sy = useSpring(my, { stiffness: 120, damping: 20 })
  const glow = useTransform(() => `radial-gradient(520px circle at ${sx.get()}% ${sy.get()}%, rgb(255 110 40 / .22), transparent 60%)`)
  const tx = useTransform(sx, [0, 100], [-6, 6]), ty = useTransform(sy, [0, 100], [-4, 4])
  const mask = `url(${asset(`svg/${q.logo}`)})`
  return (
    <Rail id="words" inner="p-3 md:p-4">
      <div ref={ref} onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); mx.set(((e.clientX - r.left) / r.width) * 100); my.set(((e.clientY - r.top) / r.height) * 100) }}
        className="relative overflow-hidden rounded-[28px] bg-[#111113] px-6 py-12 text-[#f2f2f2] md:px-16 md:py-20">
        <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: glow }} />
        <motion.span aria-hidden="true" initial={{ scale: 0.4, rotate: -20, opacity: 0 }} whileInView={{ scale: 1, rotate: 0, opacity: 1 }} viewport={{ once: true }} transition={{ type: 'spring', duration: 0.9, bounce: 0.35 }}
          className="pointer-events-none absolute -top-10 right-6 select-none text-[220px] leading-none text-orange md:right-14 md:text-[320px]" style={{ fontFamily: 'Georgia, serif' }}>”</motion.span>
        <div className="relative flex items-center justify-between gap-4">
          <span className="block h-6 w-[110px] bg-white" style={{ WebkitMaskImage: mask, maskImage: mask, WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat', WebkitMaskSize: 'contain', maskSize: 'contain', WebkitMaskPosition: 'left center', maskPosition: 'left center' }} />
          <span className="rounded-full border border-white/15 px-3 py-1 text-[12.5px] text-white/70">In their words</span>
        </div>
        <motion.p style={{ x: tx, y: ty }} className="relative mt-10 max-w-[30ch] text-[clamp(24px,3.3vw,48px)] font-medium leading-[1.18] tracking-[-0.035em] md:mt-14">
          {words.map((w, k) => <Word key={k} w={w} p={scrollYProgress} from={(k / words.length) * 0.85} to={(k / words.length) * 0.85 + 0.15} />)}
        </motion.p>
        <div className="relative mt-10 flex flex-wrap items-center justify-between gap-6 md:mt-14">
          <div className="flex items-center gap-4">
            <motion.img src={asset(`images/${q.avatar}`)} alt="" initial={{ scale: 0.6, opacity: 0 }} whileInView={{ scale: 1, opacity: 1 }} viewport={{ once: true }} transition={{ type: 'spring', bounce: 0.4, duration: 0.7 }}
              className="size-14 rounded-[12px] object-cover ring-2 ring-orange/70 ring-offset-4 ring-offset-[#111113]" />
            <span><span className="block text-[17px] font-medium">{q.name}</span><span className="block text-[14px] text-white/60">{q.role}</span></span>
          </div>
          <div className="flex gap-1" role="img" aria-label="5 out of 5">
            {[0, 1, 2, 3, 4].map((k) => (
              <motion.svg key={k} viewBox="0 0 20 20" className="size-6 text-orange" initial={{ scale: 0, rotate: -60 }} whileInView={{ scale: 1, rotate: 0 }} viewport={{ once: true }} transition={{ type: 'spring', bounce: 0.5, duration: 0.6, delay: 0.3 + k * 0.08 }}>
                <path fill="currentColor" d="M10 1.5l2.6 5.6 6.1.7-4.5 4.2 1.2 6L10 15l-5.4 3 1.2-6L1.3 7.8l6.1-.7z" />
              </motion.svg>
            ))}
          </div>
        </div>
        {c.stats && (
          <div className="relative mt-12 grid gap-px overflow-hidden rounded-[18px] bg-white/10 md:grid-cols-3">
            {c.stats.map(([n, l], k) => (
              <motion.div key={l} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, ease, delay: k * 0.08 }} className="bg-[#111113] px-6 py-6">
                <p className="text-[clamp(30px,3vw,42px)] font-semibold leading-none tracking-[-0.05em]">{n}</p>
                <p className="mt-2 text-[14px] text-white/60">{l}</p>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </Rail>
  )
}

/** Concepts: why we picked the company, and the opportunity we saw. */
function Why({ c }: { c: Case }) {
  return (
    <Rail id="why" inner="px-5 py-14 md:px-12 md:py-20">
      <div className="grid gap-3 md:grid-cols-2">
        <Reveal><RevealItem className="flex h-full flex-col gap-5 rounded-[22px] border border-line bg-card p-7 md:p-9"><Label>Why we picked it</Label><p className="text-[clamp(19px,1.8vw,24px)] font-medium leading-[1.4] tracking-[-0.025em]">{c.why}</p></RevealItem></Reveal>
        <Reveal><RevealItem className="flex h-full flex-col gap-5 rounded-[22px] bg-[#111113] p-7 text-[#f2f2f2] md:p-9"><Label className="text-white/60">The opportunity</Label><p className="text-[clamp(19px,1.8vw,24px)] font-medium leading-[1.4] tracking-[-0.025em]">{c.opportunity}</p></RevealItem></Reveal>
      </div>
    </Rail>
  )
}

/** The next case: a huge name and a big liquid picture; the whole panel is the link. */
function NextCase({ slug }: { slug: string }) {
  const n = caseOf(slug)!
  const [on, setOn] = React.useState(false)
  const x = useMotionValue(0), y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 400, damping: 35 }), sy = useSpring(y, { stiffness: 400, damping: 35 })
  const go = (e: React.MouseEvent) => { e.preventDefault(); sfx('whoosh'); navigate(`/work/${slug}`, { x: e.clientX, y: e.clientY }) }
  return (
    <Rail id="next" inner="px-3 pb-3 pt-14 md:px-4 md:pb-4 md:pt-20">
      <a href={href(`/work/${slug}`)} onClick={go} onPointerEnter={() => setOn(true)} onPointerLeave={() => setOn(false)}
        onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); x.set(e.clientX - r.left); y.set(e.clientY - r.top) }}
        className="group relative block md:cursor-none">
        <div className="flex items-end justify-between gap-6 px-2 md:px-8">
          <div>
            <Label>Next case study</Label>
            <p className="mt-2 text-[clamp(52px,11vw,170px)] font-semibold leading-[0.95] tracking-[-0.06em]">
              {n.name.split('').map((ch, k) => (
                <motion.span key={k} className="inline-block" animate={{ y: on ? '-0.06em' : '0em', color: on ? 'var(--orange)' : 'var(--ink)' }} transition={{ type: 'spring', duration: 0.5, bounce: 0.3, delay: k * 0.025 }}>{ch === ' ' ? ' ' : ch}</motion.span>
              ))}
            </p>
          </div>
          <p className="mb-3 hidden max-w-[34ch] text-[15px] text-muted md:block">{n.sub}</p>
        </div>
        <div className="relative mt-8 overflow-hidden rounded-[28px] bg-paper-2">
          <motion.div animate={{ scale: on ? 1.02 : 1 }} transition={{ type: 'spring', duration: 0.9, bounce: 0.1 }} className="relative aspect-[16/10] md:aspect-[21/9]">
            <LiquidImage src={n.cover} alt={n.name} active={on} className="absolute inset-0" />
          </motion.div>
          <motion.span style={{ x: sx, y: sy }} animate={{ scale: on ? 1 : 0, opacity: on ? 1 : 0 }} transition={{ type: 'spring', duration: 0.4, bounce: 0.3 }}
            className="pointer-events-none absolute left-0 top-0 z-10 -ml-16 -mt-6 hidden h-12 items-center gap-2 rounded-full bg-ink px-5 text-[14px] font-medium text-paper shadow-lg md:inline-flex">View case →</motion.span>
        </div>
      </a>
    </Rail>
  )
}

export function CaseStudy({ slug }: { slug: string }) {
  const c = caseOf(slug)!
  React.useEffect(() => { document.title = `${c.name}: ${c.title.join('')} · Aaroh` }, [c])
  const back = (e: React.MouseEvent) => { e.preventDefault(); navigate('/', { x: e.clientX, y: e.clientY }, '#work') }

  return (
    <main key={slug} className="overflow-x-clip pt-[72px]">
      {/* ---------------- Hero, then straight into the work ---------------- */}
      <Rail id="top" lazy={false} rulers={false} inner="pt-14 md:pt-20">
        <div className="px-5 md:px-12">
          <Reveal className="flex flex-col items-start" stagger={0.07}>
            <RevealItem className="flex w-full items-center justify-between gap-4">
              <a href={href('/')} onClick={back} className="group inline-flex items-center gap-2 text-[14px] text-muted transition-colors hover:text-ink"><span className="transition-transform group-hover:-translate-x-0.5">←</span> All work</a>
              {c.live && <a href={c.live} target="_blank" rel="noreferrer" className="group inline-flex h-10 items-center gap-2 rounded-full bg-ink px-4 text-[14px] font-medium text-paper transition-transform hover:-translate-y-0.5">See it live <span aria-hidden className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5">↗</span></a>}
            </RevealItem>
            <RevealItem className="mt-8 flex flex-wrap gap-2">
              {c.tags.map((t) => <span key={t} className={cn('rounded-full px-3 py-1 text-[13px]', t === c.concept ? 'bg-ink text-paper' : 'border border-line bg-card text-ink-2')}>{t}</span>)}
            </RevealItem>
            <RevealItem as="h1" className="mt-6 max-w-[18ch] text-[clamp(40px,6.2vw,84px)] font-semibold leading-[0.98] tracking-[-0.055em] text-balance"><Title t={c.title} /></RevealItem>
            <RevealItem as="p" className="mt-6 max-w-[58ch] text-[18px] leading-[1.6] text-muted text-pretty">{c.sub}</RevealItem>
          </Reveal>
          <dl className="mt-12 grid grid-cols-2 border-t border-line md:grid-cols-4">
            {c.facts.map(([k, v], i) => (
              <div key={k} className={cn('py-5 pr-4', i % 2 === 1 && 'border-l border-line pl-4', i > 0 && 'md:border-l md:border-line md:pl-5')}>
                <dt className="text-[12.5px] text-muted">{k}</dt>
                <dd className="mt-1.5 text-[15px] leading-snug text-ink">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <LiquidReel shots={c.reel} className="relative mt-2 h-[400px] w-full select-none md:h-[640px]" />
      </Rail>

      {c.quote ? <Words c={c} /> : <Why c={c} />}

      {/* ---------------- Challenge ---------------- */}
      {c.challenge && (
        <Rail id="challenge" inner="px-5 py-16 md:px-12 md:py-20">
          <div className="grid gap-10 md:grid-cols-[1fr_1.5fr] md:gap-16">
            <Reveal className="flex flex-col gap-4">
              <RevealItem><Label>{c.challenge.label}</Label></RevealItem>
              {c.about && <RevealItem as="p" className="text-[17px] font-medium leading-[1.55] text-ink">{c.about}</RevealItem>}
              <RevealItem as="p" className="text-[17px] leading-[1.6] text-muted">{c.challenge.intro}</RevealItem>
            </Reveal>
            <Reveal className="flex flex-col" stagger={0.08}>
              {c.challenge.items.map(([t, b], i) => (
                <RevealItem key={t} className="group flex gap-5 border-t border-line py-5">
                  <span className="w-7 shrink-0 text-[14px] font-medium tabular-nums text-orange">0{i + 1}</span>
                  <span><span className="block text-[clamp(20px,2vw,26px)] font-semibold tracking-[-0.035em] transition-transform duration-300 group-hover:translate-x-1">{t}</span><span className="mt-1 block text-[15px] leading-[1.6] text-muted">{b}</span></span>
                </RevealItem>
              ))}
            </Reveal>
          </div>
        </Rail>
      )}

      {/* ---------------- The work ---------------- */}
      {c.sections.map((s, i) => <SectionView key={s.id} s={s} i={i} />)}

      {/* ---------------- Results ---------------- */}
      <Rail id="results" inner="px-5 py-14 md:px-12 md:py-20">
        <div className="grid gap-8 md:grid-cols-[1fr_1.6fr] md:gap-16">
          <Reveal><RevealItem><Label>{c.results.label}</Label></RevealItem></Reveal>
          <Reveal className="flex flex-col items-start gap-6" stagger={0.08}>
            <RevealItem as="p" className="text-[clamp(20px,2.2vw,28px)] font-medium leading-[1.35] tracking-[-0.03em] text-balance">{c.results.body}</RevealItem>
            {c.results.note && <RevealItem as="p" className="text-[14px] text-muted">{c.results.note}</RevealItem>}
            {c.disclaimer && <RevealItem as="p" className="rounded-[12px] border border-dashed border-line-2 px-4 py-3 text-[13.5px] text-muted">{c.disclaimer}</RevealItem>}
          </Reveal>
        </div>
      </Rail>

      {/* ---------------- What we learned: one line ---------------- */}
      {c.learned && (
        <Rail id="learned" inner="px-5 py-8 md:px-12 md:py-10">
          <Reveal className="flex flex-col gap-2 md:flex-row md:items-baseline md:gap-10">
            <RevealItem><Label className="shrink-0">What we learned</Label></RevealItem>
            <RevealItem as="p" className="text-[16px] leading-[1.6] text-ink-2">{c.learned}</RevealItem>
          </Reveal>
        </Rail>
      )}

      <NextCase slug={c.next} />
      <Rail inner="p-3 md:p-4">
        <div className="flex flex-col items-start justify-between gap-8 rounded-[22px] bg-[#111113] p-7 text-[#f2f2f2] md:flex-row md:items-end md:p-10">
          <p className="max-w-[18ch] text-[clamp(30px,3.6vw,46px)] font-semibold leading-[1.02] tracking-[-0.05em]">Want work like this for your startup?</p>
          <AButton kind="orange" label="Book A Call" onClick={() => navigate('/book')} />
        </div>
      </Rail>
      <Footer />
    </main>
  )
}
