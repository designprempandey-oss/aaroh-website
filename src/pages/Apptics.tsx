import * as React from 'react'
import { motion } from 'motion/react'
import { HugeiconsIcon } from '@hugeicons/react'
import { PaintBoardIcon, Globe02Icon, TextIcon, Image02Icon } from '@hugeicons/core-free-icons'
import { Rail, Reveal, RevealItem, AButton, asset } from '@/components/primitives'
import { Footer } from '@/sections/Closing'
import { LiquidReel } from '@/components/LiquidReel'
import { navigate, href } from '@/lib/route'
import { APPTICS_SHOTS, appticsShots } from '@/lib/shots'
import { BlurShot } from '@/components/Showcase'
import { cn } from '@/lib/utils'

/* Case study: Apptics. Outcome headline and facts, the client's words, the
   showreel (the same WebGL ticker as the home page, cut from these pages),
   the problem, then every page presented on its own canvas with its
   details around it. A short results note, one line on what we learned,
   and the next step. */

const img = (n: string) => href(`/work/apptics/${n}.jpg`)
const ease = [0.22, 1, 0.36, 1] as const

const FACTS = [
  ['Client', 'Apptics'],
  ['Industry', 'Shopify growth and payments'],
  ['What we did', '7 landing pages, Stealth brand identity, copy, social posts'],
  ['Engagement', 'Monthly design retainer, 2025'],
]
const STATS = [
  ['7', 'Landing pages, designed and written'],
  ['1', 'Brand identity built from scratch (Stealth)'],
  ['Monthly', 'Retainer: one design partner for every launch'],
]
const DID: [string, typeof PaintBoardIcon][] = [['Landing pages', Globe02Icon], ['Copywriting', TextIcon], ['Brand identity', PaintBoardIcon], ['Social posts', Image02Icon]]
const CHALLENGES = [
  ['Seven products, one family.', 'Each page had to speak to its own buyer without Apptics looking like seven companies.'],
  ['Buyers who’ve been burned.', 'Banned ad accounts, frozen payouts, agencies that overpromised. They don’t trust easily.'],
  ['Launches kept coming.', 'New offers every few weeks, so pages had to be fast to design and easy to extend.'],
]

type Page = { slug: string; name: string; headline: string; body: string; canvas: string; dark?: boolean }
const PAGES: Page[] = [
  { slug: 'crm', name: 'Apptics CRM', headline: 'Your Full Stack MRR Ecommerce Engine', body: 'Subscription revenue for Shopify brands, with the math shown in numbers, not adjectives.', canvas: '#100e26', dark: true },
  { slug: 'payments', name: 'Apptics Payments', headline: 'Your payment processor is one bad month away from shutting you down', body: 'The most fear-led page in the set, closing on a 10-day approval and an application form.', canvas: '#e9ecfb' },
  { slug: 'stealth', name: 'Apptics Stealth', headline: 'Keep your ads running. Always.', body: 'A new brand and page for replacement ad accounts: black and gold, a stealth-jet mark, calm copy.', canvas: '#0c0c0d', dark: true },
  { slug: 'max', name: 'Apptics MAX', headline: 'Maximize your ROAS. Break through creative plateaus.', body: 'Objection-led and long-form, for founders who already spend heavily on ads.', canvas: '#efeafd' },
  { slug: 'theme', name: 'Apptics Theme', headline: 'Build branded Shopify stores that convert', body: 'Three-step setup, a comparison table and a $1 trial.', canvas: '#e6f0fd' },
  { slug: 'affiliate', name: 'Apptics Affiliate', headline: 'Earn big with the fastest growing Shopify subscription platform', body: 'A partner page that doubles as a map of the whole product family.', canvas: '#e8eefc' },
  { slug: 'learn', name: 'Apptics Learn', headline: 'The academy page', body: 'An application funnel built on the founder’s story, student results and a countdown.', canvas: '#0f0b20', dark: true },
]

function Label({ children, className }: { children: React.ReactNode; className?: string }) {
  return <p className={cn('font-mono text-[12px] uppercase tracking-[1.4px] text-muted', className)}>{children}</p>
}

/** A browser window holding the whole page. Hover and it scrolls itself; scroll or leave and it stops. */
function PageFrame({ slug, name, dark }: { slug: string; name: string; dark?: boolean }) {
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
        <img src={img(slug)} alt={`${name}: the full landing page`} loading="lazy" decoding="async" className="block w-full" />
      </div>
    </div>
  )
}

/** One page, presented on its own canvas: the page in the middle, its details either side. */
function PageShow({ p, i }: { p: Page; i: number }) {
  const shots = appticsShots(p.slug)
  const at = (k: number) => shots[k % shots.length]
  return (
    <Rail inner="px-5 py-12 md:px-12 md:py-16">
      <Reveal className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between md:gap-10" stagger={0.07}>
        <div>
          <RevealItem className="flex items-center gap-3"><span className="font-mono text-[13px] text-muted">0{i + 1}/07</span><span className="h-px w-8 bg-line-2" /><span className="text-[14px] font-medium text-ink-2">{p.name}</span></RevealItem>
          <RevealItem as="h3" className="mt-3 max-w-[24ch] text-[clamp(24px,2.6vw,36px)] font-semibold leading-[1.08] tracking-[-0.045em] text-balance">“{p.headline}”</RevealItem>
        </div>
        <RevealItem as="p" className="max-w-[36ch] text-[15.5px] leading-[1.6] text-muted md:text-right">{p.body}</RevealItem>
      </Reveal>
      <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-10%' }} transition={{ duration: 1, ease }}
        className="mt-8 overflow-hidden rounded-[28px] p-3 md:p-10" style={{ background: p.canvas }}>
        <div className="grid items-center gap-3 md:grid-cols-[1fr_2.3fr_1fr] md:gap-6">
          <div className="hidden flex-col gap-6 md:flex">
            <BlurShot shot={at(0)} className="aspect-[4/5] rounded-[14px] shadow-[0_24px_50px_-24px_rgb(0_0_0/.5)]" />
            <BlurShot shot={at(1)} delay={0.1} className="aspect-[4/3] rounded-[14px] shadow-[0_24px_50px_-24px_rgb(0_0_0/.5)]" />
          </div>
          <PageFrame slug={p.slug} name={p.name} dark={p.dark} />
          <div className="hidden flex-col gap-6 md:flex">
            <BlurShot shot={at(2)} delay={0.05} className="aspect-[4/3] rounded-[14px] shadow-[0_24px_50px_-24px_rgb(0_0_0/.5)]" />
            <BlurShot shot={at(3)} delay={0.15} className="aspect-[4/5] rounded-[14px] shadow-[0_24px_50px_-24px_rgb(0_0_0/.5)]" />
          </div>
          {/* phones: the details under the page */}
          <div className="grid grid-cols-2 gap-3 md:hidden">
            {[0, 1].map((k) => <BlurShot key={k} shot={at(k)} className="aspect-[4/3] rounded-[12px]" />)}
          </div>
        </div>
      </motion.div>
    </Rail>
  )
}

export function AppticsCase() {
  React.useEffect(() => { document.title = 'Apptics: seven products, seven landing pages · Aaroh' }, [])
  const back = (e: React.MouseEvent) => { e.preventDefault(); navigate('/', { x: e.clientX, y: e.clientY }, '#work') }
  const reel = React.useMemo(() => [...APPTICS_SHOTS.map((s) => s.src)].sort((a, b) => ((a.length * 7 + a.charCodeAt(a.length - 5)) % 11) - ((b.length * 7 + b.charCodeAt(b.length - 5)) % 11)), [])

  return (
    <main className="overflow-x-clip pt-[72px]">
      {/* ---------------- Hero ---------------- */}
      <Rail id="top" lazy={false} rulers={false} inner="px-5 pb-12 pt-14 md:px-12 md:pb-16 md:pt-20">
        <Reveal className="flex flex-col items-start" stagger={0.07}>
          <RevealItem><a href={href('/')} onClick={back} className="group inline-flex items-center gap-2 text-[14px] text-muted transition-colors hover:text-ink"><span className="transition-transform group-hover:-translate-x-0.5">←</span> All work</a></RevealItem>
          <RevealItem className="mt-8 flex flex-wrap gap-2">
            {DID.map(([t]) => <span key={t} className="rounded-full border border-line bg-card px-3 py-1 text-[13px] text-ink-2">{t}</span>)}
          </RevealItem>
          <RevealItem as="h1" className="mt-6 max-w-[17ch] text-[clamp(40px,6.2vw,84px)] font-semibold leading-[0.98] tracking-[-0.055em] text-balance">
            Seven products. Seven landing pages. <span className="hl">One design partner.</span>
          </RevealItem>
          <RevealItem as="p" className="mt-6 max-w-[58ch] text-[18px] leading-[1.6] text-muted text-pretty">
            We were Apptics’ design team on retainer, designing and writing the landing pages for its family of Shopify growth products, from payments to ad accounts to coaching.
          </RevealItem>
        </Reveal>
        <dl className="mt-12 grid grid-cols-2 border-t border-line md:grid-cols-4">
          {FACTS.map(([k, v], i) => (
            <div key={k} className={cn('py-5 pr-4', i % 2 === 1 && 'border-l border-line pl-4', i > 0 && 'md:border-l md:border-line md:pl-5')}>
              <dt className="text-[12.5px] text-muted">{k}</dt>
              <dd className="mt-1.5 text-[15px] leading-snug text-ink">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="relative mt-6 overflow-hidden rounded-[24px] bg-paper-2 px-4 pt-10 md:px-10 md:pt-16">
          <div className="relative mx-auto grid max-w-[1100px] grid-cols-[1fr_1.25fr_1fr] items-end gap-3 md:gap-6">
            {([['crm', -5, 40], ['stealth', 0, 0], ['payments', 5, 40]] as const).map(([s, r, y], i) => (
              <motion.img key={s} src={img(`${s}-cover`)} alt="" initial={{ y: 120, opacity: 0, rotate: 0 }} animate={{ y, opacity: 1, rotate: r }} transition={{ duration: 1.2, ease, delay: 0.3 + i * 0.1 }}
                className={cn('w-full rounded-t-[14px] shadow-[0_30px_60px_-24px_rgb(0_0_0/.45)]', i === 1 && 'z-[1]')} />
            ))}
          </div>
        </div>
      </Rail>

      {/* ---------------- Overview: numbers and the client's words ---------------- */}
      <Rail inner="px-5 py-14 md:px-12 md:py-20">
        <div className="grid gap-3 md:grid-cols-2">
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
                  <img src={asset('images/axHoISSUHEY1GLURGxp6pl4tcQ.png')} alt="" className="size-11 rounded-[8px] object-cover" />
                  <span><span className="block text-[15px] font-medium">Jai</span><span className="block text-[13.5px] text-muted">Founder, Apptics</span></span>
                </div>
              </div>
            </RevealItem>
          </Reveal>
        </div>
      </Rail>

      {/* ---------------- Showreel: the WebGL ticker, cut from these pages ---------------- */}
      <Rail id="reel" inner="pt-14 pb-10 md:pt-20 md:pb-14">
        <Reveal className="flex items-end justify-between gap-6 px-5 md:px-12">
          <RevealItem><Label>Showreel</Label><p className="mt-3 text-[clamp(26px,3vw,40px)] font-semibold tracking-[-0.045em]">Every launch, <span className="hl">one hand.</span></p></RevealItem>
          <RevealItem as="p" className="hidden text-[14px] text-muted md:block">Drag a row to throw it</RevealItem>
        </Reveal>
        <LiquidReel shots={reel} className="relative mt-4 h-[400px] w-full select-none md:h-[640px]" />
      </Rail>

      {/* ---------------- Challenge ---------------- */}
      <Rail id="challenge" inner="px-5 py-16 md:px-12 md:py-20">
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
      </Rail>

      {/* ---------------- The pages ---------------- */}
      <section id="pages">
        <Rail inner="px-5 pb-2 pt-16 md:px-12 md:pt-20">
          <Reveal className="flex flex-col items-start gap-4" stagger={0.07}>
            <RevealItem><Label>The pages · hover a page to scroll it</Label></RevealItem>
            <RevealItem as="h2" className="max-w-[18ch] text-[clamp(30px,4vw,54px)] font-semibold leading-[1.02] tracking-[-0.05em]">Seven pages, each for <span className="hl">its own buyer.</span></RevealItem>
          </Reveal>
        </Rail>
        {PAGES.map((p, i) => <PageShow key={p.slug} p={p} i={i} />)}
      </section>

      {/* ---------------- Details ---------------- */}
      <Rail id="details" inner="px-5 py-16 md:px-12 md:py-20">
        <Reveal className="flex items-end justify-between gap-6" stagger={0.07}>
          <RevealItem><Label>Close up</Label></RevealItem>
          <RevealItem as="p" className="hidden text-[14px] text-muted md:block">Sections from all seven pages</RevealItem>
        </Reveal>
        <div className="mt-8 columns-2 gap-3 md:columns-3 [&>*]:mb-3">
          {APPTICS_SHOTS.filter((_, i) => i % 2 === 1).map((s, i) => (
            <BlurShot key={s.src} shot={s} delay={(i % 3) * 0.07} className={cn('break-inside-avoid rounded-[14px] border border-line', ['aspect-[4/5]', 'aspect-[16/10]', 'aspect-square'][i % 3])} />
          ))}
        </div>
      </Rail>

      {/* ---------------- Results ---------------- */}
      <Rail id="results" inner="px-5 py-14 md:px-12 md:py-20">
        <div className="grid gap-8 md:grid-cols-[1fr_1.6fr] md:gap-16">
          <Reveal><RevealItem><Label>Results</Label></RevealItem></Reveal>
          <Reveal className="flex flex-col gap-6" stagger={0.08}>
            <RevealItem as="p" className="text-[clamp(20px,2.2vw,28px)] font-medium leading-[1.35] tracking-[-0.03em] text-balance">
              On a monthly retainer we designed and wrote seven landing pages across Apptics’ product launches, and built the Stealth brand from scratch.
            </RevealItem>
            <RevealItem as="p" className="text-[14px] text-muted">These are what we shipped. Apptics’ own results belong to Apptics.</RevealItem>
          </Reveal>
        </div>
      </Rail>

      {/* ---------------- What we learned: one line ---------------- */}
      <Rail id="learned" inner="px-5 py-8 md:px-12 md:py-10">
        <Reveal className="flex flex-col gap-2 md:flex-row md:items-baseline md:gap-10">
          <RevealItem><Label className="shrink-0">What we learned</Label></RevealItem>
          <RevealItem as="p" className="text-[16px] leading-[1.6] text-ink-2">People don’t buy features, they buy relief from one fear. So every page names it, shows proof, then removes the risk.</RevealItem>
        </Reveal>
      </Rail>

      {/* ---------------- Next ---------------- */}
      <Rail id="next" inner="p-3 md:p-4">
        <div className="grid gap-3 md:grid-cols-[1fr_1.4fr]">
          <a href={href('/work/pcos-pal')} onClick={(e) => { e.preventDefault(); navigate('/work/pcos-pal', { x: e.clientX, y: e.clientY }) }} className="group relative flex min-h-[300px] flex-col justify-between overflow-hidden rounded-[22px] bg-paper-2 p-7">
            <img src={href('/work/pcos-pal/cover.jpg')} alt="" loading="lazy" className="absolute inset-0 size-full object-cover object-top opacity-25 transition-[opacity,transform] duration-700 group-hover:scale-[1.03] group-hover:opacity-40" />
            <Label className="relative">Next project</Label>
            <div className="relative">
              <p className="text-[26px] font-semibold tracking-[-0.04em]">PCOS Pal <span className="inline-block transition-transform group-hover:translate-x-1">→</span></p>
              <p className="mt-1 max-w-[38ch] text-[15px] text-ink-2">A women’s health app that earns trust from the first scroll.</p>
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
