import * as React from 'react'
import { motion } from 'motion/react'
import { Rail, Reveal, RevealItem, AButton, asset } from '@/components/primitives'
import { Footer } from '@/sections/Closing'
import { LiquidReel } from '@/components/LiquidReel'
import { BlurShot } from '@/components/Showcase'
import { navigate, href } from '@/lib/route'
import { caseOf, NEXT, type Case, type Section } from '@/lib/cases'
import { cn } from '@/lib/utils'

/* One template for every case study after Apptics, in the same shape:
   hero and facts with three fanned covers, overview, the WebGL showreel,
   the problem, one coloured canvas per deliverable, close ups, results,
   one line on what we learned, and the next project. */

const ease = [0.22, 1, 0.36, 1] as const
const shadow = 'shadow-[0_24px_50px_-24px_rgb(0_0_0/.5)]'

function Label({ children, className }: { children: React.ReactNode; className?: string }) {
  return <p className={cn('font-mono text-[12px] uppercase tracking-[1.4px] text-muted', className)}>{children}</p>
}
const Title = ({ t }: { t: [string, string] }) => <>{t[0]}<span className="hl">{t[1]}</span></>

/** A browser window holding the whole page. Hover and it scrolls itself; scroll or leave and it stops. */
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
    <div className={cn('overflow-hidden rounded-[14px] shadow-[0_40px_80px_-30px_rgb(0_0_0/.55)]', dark ? 'bg-[#1a1a1d] ring-1 ring-white/10' : 'bg-white ring-1 ring-black/5')}>
      <div className={cn('flex h-8 items-center gap-1.5 px-3', dark ? 'border-b border-white/10' : 'border-b border-black/5')}>
        {[0, 1, 2].map((k) => <i key={k} className={cn('size-2.5 rounded-full', dark ? 'bg-white/20' : 'bg-black/15')} />)}
        <span className={cn('mx-auto text-[11px]', dark ? 'text-white/50' : 'text-black/45')}>{name}</span>
        <span className="w-[34px]" />
      </div>
      <div ref={box} onPointerEnter={play} onPointerLeave={stop} onWheel={stop} onTouchStart={stop} className="h-[420px] overflow-y-auto overscroll-contain [scrollbar-width:none] md:h-[600px]">
        <img src={src} alt={`${name}: the full page`} loading="lazy" decoding="async" className="block w-full" />
      </div>
    </div>
  )
}

/** Label, title and two lines above a deliverable's canvas. */
function Head({ s, i }: { s: Section; i: number }) {
  return (
    <Reveal className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between md:gap-10" stagger={0.07}>
      <div>
        <RevealItem className="flex items-center gap-3"><span className="font-mono text-[13px] text-muted">{String(i + 1).padStart(2, '0')}</span><span className="h-px w-8 bg-line-2" /><span className="text-[14px] font-medium text-ink-2">{s.label}</span></RevealItem>
        <RevealItem as="h2" className="mt-3 max-w-[22ch] text-[clamp(26px,3vw,40px)] font-semibold leading-[1.05] tracking-[-0.045em] text-balance"><Title t={s.title} /></RevealItem>
      </div>
      <RevealItem as="p" className="max-w-[40ch] text-[15.5px] leading-[1.6] text-muted md:text-right">{s.body}</RevealItem>
    </Reveal>
  )
}

function Canvas({ bg, children, className }: { bg: string; children: React.ReactNode; className?: string }) {
  return (
    <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-10%' }} transition={{ duration: 1, ease }}
      className={cn('mt-8 overflow-hidden rounded-[28px] p-3 md:p-10', className)} style={{ background: bg }}>{children}</motion.div>
  )
}

function SectionView({ s, i }: { s: Section; i: number }) {
  return (
    <Rail id={s.id} inner="px-5 py-12 md:px-12 md:py-16">
      <Head s={s} i={i} />
      {s.kind === 'page' && (
        <Canvas bg={s.canvas}>
          <div className="grid items-center gap-3 md:grid-cols-[1fr_2.3fr_1fr] md:gap-6">
            <div className="hidden flex-col gap-6 md:flex">
              <BlurShot shot={s.side[0]} className={cn('aspect-[4/5] rounded-[14px]', shadow)} />
              <BlurShot shot={s.side[1]} delay={0.1} className={cn('aspect-[4/3] rounded-[14px]', shadow)} />
            </div>
            <PageFrame src={s.page} name={s.name} dark={s.dark} />
            <div className="hidden flex-col gap-6 md:flex">
              <BlurShot shot={s.side[2]} delay={0.05} className={cn('aspect-[4/3] rounded-[14px]', shadow)} />
              <BlurShot shot={s.side[3]} delay={0.15} className={cn('aspect-[4/5] rounded-[14px]', shadow)} />
            </div>
            <div className="grid grid-cols-2 gap-3 md:hidden">
              {s.side.slice(0, 2).map((src) => <BlurShot key={src} shot={src} className="aspect-[4/3] rounded-[12px]" />)}
            </div>
          </div>
          {s.live && <a href={s.live} target="_blank" rel="noreferrer" className={cn('mx-auto mt-6 flex w-fit items-center gap-2 rounded-full px-4 py-2 text-[13.5px] font-medium backdrop-blur', s.dark ? 'bg-white/10 text-white' : 'bg-black/5 text-black')}>See it live <span aria-hidden>↗</span></a>}
        </Canvas>
      )}
      {s.kind === 'gallery' && (
        <Canvas bg={s.canvas}>
          <div className={cn('grid gap-3 md:gap-6', s.cols === 3 ? 'grid-cols-2 md:grid-cols-3' : 'md:grid-cols-2')}>
            {s.images.map((im, k) => (
              <BlurShot key={im.src + k} shot={im.src} alt={im.alt} delay={(k % 3) * 0.07}
                className={cn('rounded-[14px]', shadow, im.wide && (s.cols === 3 ? 'col-span-2 md:col-span-3' : 'md:col-span-2'))}
                imgClass="h-auto object-contain" />
            ))}
          </div>
        </Canvas>
      )}
      {s.kind === 'compare' && (
        <Canvas bg={s.canvas}>
          <div className="grid gap-4 md:gap-8">
            {([['Before', s.before], ['After', s.after]] as const).map(([l, src], k) => (
              <div key={l}>
                <span className={cn('mb-3 inline-block rounded-full px-3 py-1 text-[12.5px] font-medium', k ? 'bg-ink text-paper' : 'bg-black/10 text-black')}>{l}</span>
                <BlurShot shot={src} alt={`App Store screenshots, ${l.toLowerCase()}`} delay={k * 0.1} className={cn('rounded-[14px]', shadow)} imgClass="h-auto object-contain" />
              </div>
            ))}
          </div>
        </Canvas>
      )}
    </Rail>
  )
}

function Overview({ c }: { c: Case }) {
  const card = 'rounded-[18px] border border-line bg-card'
  const left = c.stats ? (
    <Reveal className="grid gap-3" stagger={0.08}>
      {c.stats.map(([n, l]) => (
        <RevealItem key={l} className={cn(card, 'px-6 py-5')}>
          <p className="text-[clamp(30px,3vw,40px)] font-semibold leading-none tracking-[-0.05em]">{n}</p>
          <p className="mt-2 text-[14.5px] text-muted">{l}</p>
        </RevealItem>
      ))}
    </Reveal>
  ) : (
    <Reveal className="grid gap-3" stagger={0.08}>
      {([[c.why ? "Why we picked it" : "About", c.why ?? c.about ?? ""]] as const).map(([l, t]) => (
        <RevealItem key={l} className={cn(card, 'flex flex-col gap-4 p-7')}><Label>{l}</Label><p className="text-[clamp(18px,1.6vw,22px)] font-medium leading-[1.4] tracking-[-0.02em]">{t}</p></RevealItem>
      ))}
    </Reveal>
  )
  const right = c.quote ? (
    <Reveal>
      <RevealItem className={cn(card, 'flex h-full flex-col justify-between gap-8 p-7')}>
        <span className="block h-6 w-[110px] bg-ink" style={{ WebkitMaskImage: `url(${asset(`svg/${c.quote.logo}`)})`, maskImage: `url(${asset(`svg/${c.quote.logo}`)})`, WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat', WebkitMaskSize: 'contain', maskSize: 'contain' }} />
        <p className="text-[clamp(19px,1.8vw,24px)] font-medium leading-[1.35] tracking-[-0.025em]">“{c.quote.text}”</p>
        <div>
          <span className="mb-5 block h-0.5 w-12 bg-ink" />
          <div className="flex items-center gap-3">
            <img src={asset(`images/${c.quote.avatar}`)} alt="" className="size-11 rounded-[8px] object-cover" />
            <span><span className="block text-[15px] font-medium">{c.quote.name}</span><span className="block text-[13.5px] text-muted">{c.quote.role}</span></span>
          </div>
        </div>
      </RevealItem>
    </Reveal>
  ) : c.opportunity ? (
    <Reveal>
      <RevealItem className="flex h-full flex-col justify-between gap-8 rounded-[18px] bg-ink p-7 text-paper">
        <Label className="text-paper/60">The opportunity</Label>
        <p className="text-[clamp(19px,1.8vw,24px)] font-medium leading-[1.35] tracking-[-0.025em]">{c.opportunity}</p>
      </RevealItem>
    </Reveal>
  ) : null
  return (
    <Rail inner="px-5 py-14 md:px-12 md:py-20">
      <div className="grid gap-3 md:grid-cols-2">{left}{right}</div>
    </Rail>
  )
}

export function CaseStudy({ slug }: { slug: string }) {
  const c = caseOf(slug)!
  React.useEffect(() => { document.title = `${c.name}: ${c.title.join('')} · Aaroh` }, [c])
  const back = (e: React.MouseEvent) => { e.preventDefault(); navigate('/', { x: e.clientX, y: e.clientY }, '#work') }
  const next = NEXT[c.next]
  const toNext = (e: React.MouseEvent) => { e.preventDefault(); navigate(`/work/${c.next}`, { x: e.clientX, y: e.clientY }) }

  return (
    <main key={slug} className="overflow-x-clip pt-[72px]">
      {/* ---------------- Hero ---------------- */}
      <Rail id="top" lazy={false} rulers={false} inner="px-5 pb-12 pt-14 md:px-12 md:pb-16 md:pt-20">
        <Reveal className="flex flex-col items-start" stagger={0.07}>
          <RevealItem><a href={href('/')} onClick={back} className="group inline-flex items-center gap-2 text-[14px] text-muted transition-colors hover:text-ink"><span className="transition-transform group-hover:-translate-x-0.5">←</span> All work</a></RevealItem>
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
        <div className="relative mt-6 overflow-hidden rounded-[24px] bg-paper-2 px-4 pt-10 md:px-10 md:pt-16">
          <div className="relative mx-auto grid max-w-[1100px] grid-cols-[1fr_1.25fr_1fr] items-end gap-3 md:gap-6">
            {c.covers.map((src, i) => (
              <motion.img key={src + i} src={src} alt="" initial={{ y: 120, opacity: 0, rotate: 0 }} animate={{ y: i === 1 ? 0 : 40, opacity: 1, rotate: [-5, 0, 5][i] }} transition={{ duration: 1.2, ease, delay: 0.3 + i * 0.1 }}
                className={cn('aspect-[1200/760] w-full rounded-t-[14px] object-cover object-top shadow-[0_30px_60px_-24px_rgb(0_0_0/.45)]', i === 1 && 'z-[1]')} />
            ))}
          </div>
        </div>
      </Rail>

      <Overview c={c} />

      {/* ---------------- Showreel ---------------- */}
      <Rail id="reel" inner="pt-14 pb-10 md:pt-20 md:pb-14">
        <Reveal className="flex items-end justify-between gap-6 px-5 md:px-12">
          <RevealItem><Label>Showreel</Label><p className="mt-3 text-[clamp(26px,3vw,40px)] font-semibold tracking-[-0.045em]">{c.name}, <span className="hl">up close.</span></p></RevealItem>
          <RevealItem as="p" className="hidden text-[14px] text-muted md:block">Drag a row to throw it</RevealItem>
        </Reveal>
        <LiquidReel shots={c.reel} className="relative mt-4 h-[400px] w-full select-none md:h-[640px]" />
      </Rail>

      {/* ---------------- Challenge ---------------- */}
      {c.challenge && (
        <Rail id="challenge" inner="px-5 py-16 md:px-12 md:py-20">
          <div className="grid gap-10 md:grid-cols-[1fr_1.5fr] md:gap-16">
            <Reveal className="flex flex-col gap-4">
              <RevealItem><Label>{c.challenge.label}</Label></RevealItem>
              <RevealItem as="p" className="text-[17px] leading-[1.6] text-muted">{c.challenge.intro}</RevealItem>
              {c.opportunity && c.quote && <RevealItem as="p" className="text-[15px] leading-[1.6] text-ink-2">{c.opportunity}</RevealItem>}
            </Reveal>
            <Reveal className="flex flex-col" stagger={0.08}>
              {c.challenge.items.map(([t, b], i) => (
                <RevealItem key={t} className="flex gap-5 border-t border-line py-5">
                  <span className="w-7 shrink-0 font-mono text-[13px] text-muted">0{i + 1}</span>
                  <span><span className="block text-[clamp(20px,2vw,26px)] font-semibold tracking-[-0.035em]">{t}</span><span className="mt-1 block text-[15px] leading-[1.6] text-muted">{b}</span></span>
                </RevealItem>
              ))}
            </Reveal>
          </div>
        </Rail>
      )}

      {/* ---------------- Deliverables ---------------- */}
      {c.sections.map((s, i) => <SectionView key={s.id} s={s} i={i} />)}

      {/* ---------------- Close up ---------------- */}
      <Rail id="details" inner="px-5 py-16 md:px-12 md:py-20">
        <Reveal className="flex items-end justify-between gap-6" stagger={0.07}>
          <RevealItem><Label>Close up</Label></RevealItem>
          <RevealItem as="p" className="hidden text-[14px] text-muted md:block">Details from the work</RevealItem>
        </Reveal>
        <div className="mt-8 columns-2 gap-3 md:columns-3 [&>*]:mb-3">
          {c.details.map((src, i) => (
            <BlurShot key={src + i} shot={src} delay={(i % 3) * 0.07} className={cn('break-inside-avoid rounded-[14px] border border-line', ['aspect-[4/5]', 'aspect-[16/10]', 'aspect-square'][i % 3])} />
          ))}
        </div>
      </Rail>

      {/* ---------------- Results ---------------- */}
      <Rail id="results" inner="px-5 py-14 md:px-12 md:py-20">
        <div className="grid gap-8 md:grid-cols-[1fr_1.6fr] md:gap-16">
          <Reveal><RevealItem><Label>{c.results.label}</Label></RevealItem></Reveal>
          <Reveal className="flex flex-col items-start gap-6" stagger={0.08}>
            <RevealItem as="p" className="text-[clamp(20px,2.2vw,28px)] font-medium leading-[1.35] tracking-[-0.03em] text-balance">{c.results.body}</RevealItem>
            {c.results.note && <RevealItem as="p" className="text-[14px] text-muted">{c.results.note}</RevealItem>}
            {c.disclaimer && <RevealItem as="p" className="rounded-[12px] border border-dashed border-line-2 px-4 py-3 text-[13.5px] text-muted">{c.disclaimer}</RevealItem>}
            {c.live && <RevealItem><a href={c.live} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-[14.5px] font-medium text-ink underline-offset-4 hover:underline">Visit the live site <span aria-hidden>↗</span></a></RevealItem>}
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

      {/* ---------------- Next ---------------- */}
      <Rail id="next" inner="p-3 md:p-4">
        <div className="grid gap-3 md:grid-cols-[1fr_1.4fr]">
          <a href={href(`/work/${c.next}`)} onClick={toNext} className="group relative flex min-h-[300px] flex-col justify-between overflow-hidden rounded-[22px] bg-paper-2 p-7">
            <img src={next.cover} alt="" loading="lazy" className="absolute inset-0 size-full object-cover object-top opacity-25 transition-[opacity,transform] duration-700 group-hover:scale-[1.03] group-hover:opacity-40" />
            <Label className="relative">Next project</Label>
            <div className="relative">
              <p className="text-[26px] font-semibold tracking-[-0.04em]">{next.name} <span className="inline-block transition-transform group-hover:translate-x-1">→</span></p>
              <p className="mt-1 max-w-[38ch] text-[15px] text-ink-2">{next.desc}</p>
            </div>
          </a>
          <div className="flex flex-col items-start justify-between gap-10 rounded-[22px] bg-ink p-7 text-paper md:p-10">
            <p className="max-w-[16ch] text-[clamp(30px,3.6vw,46px)] font-semibold leading-[1.02] tracking-[-0.05em]">Want work like this for your startup?</p>
            <AButton kind="orange" label="Book A Call" onClick={() => navigate('/book')} />
          </div>
        </div>
      </Rail>
      <Footer />
    </main>
  )
}
