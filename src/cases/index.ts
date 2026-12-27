import { href } from '@/lib/route'

/* The case studies, in brief: what the nav, the home page and /work need to list
   them. The stories themselves are in src/cases and load with the case page. */

export const CRAFTS = ['Brand', 'Website', 'Product', 'Copy', 'Motion', 'Social'] as const
export type Craft = (typeof CRAFTS)[number]
export type CaseBrief = {
  slug: string
  name: string
  /** one line: what it is */
  line: string
  /** what we made, or what came of it */
  made: string
  /** a paying client, or a concept nobody asked for */
  kind: 'Client' | 'Concept'
  crafts: Craft[]
  /** the colour its work stands on */
  tone: string
  /** four pieces of it, for a quick look from the card (public/work/<slug>/peek-1…4.webp) */
  peek: [string, string, string, string]
  /** its loop: where to begin (seconds) and how much of the height to show, from the top */
  loop?: { start?: number; keep?: number }
}

/* the order is the reading order: each case hands over to the next, and the last to the first */
export const CASES: CaseBrief[] = [
  { slug: 'apptics', name: 'Apptics', line: 'Seven landing pages and a brand for a family of Shopify products', made: '7 pages, 1 brand identity, on a monthly retainer', kind: 'Client', crafts: ['Website', 'Brand', 'Copy', 'Social'], tone: '#e7e9fd', peek: ['Payments', 'Stealth', 'MAX', 'Affiliate'], loop: { start: 0.52 } },
  { slug: 'pcos-pal', name: 'PCOS Pal', line: 'A health app that earns trust from the first scroll', made: 'Site, character, Framer build, App Store page', kind: 'Client', crafts: ['Website', 'Brand', 'Copy', 'Motion'], tone: '#ece6ff', peek: ['Myth and reality', 'A hero we dropped', 'App Store screens', 'The last section'] },
  { slug: 'devlop-ai', name: 'DevlopAI', line: 'A landing page that shows an AI app builder at work', made: 'Landing page, from prompt box to pricing', kind: 'Client', crafts: ['Website'], tone: '#17141f', peek: ['Three steps', 'What it does', 'Apps by makers', 'Plans'] },
  { slug: 'spacesheep', name: 'SpaceSheep', line: 'Two brand directions and a live site for the reading layer for agent work', made: 'Logo, 2 brand systems, campaign, live site', kind: 'Concept', crafts: ['Brand', 'Website', 'Social', 'Motion'], tone: '#11180f', peek: ['The logo', 'Stickers and a cap', 'The other direction', 'The website'] },
  { slug: 'almanac', name: 'Almanac', line: 'A site that shows an AI employee doing real work', made: 'Copy, design, motion and build', kind: 'Concept', crafts: ['Website', 'Copy', 'Motion'], tone: '#e9e8ff', peek: ['The problem', 'Company brain', 'Text it the work', 'Pricing'], loop: { keep: 0.85 } },
  { slug: 'nodex', name: 'Nodex', line: 'A name, a brand, a dashboard and a site from a blank page', made: 'Name, identity, dashboard, 12-section site', kind: 'Concept', crafts: ['Brand', 'Product', 'Website', 'Copy'], tone: '#101218', peek: ['The logo', 'The icons', 'The dashboard', 'When a node fails'] },
]

export const caseOf = (slug: string) => CASES.find((c) => c.slug === slug)
export const caseSlug = (path: string) => { const m = path.match(/^\/work\/([\w-]+)\/?$/); return m && caseOf(m[1]) ? m[1] : null }
/** the card's picture (3:2), a small one for menus and lists, and the loop it plays when you lean on it */
export const coverOf = (slug: string) => ({ still: href(`/work/${slug}/card.webp`), thumb: href(`/work/${slug}/thumb.webp`), loop: href(`/work/${slug}/cover.mp4`) })
export const peekOf = (slug: string, i: number) => href(`/work/${slug}/peek-${i + 1}.webp`)
/** the cases either side of this one */
export const around = (slug: string) => { const i = CASES.findIndex((c) => c.slug === slug), n = CASES.length; return { prev: CASES[(i - 1 + n) % n], next: CASES[(i + 1) % n], at: i + 1, of: n } }
