import { href } from '@/lib/route'
import type { Sections } from '@/components/SectionNav'

/* Every case study after Apptics is built from this data by one template
   (src/pages/CaseStudy.tsx), in the same shape as the Apptics page: hero and
   facts, overview, the WebGL showreel, the problem, one canvas per
   deliverable, close ups, results, one line on what we learned, next. */

const w = (slug: string) => (n: string) => href(`/work/${slug}/${n}.jpg`)
const shots = (slug: string, ids: number[]) => ids.map((k) => href(`/work/${slug}/shots/p-${k}.jpg`))

export type Img = { src: string; ratio?: string; wide?: boolean; alt?: string }
export type Section =
  | { kind: 'page'; id: string; label: string; title: [string, string]; body: string; page: string; name: string; canvas: string; dark?: boolean; side: string[]; live?: string }
  | { kind: 'gallery'; id: string; label: string; title: [string, string]; body: string; images: Img[]; cols?: 2 | 3; canvas: string }
  | { kind: 'compare'; id: string; label: string; title: [string, string]; body: string; before: string; after: string; canvas: string }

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
  covers: [string, string, string]
  cover: string
  reel: string[]
  challenge?: { label: string; intro: string; items: [string, string][] }
  sections: Section[]
  details: string[]
  results: { label: string; body: string; note?: string }
  learned?: string
  disclaimer?: string
  live?: string
  next: string
}

const pcos = w('pcos-pal'), dev = w('devlop-ai'), ss = w('spacesheep'), al = w('almanac'), nx = w('nodex')

export const CASES: Case[] = [
  {
    slug: 'pcos-pal', name: 'PCOS Pal',
    title: ['A women’s health app that earns trust ', 'from the first scroll.'],
    sub: 'PCOS Pal had a working app and a clear mission. We gave it a site, a character and an App Store page that speak to women who’ve been let down before.',
    tags: ['Website', 'Framer build', 'Illustration', 'App Store', 'Copywriting'],
    facts: [['Client', 'PCOS Pal (Slayyy, Inc.)'], ['Industry', 'Women’s health, AI'], ['What we did', 'Landing page, copy, character, Framer build, App Store screenshots, ad creative'], ['Timeline', 'Jan–Feb 2026, then ongoing']],
    stats: [['4.7★', 'App Store rating from about 2.7K reviews (their product, not our number)'], ['4', 'More projects after the first landing page'], ['8', 'Sections, in the order a doubtful reader needs them']],
    quote: { text: 'Prem did a great job bringing our vision to life. He was very open to feedback and worked through multiple iterations without rushing the process. He also took the initiative on the copy after researching our product, and handled the Framer development smoothly.', name: 'Henry', role: 'Founder, PCOS Pal', avatar: 'hwJWhgA1S2iAt8IfV1F2IRU7M6Q.png', logo: 'logo-pcospal.svg' },
    covers: [href('/work/pcos-pal/shots/p-2.jpg'), href('/work/pcos-pal/shots/p-1.jpg'), href('/work/pcos-pal/shots/p-5.jpg')],
    cover: pcos('cover'),
    reel: [...shots('pcos-pal', [1, 2, 3, 4, 5, 6, 7]), pcos('after'), pcos('hero'), pcos('directions')],
    challenge: {
      label: 'The challenge', intro: 'PCOS Pal is an AI-powered app that helps women manage PCOS day to day. The product worked. The way it was presented didn’t yet match it.',
      items: [
        ['A skeptical audience.', 'Failed diets, generic trackers, dismissive advice. Another wellness app promising change looks like more of the same.'],
        ['A story that didn’t land.', 'The App Store screenshots listed features but told no story, and looked like every other wellness app.'],
        ['Web and app felt like two products.', 'The site and the App Store page needed one visual language.'],
      ],
    },
    sections: [
      { kind: 'gallery', id: 'directions', label: 'Directions explored', title: ['Four heroes. ', 'One idea that stuck.'], body: 'Three concepts were rejected. The approved one puts a woman between a confusing old world and a clear new one, split into blue and pink, and that idea became the heart of the brand.', canvas: '#fbf3e6', cols: 2, images: [{ src: pcos('directions'), wide: true, ratio: '16/9', alt: 'Three rejected hero concepts beside the approved one' }, { src: pcos('hero'), ratio: '3/2', alt: 'The approved hero' }, { src: pcos('moodboard'), ratio: '3/2', alt: 'Moodboards and explorations' }] },
      { kind: 'page', id: 'landing', label: 'The landing page', title: ['Validation first, ', 'features later.'], body: 'Eight sections in the order a doubtful reader needs them: the pain points she’ll recognise, myth vs reality, a three-step product flow, reviews, FAQ, one next step.', page: pcos('site'), name: 'pcospal.com', canvas: '#efe6ff', side: shots('pcos-pal', [2, 4, 5, 6]), live: 'https://pcospal.com' },
      { kind: 'gallery', id: 'character', label: 'The character', title: ['One woman, ', 'everywhere she looks.'], body: 'She carries the whole site: the split-world hero, every pain point, the closing call to action. Built in Framer by us, with a scrolling ticker, floating speech bubbles and scroll effects.', canvas: '#ffe9f1', cols: 3, images: [{ src: href('/work/pcos-pal/shots/p-2.jpg'), ratio: '4/5' }, { src: href('/work/pcos-pal/shots/p-3.jpg'), ratio: '4/5' }, { src: href('/work/pcos-pal/shots/p-7.jpg'), ratio: '4/5' }] },
      { kind: 'compare', id: 'appstore', label: 'App Store screenshots', title: ['Eight screens, ', 'one story.'], body: 'We audited the old screenshots, studied the top health and AI apps, then wrote the headlines before the visuals, in the same system as the site.', before: pcos('before'), after: pcos('after'), canvas: '#f3efff' },
    ],
    details: [...shots('pcos-pal', [1, 3, 4, 6]), pcos('research'), pcos('hero')],
    results: { label: 'Results', body: 'PCOS Pal came back for four more projects after the first landing page: the Framer build, App Store screenshots and ad testing. The app holds a 4.7★ rating from about 2.7K reviews.', note: 'That rating belongs to their product. Our job was to make the first impression live up to it.' },
    learned: 'Women with PCOS kept telling us the same thing: nobody listens. So the page names what she’s been through before it shows a single feature.',
    live: 'https://pcospal.com',
    next: 'devlop-ai',
  },
  {
    slug: 'devlop-ai', name: 'DevlopAI',
    title: ['Making “build an app with one prompt” ', 'feel real.'],
    sub: 'DevlopAI turns a sentence into a working Android and iOS app. We designed a landing page that shows the magic instead of describing it.',
    tags: ['Website', 'Landing page'],
    facts: [['Client', 'DevlopAI'], ['Industry', 'AI app builder (no-code)'], ['What we did', 'Landing page design'], ['Platforms', 'Android and iOS apps from a prompt']],
    about: 'DevlopAI lets anyone describe an app in plain English and get a real mobile app back, with a backend, ready to preview and export. No code, no dev team.',
    quote: { text: 'Prem did a really great job. Designs were super cool and clean, loved the overall vibe. He was quick, shared updates regularly, and understood what we needed.', name: 'Abdul', role: 'Founder, DevlopAI', avatar: 'VZHkKjuO4B8MVem7Z4e6cfPA0.png', logo: 'logo-devlop.svg' },
    covers: [href('/work/devlop-ai/shots/p-2.jpg'), href('/work/devlop-ai/shots/p-1.jpg'), href('/work/devlop-ai/shots/p-4.jpg')],
    cover: dev('cover'),
    reel: shots('devlop-ai', [1, 2, 3, 4, 5, 1, 2, 3, 4, 5]),
    challenge: {
      label: 'The challenge', intro: 'Every AI builder says “idea to app”. DevlopAI needed a page for solo builders and indie makers that proves it at a glance.',
      items: [
        ['A crowded promise.', 'Every AI builder says “idea to app.” The page had to prove it, not repeat it.'],
        ['A non-technical audience.', 'Solo builders need to understand the product in one look, without jargon.'],
        ['Free to paid.', 'Starting free had to be effortless, and upgrading had to feel natural.'],
      ],
    },
    sections: [
      { kind: 'gallery', id: 'direction', label: 'The direction', title: ['The product is ', 'the hero.'], body: 'Dark, calm and premium, with violet light. The prompt box sits right in the hero, so the first thing a visitor sees is the product: type an idea, pick a style, build.', canvas: '#0d0b14', cols: 2, images: [{ src: href('/work/devlop-ai/shots/p-1.jpg'), wide: true, ratio: '900/570' }, { src: href('/work/devlop-ai/shots/p-2.jpg'), ratio: '900/570' }, { src: href('/work/devlop-ai/shots/p-3.jpg'), ratio: '900/570' }] },
      { kind: 'page', id: 'page', label: 'The page', title: ['From prompt ', 'to pricing.'], body: 'How it works in three steps, a feature bento, a carousel of apps built by makers so visitors picture their own, then three plans named for who they’re for.', page: dev('site'), name: 'DevlopAI', canvas: '#191428', dark: true, side: shots('devlop-ai', [2, 3, 4, 5]) },
    ],
    details: shots('devlop-ai', [1, 2, 3, 4, 5]),
    results: { label: 'Results', body: 'We designed the full landing page, from the hero prompt box to pricing, with regular updates along the way.', note: 'DevlopAI’s own results belong to DevlopAI.' },
    next: 'spacesheep',
  },
  {
    slug: 'spacesheep', name: 'SpaceSheep', concept: 'Unsolicited concept',
    title: ['A brand your team ', 'actually wants to read.'],
    sub: 'An unsolicited rebrand and website for SpaceSheep, the reading layer for agent work. Two brand directions, one live site.',
    tags: ['Unsolicited concept', 'Brand identity', 'Website', 'Social'],
    facts: [['Company', 'SpaceSheep'], ['Category', 'AI agents, developer tools'], ['What we made', 'Logo, two brand systems, social campaign, live landing page'], ['Status', 'Concept, not commissioned']],
    why: 'Agents write thousands of words nobody reads. SpaceSheep turns that output into one living page a team can read, comment on and build on. A product that clear deserved a brand just as clear.',
    opportunity: 'Developer-tool brands blur together: dark mode, a gradient, a generic glyph. SpaceSheep had something rare, a name with a character in it. So we made the sheep the brand.',
    covers: [ss('flock-1'), ss('pasture-1'), ss('pasture-4')],
    cover: ss('cover'),
    reel: [ss('pasture-1'), ss('pasture-2'), ss('pasture-3'), ss('pasture-4'), ss('flock-2'), ss('flock-4'), ss('flock-6'), ...shots('spacesheep', [1, 2, 3, 5])],
    sections: [
      { kind: 'gallery', id: 'pasture', label: 'Direction A · Pasture (final)', title: ['A cloud of a sheep, ', 'on a grid.'], body: 'A cloud-shaped sheep built on a construction grid, in green from deep forest to fresh lime. It holds up as an app icon, a browser tab, a pattern, stickers and a cap.', canvas: '#121513', cols: 2, images: [1, 2, 3, 4, 5, 6].map((k) => ({ src: ss(`pasture-${k}`), ratio: '1569/874' })) },
      { kind: 'gallery', id: 'flock', label: 'Direction B · Flock Terminal', title: ['Agents write in tokens. ', 'Teams read in shapes.'], body: 'A pixel sheep in a terminal-native style, with an Ember palette of Signal orange, Sun yellow and Pink, pixel icons and ASCII textures.', canvas: '#ececec', cols: 2, images: [1, 2, 3, 4, 5, 6].map((k) => ({ src: ss(`flock-${k}`), ratio: '16/9' })) },
      { kind: 'gallery', id: 'social', label: 'The social campaign', title: ['Sell the problem ', 'before the product.'], body: 'Six posts: “Your agent wrote 4,000 words. TL;DR.” · “Read less.” · “One link.” · “Everyone sent a transcript. You sent a space.”', canvas: '#1b1e1b', cols: 3, images: [1, 2, 3, 4, 5, 6].map((k) => ({ src: ss(`social-${k}`), ratio: '4/5' })) },
      { kind: 'page', id: 'site', label: 'The website', title: ['Designed and built, ', 'live today.'], body: 'It opens with “Jump on a space with your team and your AI”, shows a real space with live comments, walks through Ask → Ship → Read together, then use cases, security and pricing.', page: ss('site'), name: 'spacesheepconcept.vercel.app', canvas: '#0e1a10', dark: true, side: shots('spacesheep', [2, 3, 4, 5]), live: 'https://spacesheepconcept.vercel.app/' },
    ],
    details: [ss('pasture-6'), ss('flock-3'), ss('social-3'), ss('pasture-5'), ss('flock-5'), ss('social-5')],
    results: { label: 'What we’d do next', body: 'Extend the system into the product itself: space templates, empty states and the share view, so every link a user sends carries the brand.' },
    disclaimer: 'This is a self-initiated concept. SpaceSheep did not commission it, and it is not affiliated with them.',
    live: 'https://spacesheepconcept.vercel.app/',
    next: 'almanac',
  },
  {
    slug: 'almanac', name: 'Almanac', concept: 'Unsolicited concept',
    title: ['Showing an AI employee at work, ', 'not just describing one.'],
    sub: 'An unsolicited website concept for Almanac, the AI employee that knows your company. Every section shows the product doing a real job.',
    tags: ['Unsolicited concept', 'Website', 'Copywriting', 'Motion'],
    facts: [['Company', 'Almanac'], ['Category', 'AI agents for teams'], ['What we made', 'Full landing page: copy, design, motion, build'], ['Status', 'Concept, not commissioned']],
    why: '“AI employee” is one of the most crowded phrases in software. Almanac does something specific: it remembers your company’s context across every tool and does the work before you ask.',
    opportunity: 'Most agent sites share one layout: a gradient, a chat box, a logo strip. We wanted Almanac to feel like a calm, capable colleague, so every section shows a finished piece of work.',
    covers: [href('/work/almanac/shots/p-2.jpg'), href('/work/almanac/shots/p-1.jpg'), href('/work/almanac/shots/p-6.jpg')],
    cover: al('cover'),
    reel: shots('almanac', [1, 2, 3, 4, 5, 6, 7, 8, 9]),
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
      { kind: 'page', id: 'site', label: 'The website', title: ['A calm colleague, ', 'not another chatbot.'], body: 'Designed, written and built by us, with quiet motion: words blur in, notifications land, numbers tick up.', page: al('site'), name: 'almanac-concept.vercel.app', canvas: '#ecebff', side: shots('almanac', [2, 4, 5, 7]), live: 'https://almanac-concept.vercel.app/' },
      { kind: 'gallery', id: 'look', label: 'The look', title: ['Wisdom, ', 'not hype.'], body: 'A white page with glowing violet-to-cyan windows, a slow mesh gradient, fine rain lines and glass chips. Greek pillars and painted clouds, set in Inter Display with Reckless serif emphasis.', canvas: '#f4f6fb', cols: 2, images: [{ src: href('/work/almanac/shots/p-1.jpg'), wide: true, ratio: '900/570' }, { src: href('/work/almanac/shots/p-3.jpg'), ratio: '900/570' }, { src: href('/work/almanac/shots/p-5.jpg'), ratio: '900/570' }] },
    ],
    details: shots('almanac', [2, 4, 6, 7, 8, 9]),
    results: { label: 'What we’d do next', body: 'Carry the same storytelling into onboarding, so the first ten minutes in the product feel like the website promised.' },
    disclaimer: 'This is a self-initiated concept. Almanac did not commission it, and it is not affiliated with them.',
    live: 'https://almanac-concept.vercel.app/',
    next: 'nodex',
  },
  {
    slug: 'nodex', name: 'Nodex', concept: 'Self-initiated concept',
    title: ['A name, a brand, a dashboard and a site, ', 'from a blank page.'],
    sub: 'Nodex is a fictional Web3 infrastructure company we invented to show the whole job end to end: naming, identity, product and launch site.',
    tags: ['Self-initiated concept', 'Naming', 'Brand identity', 'Product design', 'Website'],
    facts: [['Company', 'Nodex (fictional)'], ['Category', 'Decentralized data infrastructure'], ['What we made', 'Name, logo, brand system, isometric icons, dashboard, 12-section landing page, copy'], ['Timeline', 'Apr–May 2026']],
    why: 'Most portfolios show one slice of a project. Nodex shows what one team can do when it owns the whole thing, from the name to the last line of copy.',
    opportunity: 'Web3 infrastructure brands look alike: neon gradients, crypto clichés and dashboards nobody can read. The goal was to make a complex category feel calm and easy to trust.',
    covers: [nx('brand-1'), nx('brand-2'), nx('brand-6')],
    cover: nx('cover'),
    reel: [nx('brand-1'), nx('brand-2'), nx('brand-4'), nx('brand-6'), nx('brand-8'), ...shots('nodex', [1, 2, 3, 5, 6, 8])],
    sections: [
      { kind: 'gallery', id: 'mark', label: 'The name and the mark', title: ['Nodes, plus index. ', 'Drawn on a grid.'], body: 'The N is built from three offset blocks, like data moving between nodes, with isometric icons for storage, compute, cloud and security. A first yellow-and-black direction felt like every crypto brand, so we dropped it.', canvas: '#0d0e12', cols: 2, images: [1, 3, 2, 4].map((k) => ({ src: nx(`brand-${k}`), ratio: '1900/1060' })) },
      { kind: 'gallery', id: 'colour', label: 'Two colourways', title: ['Electric blue, ', 'ember orange.'], body: 'One mark, two moods, both on dark surfaces with restrained light.', canvas: '#1a1410', cols: 2, images: [5, 6, 7, 8].map((k) => ({ src: nx(`brand-${k}`), ratio: '1900/1060' })) },
      { kind: 'gallery', id: 'dashboard', label: 'The dashboard', title: ['The few numbers ', 'an operator checks first.'], body: 'The first version tried to show everything and became too dense, so we started over. Detail now sits one click away.', canvas: '#0b1020', cols: 2, images: [{ src: href('/work/nodex/shots/p-5.jpg'), wide: true, ratio: '900/570' }] },
      { kind: 'page', id: 'site', label: 'The landing page', title: ['Twelve sections, ', 'one idea each.'], body: 'From “Your data, everywhere.” through how the network stores data, a live dashboard preview, what happens when systems fail, pricing, team stories and FAQ.', page: nx('site'), name: 'Nodex', canvas: '#0d0f1a', dark: true, side: shots('nodex', [2, 3, 6, 8]) },
    ],
    details: [...shots('nodex', [1, 4, 7, 9]), nx('brand-4'), nx('brand-8')],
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
    ['top', 'Overview'], ['reel', 'Showreel'],
    ...(c.challenge ? [['challenge', c.challenge.label] as const] : []),
    ...c.sections.map((s) => [s.id, s.label.split(' · ')[0]] as const),
    ['details', 'Close up'], ['results', c.results.label],
    ...(c.learned ? [['learned', 'What we learned'] as const] : []),
    ['next', 'Next'],
  ]
}

/** Cards for the next-project link, Apptics included. */
export const NEXT: Record<string, { name: string; desc: string; cover: string }> = {
  apptics: { name: 'Apptics', desc: 'Seven landing pages and a brand for a family of Shopify growth products.', cover: href('/work/apptics/stealth-cover.jpg') },
  ...Object.fromEntries(CASES.map((c) => [c.slug, { name: c.name, desc: c.sub, cover: c.cover }])),
}
