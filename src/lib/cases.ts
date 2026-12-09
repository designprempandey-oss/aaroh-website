import { href } from '@/lib/route'
import type { Sections } from '@/components/SectionNav'
import type { ReelShot } from '@/components/LiquidReel'

/* Every case study is built from this data by one template
   (src/pages/CaseStudy.tsx): hero with facts and live link, the WebGL reel,
   the client's words, the problem, one section per deliverable (in a mix of
   layouts: a page on its canvas, a video, a ticker, a sticky stack, a grid,
   before and after), results, one line on what we learned, next case. */

/** a picture or a looping video, with its width/height ratio */
export type Media = { src: string; poster?: string; video?: boolean; r: number; alt?: string }
const img = (p: string, w: number, h: number, alt?: string): Media => ({ src: href(p), r: w / h, alt })
const vid = (p: string, w: number, h: number, alt?: string): Media => ({ src: href(`${p}.mp4`), poster: href(`${p}.jpg`), video: true, r: w / h, alt })
const reel = (m: Media[]): ReelShot[] => m.map((x) => ({ src: x.poster ?? x.src, r: x.r, video: x.video ? x.src.replace(/\.mp4$/, '.r.mp4') : undefined }))

type Head = { id: string; label: string; title: [string, string]; body: string }
export type Section = Head & (
  | { kind: 'page'; page: string; name: string; canvas: string; dark?: boolean; side: Media[]; live?: string }
  | { kind: 'video'; media: Media; name?: string; canvas: string; dark?: boolean }
  | { kind: 'ticker'; rows: Media[][]; canvas: string }
  | { kind: 'stack'; media: Media[]; canvas?: string }
  | { kind: 'gallery'; media: Media[]; cols?: 2 | 3; wideFirst?: boolean; canvas: string }
  | { kind: 'compare'; before: Media; after: Media; canvas: string }
)

export type Case = {
  slug: string
  name: string
  title: [string, string]
  sub: string
  tags: string[]
  facts: [string, string][]
  concept?: string
  stats?: [string, string][]
  about?: string
  why?: string
  opportunity?: string
  quote?: { text: string; name: string; role: string; avatar: string; logo: string }
  cover: string
  reel: ReelShot[]
  challenge?: { label: string; intro: string; items: [string, string][] }
  sections: Section[]
  results: { label: string; body: string; note?: string }
  learned?: string
  disclaimer?: string
  live?: string
  next: string
}

/* ---------- media ---------- */
const P = (s: string) => (n: string) => `/work/${s}/${n}.jpg`
const page = (s: string, k: number) => img(`/work/${s}/shots/p-${k}.jpg`, 900, 570)
const ap = (n: string) => img(`/work/apptics/shots/${n}.jpg`, 900, 570)
const pc = P('pcos-pal'), ss = P('spacesheep'), nx = P('nodex'), dv = P('devlop-ai'), al = P('almanac')

const M = {
  pcosScroll: vid('/media/pcos-pal/pcos-pal-landing-page-design', 1440, 932, 'PCOS Pal landing page, scrolling'),
  pcosHero: vid('/media/pcos-pal/rec-2026-05-07-at-7-34-18-pm', 1280, 958, 'The PCOS Pal hero in motion'),
  ssScroll: vid('/media/spacesheep/spacesheep-full-landing-page', 1440, 1014, 'SpaceSheep site, scrolling'),
  ssBrand: vid('/media/spacesheep/spacesheep-branding', 1280, 720, 'SpaceSheep brand in motion'),
  ssLogo: vid('/media/spacesheep/spacesheep-logo-animation-v2', 1080, 1080, 'The sheep mark animating'),
  ssTldr: vid('/media/spacesheep/spacesheep-01-tldr', 1080, 1350, 'TL;DR post, animated'),
  ssMock: [1, 2, 3, 4].map((k) => img(`/media/spacesheep/spacesheep-mockup-${k}.jpg`, 1080, 1350)),
  ssPosts: [img('/media/spacesheep/spacesheep-posts-1.jpg', 1600, 900), img('/media/spacesheep/spacesheep-posts-2.jpg', 1600, 900)],
  alScroll: vid('/media/almanac/almanac-full-landing-page', 1440, 1018, 'Almanac site, scrolling'),
  alClips: [
    vid('/media/almanac/almanac-hero-section', 1280, 886, 'Hero'), vid('/media/almanac/almanac-bentos', 1280, 1014, 'Bentos'),
    vid('/media/almanac/almanac-message', 1280, 714, 'Text it the work'), vid('/media/almanac/almanac-pricing', 1280, 1080, 'Pricing'),
    vid('/media/almanac/almanac-footer', 1280, 798, 'Footer'),
  ],
  dvScroll: vid('/work/devlop-ai/cover', 960, 720, 'DevlopAI page, scrolling'),
  nxScroll: vid('/work/nodex/cover', 960, 720, 'Nodex page, scrolling'),
  apWorks: vid('/media/apptics/apptics-works', 1280, 720, 'Apptics pages in motion'),
}
const flat = (s: string, ids: number[]) => ids.map((k) => page(s, k))
const sq = (src: string, w: number, h: number) => img(src, w, h)

export const CASES: Case[] = [
  /* ================================================================ Apptics */
  {
    slug: 'apptics', name: 'Apptics',
    title: ['Seven products. Seven landing pages. ', 'One design partner.'],
    sub: 'We were Apptics’ design team on retainer, designing and writing the landing pages for its family of Shopify growth products, from payments to ad accounts to coaching.',
    tags: ['Landing pages', 'Copywriting', 'Brand identity', 'Social posts'],
    facts: [['Client', 'Apptics'], ['Industry', 'Shopify growth and payments'], ['What we did', '7 landing pages, Stealth brand identity, copy, social posts'], ['Engagement', 'Monthly design retainer, 2025']],
    stats: [['7', 'Landing pages, designed and written'], ['1', 'Brand identity built from scratch (Stealth)'], ['Monthly', 'Retainer: one design partner for every launch']],
    quote: { text: 'Prem did outstanding work for our team, delivering high-quality funnels and websites at an impressive speed. He consistently excelled at turning requirements into clean, modern, and visually compelling designs.', name: 'Jai', role: 'Founder, Apptics', avatar: 'axHoISSUHEY1GLURGxp6pl4tcQ.png', logo: 'logo-apptics.svg' },
    cover: href('/work/apptics/cover.jpg'),
    reel: reel([M.apWorks, ...['crm-1', 'stealth-1', 'payments-2', 'max-1', 'theme-1', 'affiliate-1', 'learn-1', 'stealth-3', 'crm-3', 'payments-5', 'max-3', 'theme-4', 'learn-4', 'stealth-5', 'crm-5', 'affiliate-4', 'payments-7', 'learn-6'].map(ap), M.apWorks]),
    challenge: {
      label: 'The challenge', intro: 'Apptics gives Shopify brands payments, a subscription CRM, ad accounts, a growth service, a store theme and a coaching program. Each one is its own product, sold to its own buyer.',
      items: [
        ['Seven products, one family.', 'Each page had to speak to its own buyer without Apptics looking like seven companies.'],
        ['Buyers who’ve been burned.', 'Banned ad accounts, frozen payouts, agencies that overpromised. They don’t trust easily.'],
        ['Launches kept coming.', 'New offers every few weeks, so pages had to be fast to design and easy to extend.'],
      ],
    },
    sections: [
      { kind: 'video', id: 'family', label: 'The family', title: ['Seven pages, ', 'one hand.'], body: 'Every launch in one system, so the family reads as one brand.', media: M.apWorks, canvas: '#e9ecfb' },
      ...([
        ['crm', 'Apptics CRM', ['Your Full Stack MRR ', 'Ecommerce Engine'], 'Subscription revenue for Shopify brands, with the math shown in numbers, not adjectives.', '#100e26', true, ['crm-1', 'crm-2', 'crm-4', 'crm-6']],
        ['payments', 'Apptics Payments', ['Your payment processor is one bad month away ', 'from shutting you down'], 'The most fear-led page in the set, closing on a 10-day approval and an application form.', '#e9ecfb', false, ['payments-2', 'payments-3', 'payments-6', 'payments-7']],
        ['stealth', 'Apptics Stealth', ['Keep your ads running. ', 'Always.'], 'A new brand and page for replacement ad accounts: black and gold, a stealth-jet mark, calm copy.', '#0c0c0d', true, ['stealth-1', 'stealth-2', 'stealth-4', 'stealth-6']],
        ['max', 'Apptics MAX', ['Maximize your ROAS. ', 'Break through creative plateaus.'], 'Objection-led and long-form, for founders who already spend heavily on ads.', '#efeafd', false, ['max-1', 'max-2', 'max-4', 'max-6']],
        ['theme', 'Apptics Theme', ['Build branded Shopify stores ', 'that convert'], 'Three-step setup, a comparison table and a $1 trial.', '#e6f0fd', false, ['theme-1', 'theme-2', 'theme-5', 'theme-7']],
        ['affiliate', 'Apptics Affiliate', ['Earn big with the fastest growing ', 'Shopify subscription platform'], 'A partner page that doubles as a map of the whole product family.', '#e8eefc', false, ['affiliate-1', 'affiliate-4', 'affiliate-5', 'affiliate-1']],
        ['learn', 'Apptics Learn', ['The academy ', 'page'], 'An application funnel built on the founder’s story, student results and a countdown.', '#0f0b20', true, ['learn-1', 'learn-2', 'learn-5', 'learn-7']],
      ] as const).map(([slug, name, title, body, canvas, dark, side]): Section => ({ kind: 'page', id: slug, label: name, title: [title[0], title[1]], body, page: href(`/work/apptics/${slug}.jpg`), name, canvas, dark, side: side.map(ap) })),
    ],
    results: { label: 'Results', body: 'On a monthly retainer we designed and wrote seven landing pages across Apptics’ product launches, and built the Stealth brand from scratch.', note: 'These are what we shipped. Apptics’ own results belong to Apptics.' },
    learned: 'People don’t buy features, they buy relief from one fear. So every page names it, shows proof, then removes the risk.',
    next: 'pcos-pal',
  },
  /* ================================================================ PCOS Pal */
  {
    slug: 'pcos-pal', name: 'PCOS Pal',
    title: ['A women’s health app that earns trust ', 'from the first scroll.'],
    sub: 'PCOS Pal had a working app and a clear mission. We gave it a site, a character and an App Store page that speak to women who’ve been let down before.',
    tags: ['Website', 'Framer build', 'Illustration', 'App Store', 'Copywriting'],
    facts: [['Client', 'PCOS Pal (Slayyy, Inc.)'], ['Industry', 'Women’s health, AI'], ['What we did', 'Landing page, copy, character, Framer build, App Store screenshots, ad creative'], ['Timeline', 'Jan–Feb 2026, then ongoing']],
    stats: [['4.7★', 'App Store rating from about 2.7K reviews (their product, not our number)'], ['4', 'More projects after the first landing page'], ['8', 'Sections, in the order a doubtful reader needs them']],
    quote: { text: 'Prem did a great job bringing our vision to life. He was very open to feedback and worked through multiple iterations without rushing the process. He also took the initiative on the copy after researching our product, and handled the Framer development smoothly.', name: 'Henry', role: 'Founder, PCOS Pal', avatar: 'hwJWhgA1S2iAt8IfV1F2IRU7M6Q.png', logo: 'logo-pcospal.svg' },
    cover: href(pc('cover')),
    reel: reel([M.pcosHero, M.pcosScroll, page('pcos-pal', 2), page('pcos-pal', 3), img(pc('hero'), 1600, 1063), page('pcos-pal', 4), page('pcos-pal', 5), page('pcos-pal', 1), img(pc('directions'), 1600, 900), page('pcos-pal', 6), page('pcos-pal', 7)]),
    challenge: {
      label: 'The challenge', intro: 'PCOS Pal is an AI-powered app that helps women manage PCOS day to day. The product worked. The way it was presented didn’t yet match it.',
      items: [
        ['A skeptical audience.', 'Failed diets, generic trackers, dismissive advice. Another wellness app promising change looks like more of the same.'],
        ['A story that didn’t land.', 'The App Store screenshots listed features but told no story, and looked like every other wellness app.'],
        ['Web and app felt like two products.', 'The site and the App Store page needed one visual language.'],
      ],
    },
    sections: [
      { kind: 'gallery', id: 'directions', label: 'Directions explored', title: ['Four heroes. ', 'One idea that stuck.'], body: 'Three concepts were rejected. The approved one puts a woman between a confusing old world and a clear new one, split into blue and pink, and that idea became the heart of the brand.', canvas: '#fbf3e6', cols: 2, wideFirst: true, media: [img(pc('directions'), 1600, 900, 'Three rejected hero concepts beside the approved one'), img(pc('hero'), 1600, 1063, 'The approved hero'), img(pc('moodboard'), 1600, 1031, 'Moodboards and explorations')] },
      { kind: 'video', id: 'landing', label: 'The landing page', title: ['Validation first, ', 'features later.'], body: 'Eight sections in the order a doubtful reader needs them: the pain points she’ll recognise, myth vs reality, a three-step flow, reviews, FAQ, one next step.', media: M.pcosScroll, name: 'pcospal.com', canvas: '#efe6ff' },
      { kind: 'stack', id: 'framer', label: 'Built in Framer', title: ['Designed by us, ', 'built by us.'], body: 'An animated split-world hero with a scrolling ticker, floating speech bubbles, scroll effects, a review carousel and an FAQ, responsive on every screen. She carries the whole site: the hero, every pain point, the closing call to action.', media: [M.pcosHero, page('pcos-pal', 2), page('pcos-pal', 3)] },
      { kind: 'compare', id: 'appstore', label: 'App Store screenshots', title: ['Eight screens, ', 'one story.'], body: 'We audited the old screenshots, studied the top health and AI apps, then wrote the headlines before the visuals, in the same system as the site.', before: img(pc('before'), 1600, 675, 'The old App Store screenshots'), after: img(pc('after'), 1600, 496, 'The new App Store screenshots'), canvas: '#f3efff' },
      { kind: 'ticker', id: 'research', label: 'The audit', title: ['We read the category ', 'before drawing anything.'], body: 'Forums, Reddit threads, app reviews and the top health and AI apps on the store.', canvas: '#14121a', rows: [[img(pc('research'), 1600, 995), page('pcos-pal', 4), page('pcos-pal', 6), page('pcos-pal', 1)], [page('pcos-pal', 5), img(pc('after'), 1600, 496), page('pcos-pal', 7), page('pcos-pal', 3)]] },
    ],
    results: { label: 'Results', body: 'PCOS Pal came back for four more projects after the first landing page: the Framer build, App Store screenshots and ad testing. The app holds a 4.7★ rating from about 2.7K reviews.', note: 'That rating belongs to their product. Our job was to make the first impression live up to it.' },
    learned: 'Women with PCOS kept telling us the same thing: nobody listens. So the page names what she’s been through before it shows a single feature.',
    live: 'https://pcospal.com',
    next: 'devlop-ai',
  },
  /* ================================================================ DevlopAI */
  {
    slug: 'devlop-ai', name: 'DevlopAI',
    title: ['Making “build an app with one prompt” ', 'feel real.'],
    sub: 'DevlopAI turns a sentence into a working Android and iOS app. We designed a landing page that shows the magic instead of describing it.',
    tags: ['Website', 'Landing page'],
    facts: [['Client', 'DevlopAI'], ['Industry', 'AI app builder (no-code)'], ['What we did', 'Landing page design'], ['Platforms', 'Android and iOS apps from a prompt']],
    about: 'DevlopAI lets anyone describe an app in plain English and get a real mobile app back, with a backend, ready to preview and export. No code, no dev team.',
    quote: { text: 'Prem did a really great job. Designs were super cool and clean, loved the overall vibe. He was quick, shared updates regularly, and understood what we needed.', name: 'Abdul', role: 'Founder, DevlopAI', avatar: 'VZHkKjuO4B8MVem7Z4e6cfPA0.png', logo: 'logo-devlop.svg' },
    cover: href(dv('cover')),
    reel: reel([M.dvScroll, ...flat('devlop-ai', [1, 2, 3]), M.dvScroll, ...flat('devlop-ai', [4, 5, 1, 2, 3, 4, 5])]),
    challenge: {
      label: 'The challenge', intro: 'Every AI builder says “idea to app”. DevlopAI needed a page for solo builders and indie makers that proves it at a glance.',
      items: [
        ['A crowded promise.', 'Every AI builder says “idea to app.” The page had to prove it, not repeat it.'],
        ['A non-technical audience.', 'Solo builders need to understand the product in one look, without jargon.'],
        ['Free to paid.', 'Starting free had to be effortless, and upgrading had to feel natural.'],
      ],
    },
    sections: [
      { kind: 'gallery', id: 'direction', label: 'The direction', title: ['The product is ', 'the hero.'], body: 'Dark, calm and premium, with violet light. The prompt box sits right in the hero, so the first thing a visitor sees is the product: type an idea, pick a style, build.', canvas: '#0d0b14', cols: 2, wideFirst: true, media: flat('devlop-ai', [1, 2, 3]) },
      { kind: 'page', id: 'page', label: 'The page', title: ['From prompt ', 'to pricing.'], body: 'How it works in three steps, a feature bento, a carousel of apps built by makers so visitors picture their own, then three plans named for who they’re for.', page: href(dv('site')), name: 'DevlopAI', canvas: '#191428', dark: true, side: flat('devlop-ai', [2, 3, 4, 5]) },
      { kind: 'ticker', id: 'details', label: 'Details', title: ['Every section, ', 'one idea.'], body: 'The bento, the maker carousel and the plans, up close.', canvas: '#0d0b14', rows: [flat('devlop-ai', [2, 4, 1]), flat('devlop-ai', [3, 5, 2])] },
    ],
    results: { label: 'Results', body: 'We designed the full landing page, from the hero prompt box to pricing, with regular updates along the way.', note: 'DevlopAI’s own results belong to DevlopAI.' },
    next: 'spacesheep',
  },
  /* ================================================================ SpaceSheep */
  {
    slug: 'spacesheep', name: 'SpaceSheep', concept: 'Unsolicited concept',
    title: ['A brand your team ', 'actually wants to read.'],
    sub: 'An unsolicited rebrand and website for SpaceSheep, the reading layer for agent work. Two brand directions, one live site.',
    tags: ['Unsolicited concept', 'Brand identity', 'Website', 'Social'],
    facts: [['Company', 'SpaceSheep'], ['Category', 'AI agents, developer tools'], ['What we made', 'Logo, two brand systems, social campaign, live landing page'], ['Status', 'Concept, not commissioned']],
    why: 'Agents write thousands of words nobody reads. SpaceSheep turns that output into one living page a team can read, comment on and build on. A product that clear deserved a brand just as clear.',
    opportunity: 'Developer-tool brands blur together: dark mode, a gradient, a generic glyph. SpaceSheep had something rare, a name with a character in it. So we made the sheep the brand.',
    cover: href(ss('cover')),
    reel: reel([M.ssBrand, img(ss('pasture-1'), 1200, 668), M.ssLogo, img(ss('pasture-4'), 1200, 668), M.ssMock[0], img(ss('flock-1'), 1200, 672), M.ssTldr, img(ss('pasture-6'), 1200, 668), img(ss('flock-4'), 1200, 672), M.ssMock[2], page('spacesheep', 1), img(ss('flock-6'), 1200, 672), M.ssMock[1], page('spacesheep', 3)]),
    sections: [
      { kind: 'video', id: 'mark', label: 'The mark', title: ['A cloud of a sheep, ', 'on a grid.'], body: 'Friendly enough to remember, serious enough for an engineering team to trust.', media: M.ssBrand, canvas: '#121513', dark: true },
      { kind: 'gallery', id: 'pasture', label: 'Direction A · Pasture (final)', title: ['Green, from forest ', 'to fresh lime.'], body: 'It holds up as an app icon, a browser tab, a pattern, stickers and a cap.', canvas: '#121513', cols: 2, media: [1, 2, 3, 4, 5, 6].map((k) => img(ss(`pasture-${k}`), 1200, 668)) },
      { kind: 'stack', id: 'flock', label: 'Direction B · Flock Terminal', title: ['Agents write in tokens. ', 'Teams read in shapes.'], body: 'A pixel sheep in a terminal-native style, with an Ember palette of Signal orange, Sun yellow and Pink, pixel icons and ASCII textures.', media: [1, 4, 6, 3].map((k) => img(ss(`flock-${k}`), 1200, 672)) },
      { kind: 'ticker', id: 'social', label: 'The social campaign', title: ['Sell the problem ', 'before the product.'], body: '“Your agent wrote 4,000 words. TL;DR.” · “Read less.” · “One link.” · “Everyone sent a transcript. You sent a space.”', canvas: '#1b1e1b', rows: [[M.ssTldr, ...M.ssMock.slice(0, 2), ...[1, 2, 3].map((k) => sq(ss(`social-${k}`), 800, 1002))], [...M.ssMock.slice(2), M.ssLogo, ...[4, 5, 6].map((k) => sq(ss(`social-${k}`), 800, 1002))]] },
      { kind: 'video', id: 'site', label: 'The website', title: ['Designed and built, ', 'live today.'], body: 'It opens with “Jump on a space with your team and your AI”, shows a real space with live comments, walks through Ask → Ship → Read together, then use cases, security and pricing.', media: M.ssScroll, name: 'spacesheepconcept.vercel.app', canvas: '#0e1a10', dark: true },
    ],
    results: { label: 'What we’d do next', body: 'Extend the system into the product itself: space templates, empty states and the share view, so every link a user sends carries the brand.' },
    disclaimer: 'This is a self-initiated concept. SpaceSheep did not commission it, and it is not affiliated with them.',
    live: 'https://spacesheepconcept.vercel.app/',
    next: 'almanac',
  },
  /* ================================================================ Almanac */
  {
    slug: 'almanac', name: 'Almanac', concept: 'Unsolicited concept',
    title: ['Showing an AI employee at work, ', 'not just describing one.'],
    sub: 'An unsolicited website concept for Almanac, the AI employee that knows your company. Every section shows the product doing a real job.',
    tags: ['Unsolicited concept', 'Website', 'Copywriting', 'Motion'],
    facts: [['Company', 'Almanac'], ['Category', 'AI agents for teams'], ['What we made', 'Full landing page: copy, design, motion, build'], ['Status', 'Concept, not commissioned']],
    why: '“AI employee” is one of the most crowded phrases in software. Almanac does something specific: it remembers your company’s context across every tool and does the work before you ask.',
    opportunity: 'Most agent sites share one layout: a gradient, a chat box, a logo strip. We wanted Almanac to feel like a calm, capable colleague, so every section shows a finished piece of work.',
    cover: href(al('cover')),
    reel: reel([...M.alClips, ...flat('almanac', [2, 3, 4, 5, 6, 7, 8])]),
    challenge: {
      label: 'The story the page tells', intro: 'Six beats, each one a real job instead of a feature list.',
      items: [
        ['The problem.', '“Your company lives in forty tabs. And in your head.” The same day, without and with Almanac.'],
        ['How it works.', 'Connect once, it learns, then it works. By morning it knows your company.'],
        ['Company brain.', 'A wiki that writes itself, every fact linked to the thread it came from.'],
        ['Use cases by team.', 'Founders, engineering, sales, ops, each shown as finished work.'],
        ['Text it the work.', 'It runs on its own computer in the cloud and texts you when it’s done.'],
        ['Why Almanac.', 'A comparison against chat AI and workflow builders.'],
      ],
    },
    sections: [
      { kind: 'video', id: 'site', label: 'The website', title: ['A calm colleague, ', 'not another chatbot.'], body: 'Designed, written and built by us, with quiet motion: words blur in, notifications land, numbers tick up.', media: M.alScroll, name: 'almanac-concept.vercel.app', canvas: '#ecebff' },
      { kind: 'gallery', id: 'motion', label: 'Motion', title: ['Every section ', 'does a job.'], body: 'The hero orb, the bentos, texting it the work, pricing and the footer, each one moving.', canvas: '#f4f6fb', cols: 2, wideFirst: true, media: M.alClips },
      { kind: 'stack', id: 'look', label: 'The look', title: ['Wisdom, ', 'not hype.'], body: 'A white page with glowing violet-to-cyan windows, a slow mesh gradient, fine rain lines and glass chips. Greek pillars and painted clouds, set in Inter Display with Reckless serif emphasis.', media: flat('almanac', [1, 3, 5]) },
    ],
    results: { label: 'What we’d do next', body: 'Carry the same storytelling into onboarding, so the first ten minutes in the product feel like the website promised.' },
    disclaimer: 'This is a self-initiated concept. Almanac did not commission it, and it is not affiliated with them.',
    live: 'https://almanac-concept.vercel.app/',
    next: 'nodex',
  },
  /* ================================================================ Nodex */
  {
    slug: 'nodex', name: 'Nodex', concept: 'Self-initiated concept',
    title: ['A name, a brand, a dashboard and a site, ', 'from a blank page.'],
    sub: 'Nodex is a fictional Web3 infrastructure company we invented to show the whole job end to end: naming, identity, product and launch site.',
    tags: ['Self-initiated concept', 'Naming', 'Brand identity', 'Product design', 'Website'],
    facts: [['Company', 'Nodex (fictional)'], ['Category', 'Decentralized data infrastructure'], ['What we made', 'Name, logo, brand system, isometric icons, dashboard, 12-section landing page, copy'], ['Timeline', 'Apr–May 2026']],
    why: 'Most portfolios show one slice of a project. Nodex shows what one team can do when it owns the whole thing, from the name to the last line of copy.',
    opportunity: 'Web3 infrastructure brands look alike: neon gradients, crypto clichés and dashboards nobody can read. The goal was to make a complex category feel calm and easy to trust.',
    cover: href(nx('cover')),
    reel: reel([M.nxScroll, ...[1, 2, 4, 6, 8].map((k) => img(nx(`brand-${k}`), 1200, 669)), M.nxScroll, ...flat('nodex', [1, 2, 3, 5, 6, 8])]),
    sections: [
      { kind: 'stack', id: 'mark', label: 'The name and the mark', title: ['Nodes, plus index. ', 'Drawn on a grid.'], body: 'The N is built from three offset blocks, like data moving between nodes. A first yellow-and-black direction felt like every crypto brand, so we dropped it for dark surfaces and restrained light.', media: [1, 3, 4].map((k) => img(nx(`brand-${k}`), 1200, 669)) },
      { kind: 'gallery', id: 'colour', label: 'Two colourways', title: ['Electric blue, ', 'ember orange.'], body: 'One mark, two moods, with matching isometric icons for storage, compute, cloud and security.', canvas: '#1a1410', cols: 2, media: [2, 6, 5, 8].map((k) => img(nx(`brand-${k}`), 1200, 669)) },
      { kind: 'gallery', id: 'dashboard', label: 'The dashboard', title: ['The few numbers ', 'an operator checks first.'], body: 'The first version tried to show everything and became too dense, so we started over. Detail now sits one click away.', canvas: '#0b1020', cols: 2, wideFirst: true, media: [page('nodex', 5)] },
      { kind: 'page', id: 'site', label: 'The landing page', title: ['Twelve sections, ', 'one idea each.'], body: 'From “Your data, everywhere.” through how the network stores data, a live dashboard preview, what happens when systems fail, pricing, team stories and FAQ.', page: href(nx('site')), name: 'Nodex', canvas: '#0d0f1a', dark: true, side: flat('nodex', [2, 3, 6, 8]) },
    ],
    results: { label: 'Why it matters', body: 'One team took Nodex from a blank page to a name, a brand, a product and a launch site, the same path we take with founders.' },
    disclaimer: 'Nodex is fictional. It is a self-initiated concept, not client work.',
    next: 'apptics',
  },
]

export const caseOf = (slug: string) => CASES.find((c) => c.slug === slug)
export const caseSlug = (path: string) => { const m = path.match(/^\/work\/([\w-]+)/); return m && caseOf(m[1]) ? m[1] : null }

/** The scroll spy for a case study, built from the sections it has. */
export function spyOf(c: Case): Sections {
  return [
    ['top', 'Overview'],
    ...(c.quote ? [['words', 'In their words'] as const] : [['why', 'Why we made it'] as const]),
    ...(c.challenge ? [['challenge', c.challenge.label] as const] : []),
    ...c.sections.map((s) => [s.id, s.label.split(' · ')[0]] as const),
    ['results', c.results.label],
    ...(c.learned ? [['learned', 'What we learned'] as const] : []),
    ['next', 'Next'],
  ]
}
