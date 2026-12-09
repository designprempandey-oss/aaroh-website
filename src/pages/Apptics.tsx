import * as React from 'react'
import { motion } from 'motion/react'
import { Rail, Reveal, RevealItem, AButton, asset } from '@/components/primitives'
import { Footer } from '@/sections/Closing'
import { navigate, href } from '@/lib/route'
import { cn } from '@/lib/utils'

/* Case study: Apptics. Built the way every case study is: outcome headline
   and facts, the client's words, the problem, what we learned, then one
   section per deliverable, honest results, and the next step. */

const img = (n: string) => href(`/work/apptics/${n}.jpg`)
const ease = [0.22, 1, 0.36, 1] as const

const FACTS = [
  ['Client', 'Apptics'],
  ['Industry', 'Shopify growth and payments'],
  ['What we did', '7 landing pages, Stealth brand identity, copy, social posts'],
  ['Engagement', 'Monthly design retainer, 2025'],
]

const CHALLENGES = [
  ['Seven products, one family.', 'Each product needed a page that spoke to its own buyer, without Apptics looking like seven different companies.'],
  ['Buyers who’ve been burned.', 'Ecommerce founders have seen banned ad accounts, frozen payouts and agencies that overpromised. They don’t trust easily.'],
  ['Launches kept coming.', 'New offers shipped every few weeks, so pages had to be fast to design and easy to extend.'],
]

type Page = { slug: string; name: string; headline: string; body: string; notes: string[]; dark?: boolean }
const PAGES: Page[] = [
  { slug: 'crm', name: 'Apptics CRM', headline: 'Your Full Stack MRR Ecommerce Engine', dark: true,
    body: 'Subscription revenue for Shopify brands. A “The math doesn’t lie” section shows founders the gap between one-off sales and recurring revenue in numbers, not adjectives.',
    notes: ['Dashboard-first hero', 'Revenue math, side by side', 'Risk of staying on Shopify Payments'] },
  { slug: 'payments', name: 'Apptics Payments', headline: 'Your payment processor is one bad month away from shutting you down',
    body: 'The most fear-led page in the set. It names the problem nobody warns merchants about, explains why risk pools fail, and ends in a 10-day approval process and an application form.',
    notes: ['Day-by-day approval timeline', 'Why risk pools fail', 'Application form as the close'] },
  { slug: 'stealth', name: 'Apptics Stealth', headline: 'Keep your ads running. Always.', dark: true,
    body: 'A full brand identity and landing page for replacement ad accounts. Black and gold, a stealth-jet mark, and calm, confident copy. Positioned as “the Stripe for ad accounts.”',
    notes: ['Brand identity from scratch', 'Black and gold system', 'Copy with no buzzwords'] },
  { slug: 'max', name: 'Apptics MAX', headline: 'Maximize your ROAS. Break through creative plateaus.',
    body: 'A long-form, objection-led page for founders who already spend heavily on ads. It acknowledges the plateau, shows the system, compares MAX with generic agencies, and lays out three clear pricing tiers.',
    notes: ['Objection-led structure', 'MAX vs generic agencies', '“Book a Free ROAS Audit” as the one ask'] },
  { slug: 'theme', name: 'Apptics Theme', headline: 'Build branded Shopify stores that convert',
    body: 'A launch page for Apptics’ Shopify theme: three-step setup, a feature grid, a comparison table and a $1 trial offer.',
    notes: ['Three-step setup', 'Comparison table', '$1 trial, risk-free'] },
  { slug: 'affiliate', name: 'Apptics Affiliate', headline: 'Earn big with the fastest growing Shopify subscription platform',
    body: 'A partner-program page with an illustrated surfer hero. It doubles as a map of the whole product family, so every affiliate knows what they can refer.',
    notes: ['Illustrated hero', 'The whole product family on one grid', 'Commission made simple'] },
  { slug: 'learn', name: 'Apptics Learn', headline: 'The academy page', dark: true,
    body: 'A long application funnel for Apptics’ ecommerce coaching program, built around the founder’s story, real student results and a countdown to the next intake.',
    notes: ['Founder story up front', 'Student results as proof', 'Countdown to the next intake'] },
]

/* ---------- small pieces ---------- */
function Label({ children }: { children: React.ReactNode }) {
  return <p className="text-[12px] font-medium uppercase tracking-[1.6px] text-muted">{children}</p>
}

/** A browser window holding the whole page. Hover and it scrolls itself
 *  top to bottom; scroll or leave and it stops. */
function PageFrame({ slug, name, className }: { slug: string; name: string; className?: string }) {
  const box = React.useRef<HTMLDivElement>(null)
  const raf = React.useRef(0)
  const stop = () => { cancelAnimationFrame(raf.current); raf.current = 0 }
  const play = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || raf.current) return
    const el = box.current!
    const step = () => { el.scrollTop += 2.2; if (el.scrollTop + el.clientHeight < el.scrollHeight - 1) raf.current = requestAnimationFrame(step); else raf.current = 0 }
    raf.current = requestAnimationFrame(step)
  }
  React.useEffect(() => stop, [])
  return (
    <div className={cn('overflow-hidden rounded-[18px] border border-line bg-card shadow-[0_1px_2px_rgb(0_0_0/.04),0_30px_60px_-30px_rgb(0_0_0/.35)]', className)}>
      <div className="flex h-9 items-center gap-1.5 border-b border-line px-3.5">
        <i className="size-2.5 rounded-full bg-line-2" /><i className="size-2.5 rounded-full bg-line-2" /><i className="size-2.5 rounded-full bg-line-2" />
        <span className="mx-auto rounded-md bg-paper-2 px-3 py-0.5 text-[11.5px] text-muted">{name}</span>
        <span className="w-[34px]" />
      </div>
      <div ref={box} onPointerEnter={play} onPointerLeave={stop} onWheel={stop} onTouchStart={stop} className="h-[440px] overflow-y-auto overscroll-contain [scrollbar-width:thin] md:h-[600px]">
        <img src={img(slug)} alt={`${name}: the full landing page`} loading="lazy" decoding="async" className="block w-full" />
      </div>
    </div>
  )
}

/* ---------- the page ---------- */
export function AppticsCase() {
  /* the nav and footer link to sections of the home page: turn back to it */
  React.useEffect(() => {
    document.title = 'Apptics: seven products, seven landing pages · Aaroh'
    const on = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.('a[href^="#"]') as HTMLAnchorElement | null
      if (!a || a.getAttribute('href') === '#') return
      e.preventDefault()
      const h = a.getAttribute('href')!
      navigate('/', { x: e.clientX, y: e.clientY }, h === '#top' ? '' : h)
    }
    document.addEventListener('click', on)
    return () => document.removeEventListener('click', on)
  }, [])
  const back = (e: React.MouseEvent) => { e.preventDefault(); navigate('/', { x: e.clientX, y: e.clientY }, '#work') }

  return (
    <main className="overflow-x-clip pt-[72px]">
      {/* ---------------- Hero ---------------- */}
      <Rail id="top" lazy={false} rulers={false} inner="px-5 pb-12 pt-14 md:px-12 md:pb-16 md:pt-20">
        <Reveal className="flex flex-col items-start" stagger={0.07}>
          <RevealItem><a href={href('/')} onClick={back} className="group inline-flex items-center gap-2 text-[14px] text-muted transition-colors hover:text-ink"><span className="transition-transform group-hover:-translate-x-0.5">←</span> All work</a></RevealItem>
          <RevealItem className="mt-8 flex flex-wrap gap-2">
            {['Landing pages', 'Copywriting', 'Brand identity', 'Social'].map((t) => <span key={t} className="rounded-full border border-line bg-card px-3 py-1 text-[13px] text-ink-2">{t}</span>)}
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
            <div key={k} className={cn('py-5 pr-4', i % 2 === 1 && 'pl-4 md:pl-0', i > 0 && 'md:border-l md:border-line md:pl-5', i % 2 === 1 && 'border-l border-line md:border-l')}>
              <dt className="text-[12.5px] text-muted">{k}</dt>
              <dd className="mt-1.5 text-[15px] leading-snug text-ink">{v}</dd>
            </div>
          ))}
        </dl>
        {/* three of the seven pages, fanned out */}
        <div className="relative mt-6 overflow-hidden rounded-[24px] bg-paper-2 px-4 pb-0 pt-10 md:px-10 md:pt-16">
          <div className="relative mx-auto grid max-w-[1100px] grid-cols-[1fr_1.25fr_1fr] items-end gap-3 md:gap-6">
            {[['crm', -5, 40], ['stealth', 0, 0], ['payments', 5, 40]].map(([s, r, y], i) => (
              <motion.img key={s as string} src={img(`${s}-cover`)} alt="" initial={{ y: 120, opacity: 0, rotate: 0 }} animate={{ y: y as number, opacity: 1, rotate: r as number }} transition={{ duration: 1.2, ease, delay: 0.3 + i * 0.1 }}
                className={cn('w-full rounded-t-[14px] shadow-[0_30px_60px_-24px_rgb(0_0_0/.45)]', i === 1 && 'z-[1]')} />
            ))}
          </div>
        </div>
      </Rail>

      {/* ---------------- Quote ---------------- */}
      <Rail inner="px-5 py-16 md:px-12 md:py-24">
        <Reveal className="mx-auto flex max-w-[900px] flex-col items-center text-center">
          <RevealItem as="p" className="text-[clamp(24px,3vw,38px)] font-medium leading-[1.25] tracking-[-0.035em] text-balance">
            “Prem did outstanding work for our team, delivering high-quality funnels and websites at an impressive speed. He consistently excelled at turning requirements into clean, modern, and visually compelling designs.”
          </RevealItem>
          <RevealItem className="mt-8 flex items-center gap-3">
            <img src={asset('images/axHoISSUHEY1GLURGxp6pl4tcQ.png')} alt="" className="size-11 rounded-full object-cover" />
            <span className="text-left"><span className="block text-[15px] font-medium">Jai</span><span className="block text-[13.5px] text-muted">Founder, Apptics</span></span>
          </RevealItem>
        </Reveal>
      </Rail>

      {/* ---------------- About + challenge ---------------- */}
      <Rail inner="px-5 py-16 md:px-12 md:py-24">
        <div className="grid gap-12 md:grid-cols-[1fr_1.6fr] md:gap-16">
          <Reveal className="flex flex-col gap-4">
            <RevealItem><Label>About Apptics</Label></RevealItem>
            <RevealItem as="p" className="text-[18px] leading-[1.6] text-ink-2">
              Apptics gives Shopify brands the tools to launch and scale: payments, a subscription CRM, ad accounts, a growth service, a store theme and a coaching program. Each one is its own product, sold to its own buyer.
            </RevealItem>
          </Reveal>
          <Reveal className="flex flex-col gap-4" stagger={0.08}>
            <RevealItem><Label>The challenge</Label></RevealItem>
            {CHALLENGES.map(([t, b], i) => (
              <RevealItem key={t} className="flex gap-5 border-t border-line pt-5">
                <span className="w-6 shrink-0 font-mono text-[13px] text-muted">0{i + 1}</span>
                <span><span className="block text-[20px] font-semibold tracking-[-0.03em]">{t}</span><span className="mt-1.5 block text-[15.5px] leading-[1.6] text-muted">{b}</span></span>
              </RevealItem>
            ))}
          </Reveal>
        </div>
      </Rail>

      {/* ---------------- Insight ---------------- */}
      <Rail inner="px-5 py-16 md:px-12 md:py-24">
        <Reveal className="flex flex-col items-start gap-6" stagger={0.08}>
          <RevealItem><Label>What we learned</Label></RevealItem>
          <RevealItem as="h2" className="max-w-[22ch] text-[clamp(30px,4.2vw,56px)] font-semibold leading-[1.04] tracking-[-0.05em] text-balance">
            In this market, people don’t buy features. They buy <span className="hl">relief from one specific fear.</span>
          </RevealItem>
          <RevealItem className="flex flex-wrap gap-2">
            {['A banned ad account', 'A payment processor shutting them down', 'Ad spend that stopped scaling'].map((f) => <span key={f} className="rounded-full bg-paper-2 px-3.5 py-1.5 text-[14px] text-ink-2">{f}</span>)}
          </RevealItem>
        </Reveal>
        <Reveal className="mt-12 grid gap-3 md:grid-cols-3" stagger={0.08}>
          {[['1', 'Name the fear', 'Every page opens with it, in the buyer’s own words.'], ['2', 'Show the proof', 'Numbers, process and results before any ask.'], ['3', 'Remove the risk', 'A clear next step that costs the buyer nothing to try.']].map(([n, t, b]) => (
            <RevealItem key={n} className="rounded-[20px] border border-line bg-card p-6">
              <span className="font-mono text-[13px] text-muted">Step {n}</span>
              <p className="mt-6 text-[20px] font-semibold tracking-[-0.03em]">{t}</p>
              <p className="mt-1.5 text-[15px] leading-[1.6] text-muted">{b}</p>
            </RevealItem>
          ))}
        </Reveal>
      </Rail>

      {/* ---------------- One system, two moods ---------------- */}
      <Rail inner="px-5 py-16 md:px-12 md:py-24">
        <Reveal className="flex max-w-[60ch] flex-col gap-4" stagger={0.08}>
          <RevealItem><Label>One system, two moods</Label></RevealItem>
          <RevealItem as="p" className="text-[18px] leading-[1.6] text-ink-2">
            The core products share Apptics’ bright violet-to-blue system, so the family reads as one brand. Stealth, built for agencies running large ad budgets, broke away into black and gold to feel enterprise-grade and discreet.
          </RevealItem>
        </Reveal>
        <Reveal className="mt-10 grid gap-3 md:grid-cols-2" stagger={0.1}>
          {[
            { t: 'The family', s: 'affiliate', sw: ['#6d4aff', '#4f6bff', '#2f8bff', '#f4f5ff'], b: 'Bright, friendly, fast to extend for each launch.' },
            { t: 'Stealth', s: 'stealth', sw: ['#0b0b0c', '#1c1c1f', '#c9974a', '#f2d9a6'], b: 'Black and gold: quiet, premium, built for trust.' },
          ].map((m) => (
            <RevealItem key={m.t} className="overflow-hidden rounded-[22px] border border-line bg-card">
              <img src={img(`${m.s}-cover`)} alt={`${m.t}: hero`} loading="lazy" className="aspect-[16/10] w-full object-cover object-top" />
              <div className="flex items-end justify-between gap-4 p-6">
                <div><p className="text-[20px] font-semibold tracking-[-0.03em]">{m.t}</p><p className="mt-1 text-[14.5px] text-muted">{m.b}</p></div>
                <div className="flex shrink-0 -space-x-2">{m.sw.map((c) => <i key={c} className="size-8 rounded-full border-2 border-card" style={{ background: c }} />)}</div>
              </div>
            </RevealItem>
          ))}
        </Reveal>
      </Rail>

      {/* ---------------- The pages ---------------- */}
      <Rail inner="px-5 pb-6 pt-16 md:px-12 md:pt-24">
        <Reveal className="flex flex-col gap-4" stagger={0.08}>
          <RevealItem><Label>The pages</Label></RevealItem>
          <RevealItem as="h2" className="max-w-[20ch] text-[clamp(30px,4vw,52px)] font-semibold leading-[1.04] tracking-[-0.05em]">Seven pages, each for <span className="hl">its own buyer.</span></RevealItem>
          <RevealItem as="p" className="text-[15px] text-muted">Hover a page to scroll through it.</RevealItem>
        </Reveal>
      </Rail>
      {PAGES.map((p, i) => (
        <Rail key={p.slug} inner="px-5 py-12 md:px-12 md:py-16">
          <div className={cn('grid items-start gap-8 md:gap-14', i % 2 === 1 ? 'md:grid-cols-[1.55fr_1fr] md:[&>*:first-child]:order-2' : 'md:grid-cols-[1fr_1.55fr]')}>
            <Reveal className="flex flex-col gap-4 md:sticky md:top-28" stagger={0.07}>
              <RevealItem className="flex items-center gap-3"><span className="font-mono text-[13px] text-muted">0{i + 1}</span><span className="h-px w-8 bg-line-2" /><span className="text-[14px] font-medium text-ink-2">{p.name}</span></RevealItem>
              <RevealItem as="h3" className="text-[clamp(26px,2.8vw,36px)] font-semibold leading-[1.08] tracking-[-0.045em] text-balance">“{p.headline}”</RevealItem>
              <RevealItem as="p" className="text-[16px] leading-[1.65] text-muted">{p.body}</RevealItem>
              <RevealItem as="ul" className="mt-2 flex flex-col gap-2">
                {p.notes.map((n) => <li key={n} className="flex items-center gap-2.5 text-[14.5px] text-ink-2"><span className="size-1.5 rounded-full bg-ink/40" />{n}</li>)}
              </RevealItem>
            </Reveal>
            <Reveal><RevealItem><PageFrame slug={p.slug} name={p.name} /></RevealItem></Reveal>
          </div>
        </Rail>
      ))}

      {/* ---------------- Results ---------------- */}
      <Rail inner="px-5 py-16 md:px-12 md:py-24">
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
            <RevealItem as="p" className="text-[15px] leading-[1.6] text-muted">The numbers above are what we shipped. Apptics’ own results belong to Apptics.</RevealItem>
          </Reveal>
        </div>
      </Rail>

      {/* ---------------- Next ---------------- */}
      <Rail inner="p-3 md:p-4">
        <div className="grid gap-3 md:grid-cols-[1fr_1.4fr]">
          <div className="flex flex-col justify-between rounded-[22px] bg-paper-2 p-7">
            <Label>Next project</Label>
            <div className="mt-16">
              <p className="text-[26px] font-semibold tracking-[-0.04em]">PCOS Pal</p>
              <p className="mt-1 text-[15px] text-muted">A women’s health app that earns trust from the first scroll. Case study coming soon.</p>
            </div>
          </div>
          <div className="flex flex-col items-start justify-between gap-10 rounded-[22px] bg-ink p-7 text-paper md:p-10">
            <p className="max-w-[16ch] text-[clamp(30px,3.6vw,46px)] font-semibold leading-[1.02] tracking-[-0.05em]">Want work like this for your startup?</p>
            <AButton kind="orange" label="Book A Call" onClick={() => navigate('/', undefined, '#cta')} />
          </div>
        </div>
      </Rail>
      <Footer />
    </main>
  )
}
