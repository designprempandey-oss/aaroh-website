import * as React from 'react'
import { motion, useTransform, type MotionValue } from 'motion/react'
import { HugeiconsIcon } from '@hugeicons/react'
import { PaintBoardIcon, Globe02Icon, TextIcon, Image02Icon } from '@hugeicons/core-free-icons'
import { Rail, Reveal, RevealItem, AButton, asset } from '@/components/primitives'
import { Footer } from '@/sections/Closing'
import { navigate, href } from '@/lib/route'
import { APPTICS_SHOTS, appticsShots, HOME_SHOTS } from '@/lib/shots'
import { BlurShot, TiltWall, ShotWheel, ScrollStage } from '@/components/Showcase'
import { cn } from '@/lib/utils'

/* Case study: Apptics. Design first: a showreel wall in the hero, a wheel
   of shots that turns as you scroll, every page in full with its details,
   and only as much text as it takes to follow the story. What we learned
   closes the page. */

const img = (n: string) => href(`/work/apptics/${n}.jpg`)
const ease = [0.22, 1, 0.36, 1] as const

const STATS = [
  ['7', 'Landing pages, designed and written'],
  ['1', 'Brand identity built from scratch (Stealth)'],
  ['Monthly', 'Design retainer, one partner for every launch'],
]
const DID: [string, typeof PaintBoardIcon][] = [['Landing pages', Globe02Icon], ['Copywriting', TextIcon], ['Brand identity', PaintBoardIcon], ['Social posts', Image02Icon]]

const CHALLENGES = [
  ['Seven products, one family.', 'Each page had to speak to its own buyer without Apptics looking like seven companies.'],
  ['Buyers who’ve been burned.', 'Banned ad accounts, frozen payouts, agencies that overpromised. They don’t trust easily.'],
  ['Launches kept coming.', 'New offers every few weeks, so pages had to be fast to design and easy to extend.'],
]

type Page = { slug: string; name: string; headline: string; body: string }
const PAGES: Page[] = [
  { slug: 'crm', name: 'Apptics CRM', headline: 'Your Full Stack MRR Ecommerce Engine', body: 'Subscription revenue for Shopify brands, with the math shown in numbers, not adjectives.' },
  { slug: 'payments', name: 'Apptics Payments', headline: 'Your payment processor is one bad month away from shutting you down', body: 'The most fear-led page in the set, closing on a 10-day approval and an application form.' },
  { slug: 'stealth', name: 'Apptics Stealth', headline: 'Keep your ads running. Always.', body: 'A new brand and page for replacement ad accounts: black and gold, a stealth-jet mark, calm copy.' },
  { slug: 'max', name: 'Apptics MAX', headline: 'Maximize your ROAS. Break through creative plateaus.', body: 'Objection-led and long-form, for founders who already spend heavily on ads.' },
  { slug: 'theme', name: 'Apptics Theme', headline: 'Build branded Shopify stores that convert', body: 'Three-step setup, a comparison table and a $1 trial.' },
  { slug: 'affiliate', name: 'Apptics Affiliate', headline: 'Earn big with the fastest growing Shopify subscription platform', body: 'A partner page that doubles as a map of the whole product family.' },
  { slug: 'learn', name: 'Apptics Learn', headline: 'The academy page', body: 'An application funnel built on the founder’s story, student results and a countdown.' },
]

function Label({ children, className }: { children: React.ReactNode; className?: string }) {
  return <p className={cn('font-mono text-[12px] uppercase tracking-[1.4px] text-muted', className)}>{children}</p>
}

/** A browser window holding the whole page. Hover and it scrolls itself; scroll or leave and it stops. */
function PageFrame({ slug, name }: { slug: string; name: string }) {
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
    <motion.div initial={{ opacity: 0, y: 50, filter: 'blur(12px)' }} whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }} viewport={{ once: true, margin: '-10%' }} transition={{ duration: 1, ease }}
      className="overflow-hidden rounded-[18px] border border-line bg-card shadow-[0_1px_2px_rgb(0_0_0/.04),0_40px_80px_-40px_rgb(0_0_0/.45)]">
      <div className="flex h-9 items-center gap-1.5 border-b border-line px-3.5">
        <i className="size-2.5 rounded-full bg-line-2" /><i className="size-2.5 rounded-full bg-line-2" /><i className="size-2.5 rounded-full bg-line-2" />
        <span className="mx-auto rounded-md bg-paper-2 px-3 py-0.5 text-[11.5px] text-muted">{name}</span>
        <span className="w-[34px]" />
      </div>
      <div ref={box} onPointerEnter={play} onPointerLeave={stop} onWheel={stop} onTouchStart={stop} className="h-[460px] overflow-y-auto overscroll-contain [scrollbar-width:thin] md:h-[680px]">
        <img src={img(slug)} alt={`${name}: the full landing page`} loading="lazy" decoding="async" className="block w-full" />
      </div>
    </motion.div>
  )
}

/** The pages' details in a row you can drag or scroll sideways. */
function Strip({ slug }: { slug: string }) {
  const shots = appticsShots(slug)
  return (
    <div className="-mx-5 mt-4 flex snap-x gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] md:-mx-12 md:px-12">
      {shots.map((s, i) => <BlurShot key={s.src} shot={s} delay={i * 0.06} className="aspect-[16/10] w-[72%] shrink-0 snap-start rounded-[14px] border border-line md:w-[31%]" />)}
    </div>
  )
}

/* the reel: the wheel turns as you scroll, and what we did lights up in step */
function Reel({ p }: { p: MotionValue<number> }) {
  const shots = [...APPTICS_SHOTS.filter((_, i) => i % 3 === 0), ...HOME_SHOTS.slice(4, 6)]
  return (
    <div className="wrap mx-auto grid w-full items-center gap-8 px-5 md:grid-cols-[1.1fr_1fr] md:px-12">
      <ShotWheel shots={shots} progress={p} className="mx-auto w-[min(92vw,620px)] md:-ml-[12%] md:w-[min(56vw,760px)]" />
      <div>
        <Label>What we did</Label>
        <ul className="mt-6">
          {DID.map(([t, ic], i) => <ReelRow key={t} i={i} n={DID.length} p={p} title={t} icon={ic} />)}
        </ul>
      </div>
    </div>
  )
}
function ReelRow({ i, n, p, title, icon }: { i: number; n: number; p: MotionValue<number>; title: string; icon: typeof PaintBoardIcon }) {
  const on = useTransform(p, (v) => { const c = (i + 0.5) / n; return Math.max(0.25, 1 - Math.abs(v - c) * n * 0.9) })
  const x = useTransform(on, (o) => (1 - o) * -14)
  return (
    <motion.li style={{ opacity: on, x }} className="flex items-center justify-between gap-4 border-b border-line py-5 md:py-7">
      <span className="font-mono text-[13px] text-muted">[0{i + 1}]</span>
      <span className="flex items-center gap-3 text-[clamp(24px,3vw,40px)] font-medium tracking-[-0.04em]"><HugeiconsIcon icon={icon} size={26} strokeWidth={1.5} className="text-muted" />{title}</span>
    </motion.li>
  )
}

export function AppticsCase() {
  React.useEffect(() => { document.title = 'Apptics: seven products, seven landing pages · Aaroh' }, [])
  const back = (e: React.MouseEvent) => { e.preventDefault(); navigate('/', { x: e.clientX, y: e.clientY }, '#work') }
  const wall = [...APPTICS_SHOTS].sort((a, b) => (a.src > b.src ? 1 : -1)).filter((_, i) => i % 1 === 0)

  return (
    <main className="overflow-x-clip">
      {/* ---------------- Hero: the showreel ---------------- */}
      <section id="top" className="relative">
        <TiltWall shots={wall} cols={8} className="h-[78vh] min-h-[560px] md:h-[92vh]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 px-5 pb-10 md:px-12 md:pb-14">
          <div className="wrap mx-auto">
            <motion.a href={href('/')} onClick={back} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}
              className="pointer-events-auto inline-flex items-center gap-2 rounded-full bg-paper/80 px-3 py-1.5 text-[13.5px] text-ink-2 backdrop-blur transition-colors hover:text-ink">← All work</motion.a>
            <motion.h1 initial={{ opacity: 0, y: 40, filter: 'blur(12px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ duration: 1.2, ease, delay: 0.2 }}
              className="mt-5 max-w-[15ch] text-[clamp(44px,7.4vw,112px)] font-semibold leading-[0.92] tracking-[-0.06em]">
              Seven products. One design <span className="hl">partner.</span>
            </motion.h1>
          </div>
        </div>
      </section>

      {/* ---------------- Overview ---------------- */}
      <Rail lazy={false} inner="px-5 py-14 md:px-12 md:py-20">
        <Reveal className="flex flex-col items-start" stagger={0.07}>
          <RevealItem><Label>Overview</Label></RevealItem>
          <RevealItem as="p" className="mt-4 max-w-[46ch] text-[clamp(20px,2vw,26px)] font-medium leading-[1.4] tracking-[-0.025em] text-ink">
            We were Apptics’ design team on retainer, designing and writing the landing pages for its family of Shopify growth products, from payments to ad accounts to coaching.
          </RevealItem>
        </Reveal>
        <div className="mt-10 grid gap-3 md:grid-cols-2">
          <Reveal className="grid gap-3" stagger={0.08}>
            {STATS.map(([n, l]) => (
              <RevealItem key={l} className="rounded-[18px] border border-line bg-card px-6 py-5">
                <p className="text-[clamp(30px,3vw,40px)] font-semibold leading-none tracking-[-0.05em]">{n}</p>
                <p className="mt-2 text-[14.5px] text-muted">{l}</p>
              </RevealItem>
            ))}
          </Reveal>
          <Reveal>
            <RevealItem className="flex h-full flex-col justify-between gap-8 rounded-[18px] border border-line bg-card p-7">
              <span className="block h-5 w-[78px] bg-ink" style={{ WebkitMaskImage: `url(${asset('svg/logo-apptics.svg')})`, maskImage: `url(${asset('svg/logo-apptics.svg')})`, WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat', WebkitMaskSize: 'contain', maskSize: 'contain' }} />
              <p className="text-[clamp(19px,1.8vw,24px)] font-medium leading-[1.35] tracking-[-0.025em]">“Prem did outstanding work for our team, delivering high-quality funnels and websites at an impressive speed. He consistently excelled at turning requirements into clean, modern, and visually compelling designs.”</p>
              <div>
                <span className="mb-5 block h-0.5 w-12 bg-ink" />
                <div className="flex items-center gap-3">
                  <img src={asset('images/axHoISSUHEY1GLURGxp6pl4tcQ.png')} alt="" className="size-11 rounded-[8px] object-cover grayscale" />
                  <span><span className="block text-[15px] font-medium">Jai</span><span className="block text-[13.5px] text-muted">Founder, Apptics</span></span>
                </div>
              </div>
            </RevealItem>
          </Reveal>
        </div>
        <div className="mt-8 flex flex-wrap gap-x-7 gap-y-3 border-t border-line pt-6">
          {DID.map(([t, ic]) => <span key={t} className="inline-flex items-center gap-2 text-[15px] text-ink-2"><HugeiconsIcon icon={ic} size={16} className="text-muted" />{t}</span>)}
        </div>
      </Rail>

      {/* ---------------- Reel: the wheel ---------------- */}
      <ScrollStage id="reel" screens={2.6}>{(p) => <Reel p={p} />}</ScrollStage>

      {/* ---------------- Challenge ---------------- */}
      <Rail id="challenge" inner="px-5 py-16 md:px-12 md:py-24">
        <div className="grid gap-10 md:grid-cols-[1fr_1.5fr] md:gap-16">
          <Reveal className="flex flex-col gap-4">
            <RevealItem><Label>The challenge</Label></RevealItem>
            <RevealItem as="p" className="text-[17px] leading-[1.6] text-muted">Apptics gives Shopify brands payments, a subscription CRM, ad accounts, a growth service, a store theme and a coaching program. Each one is its own product, sold to its own buyer.</RevealItem>
          </Reveal>
          <Reveal className="flex flex-col" stagger={0.08}>
            {CHALLENGES.map(([t, b], i) => (
              <RevealItem key={t} className="flex gap-5 border-t border-line py-5">
                <span className="w-7 shrink-0 font-mono text-[13px] text-muted">0{i + 1}</span>
                <span><span className="block text-[clamp(20px,2vw,26px)] font-semibold tracking-[-0.035em]">{t}</span><span className="mt-1 block text-[15px] leading-[1.6] text-muted">{b}</span></span>
              </RevealItem>
            ))}
          </Reveal>
        </div>
        {/* a burst of the work right under the problem */}
        <div className="mt-12 grid grid-cols-2 gap-3 md:grid-cols-4">
          {['crm-2', 'payments-5', 'stealth-3', 'max-4'].map((id, i) => <BlurShot key={id} shot={href(`/work/apptics/shots/${id}.jpg`)} delay={i * 0.08} className={cn('rounded-[16px] border border-line', i % 3 === 0 ? 'aspect-[4/5]' : 'aspect-[4/5] md:mt-10')} />)}
        </div>
      </Rail>

      {/* ---------------- System: two moods ---------------- */}
      <Rail id="system" inner="px-5 py-16 md:px-12 md:py-24">
        <Reveal className="flex flex-col items-start gap-4" stagger={0.07}>
          <RevealItem><Label>One system, two moods</Label></RevealItem>
          <RevealItem as="h2" className="max-w-[20ch] text-[clamp(30px,4vw,54px)] font-semibold leading-[1.02] tracking-[-0.05em]">Violet for the family. <span className="hl">Black and gold</span> for Stealth.</RevealItem>
        </Reveal>
        <div className="mt-10 grid gap-3 md:grid-cols-2">
          {[
            { t: 'The family', sw: ['#6d4aff', '#4f6bff', '#2f8bff', '#f4f5ff'], cover: 'affiliate-cover', shots: ['crm-1', 'theme-2', 'affiliate-4'] },
            { t: 'Stealth', sw: ['#0b0b0c', '#1c1c1f', '#c9974a', '#f2d9a6'], cover: 'stealth-cover', shots: ['stealth-2', 'stealth-5', 'stealth-6'] },
          ].map((m) => (
            <div key={m.t} className="flex flex-col gap-3">
              <BlurShot shot={img(m.cover)} className="aspect-[16/10] rounded-[20px] border border-line" />
              <div className="grid grid-cols-3 gap-3">{m.shots.map((s, i) => <BlurShot key={s} shot={href(`/work/apptics/shots/${s}.jpg`)} delay={0.1 + i * 0.07} className="aspect-square rounded-[14px] border border-line" />)}</div>
              <div className="flex items-center justify-between rounded-[16px] border border-line bg-card px-5 py-4">
                <span className="text-[17px] font-semibold tracking-[-0.02em]">{m.t}</span>
                <span className="flex -space-x-2">{m.sw.map((c) => <i key={c} className="size-8 rounded-full border-2 border-card" style={{ background: c }} />)}</span>
              </div>
            </div>
          ))}
        </div>
      </Rail>

      {/* ---------------- The pages ---------------- */}
      <section id="pages">
        <Rail inner="px-5 pb-4 pt-16 md:px-12 md:pt-24">
          <Reveal className="flex flex-col items-start gap-4" stagger={0.07}>
            <RevealItem><Label>The pages · hover to scroll</Label></RevealItem>
            <RevealItem as="h2" className="max-w-[18ch] text-[clamp(30px,4vw,54px)] font-semibold leading-[1.02] tracking-[-0.05em]">Seven pages, each for <span className="hl">its own buyer.</span></RevealItem>
          </Reveal>
        </Rail>
        {PAGES.map((p, i) => (
          <Rail key={p.slug} inner="px-5 py-12 md:px-12 md:py-16">
            <div className={cn('grid items-end gap-6 md:gap-12', i % 2 ? 'md:grid-cols-[1.7fr_1fr] md:[&>*:first-child]:order-2' : 'md:grid-cols-[1fr_1.7fr]')}>
              <Reveal className="flex flex-col gap-3 md:pb-6" stagger={0.07}>
                <RevealItem className="flex items-center gap-3"><span className="font-mono text-[13px] text-muted">0{i + 1}/07</span><span className="h-px w-8 bg-line-2" /><span className="text-[14px] font-medium text-ink-2">{p.name}</span></RevealItem>
                <RevealItem as="h3" className="text-[clamp(24px,2.6vw,34px)] font-semibold leading-[1.08] tracking-[-0.045em] text-balance">“{p.headline}”</RevealItem>
                <RevealItem as="p" className="text-[15.5px] leading-[1.6] text-muted">{p.body}</RevealItem>
              </Reveal>
              <PageFrame slug={p.slug} name={p.name} />
            </div>
            <Strip slug={p.slug} />
          </Rail>
        ))}
      </section>

      {/* ---------------- Details: everything, at a glance ---------------- */}
      <Rail id="details" inner="px-5 py-16 md:px-12 md:py-24">
        <Reveal className="flex items-end justify-between gap-6" stagger={0.07}>
          <RevealItem><Label>Details</Label><h2 className="mt-4 text-[clamp(30px,4vw,54px)] font-semibold leading-[1.02] tracking-[-0.05em]">Close up.</h2></RevealItem>
          <RevealItem as="p" className="hidden max-w-[34ch] text-[15px] text-muted md:block">Sections from all seven pages. Social posts and decks for Apptics’ clients aren’t shown here.</RevealItem>
        </Reveal>
        <div className="mt-10 columns-2 gap-3 md:columns-3 [&>*]:mb-3">
          {APPTICS_SHOTS.filter((_, i) => i % 2 === 1).map((s, i) => (
            <BlurShot key={s.src} shot={s} delay={(i % 3) * 0.07} className={cn('break-inside-avoid rounded-[14px] border border-line', ['aspect-[4/5]', 'aspect-[16/10]', 'aspect-square'][i % 3])} />
          ))}
        </div>
      </Rail>

      {/* ---------------- Results ---------------- */}
      <Rail id="results" inner="px-5 py-16 md:px-12 md:py-24">
        <div className="grid gap-10 md:grid-cols-[1fr_1.6fr] md:gap-16">
          <Reveal><RevealItem><Label>Results</Label></RevealItem></Reveal>
          <Reveal className="flex flex-col gap-8" stagger={0.08}>
            <RevealItem as="p" className="text-[clamp(22px,2.4vw,30px)] font-medium leading-[1.35] tracking-[-0.03em] text-balance">
              On a monthly retainer we designed and wrote seven landing pages across Apptics’ product launches, and built the Stealth brand from scratch.
            </RevealItem>
            <RevealItem className="grid grid-cols-3 border-t border-line">
              {[['7', 'landing pages'], ['1', 'brand identity'], ['1', 'system for every launch']].map(([n, l], i) => (
                <div key={l} className={cn('pt-5', i > 0 && 'border-l border-line pl-5')}>
                  <p className="text-[clamp(34px,4vw,52px)] font-semibold leading-none tracking-[-0.05em]">{n}</p>
                  <p className="mt-2 text-[14px] text-muted">{l}</p>
                </div>
              ))}
            </RevealItem>
            <RevealItem as="p" className="text-[14.5px] leading-[1.6] text-muted">The numbers above are what we shipped. Apptics’ own results belong to Apptics.</RevealItem>
          </Reveal>
        </div>
      </Rail>

      {/* ---------------- What we learned (last) ---------------- */}
      <Rail id="learned" inner="px-5 py-16 md:px-12 md:py-24">
        <Reveal className="flex flex-col items-start gap-6" stagger={0.08}>
          <RevealItem><Label>What we learned</Label></RevealItem>
          <RevealItem as="h2" className="max-w-[22ch] text-[clamp(30px,4.2vw,56px)] font-semibold leading-[1.04] tracking-[-0.05em] text-balance">
            People don’t buy features. They buy <span className="hl">relief from one specific fear.</span>
          </RevealItem>
          <RevealItem as="p" className="max-w-[60ch] text-[16px] leading-[1.6] text-muted">A banned ad account, a processor shutting them down, ad spend that stopped scaling. So every page names that fear in the buyer’s own words, shows proof, then removes the risk.</RevealItem>
        </Reveal>
        <Reveal className="mt-10 grid gap-3 md:grid-cols-3" stagger={0.08}>
          {[['01', 'Name the fear'], ['02', 'Show the proof'], ['03', 'Remove the risk']].map(([n, t]) => (
            <RevealItem key={n} className="flex items-end justify-between rounded-[18px] border border-line bg-card p-6">
              <p className="text-[22px] font-semibold tracking-[-0.03em]">{t}</p><span className="font-mono text-[13px] text-muted">{n}</span>
            </RevealItem>
          ))}
        </Reveal>
      </Rail>

      {/* ---------------- Next ---------------- */}
      <Rail id="next" inner="p-3 md:p-4">
        <div className="grid gap-3 md:grid-cols-[1fr_1.4fr]">
          <div className="relative flex min-h-[280px] flex-col justify-between overflow-hidden rounded-[22px] bg-paper-2 p-7">
            <Label>Next project</Label>
            <div>
              <p className="text-[26px] font-semibold tracking-[-0.04em]">PCOS Pal</p>
              <p className="mt-1 max-w-[34ch] text-[15px] text-muted">A women’s health app that earns trust from the first scroll. Case study coming soon.</p>
            </div>
          </div>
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
