import type { Case } from './types'
import { apptics } from './apptics'
import { pcosPal } from './pcos-pal'
import { devlopAi } from './devlop-ai'
import { spacesheep } from './spacesheep'
import { almanac } from './almanac'
import { nodex } from './nodex'

/* the full stories, by address. Only the case page loads these. */
export const STORIES: Record<string, Case> = Object.fromEntries([apptics, pcosPal, devlopAi, spacesheep, almanac, nodex].map((c) => [c.slug, c]))

/** How long the words take, in minutes: all of them, or only the lines in bold. */
const words = (s: string) => s.split(/\s+/).length
export function minutes(c: Case) {
  let skim = words(c.intro) + words(c.end.body), full = skim + (c.quote ? words(c.quote.text) : 0)
  for (const ch of c.chapters) {
    const l = words(ch.title) + words(ch.lead); skim += l; full += l + (ch.body ?? []).reduce((n, b) => n + words(b), 0)
    for (const b of ch.blocks ?? []) {
      if (b.kind === 'walk') full += b.walk.stops.reduce((n, s) => n + words(s.title + ' ' + s.body) + (s.moments ?? []).reduce((k, m) => k + words(m[0] + ' ' + m[1]), 0), 0)
      if (b.kind === 'hard') full += b.items.reduce((n, i) => n + words(i.join(' ')), 0)
      if (b.kind === 'chose') full += b.rows.reduce((n, r) => n + words(r.join(' ')), 0)
    }
  }
  return { skim: Math.max(1, Math.round(skim / 220)), full: Math.max(1, Math.round(full / 220)) }
}
