import type { Media } from '@/components/kit'
import { href } from '@/lib/route'
import sizes from './sizes.json'

/* A case is a story in chapters. A chapter says one thing (title, one line that
   carries it, a paragraph or two for people who want them) and then shows it with
   one or two blocks. The blocks are the parts in src/components/case.
   In copy, *starred words* are the ones that matter: orange in titles, marked in text. */

export type Shot = Media & { cap?: string }
const SIZE = sizes as unknown as Record<string, [number, number]>
/** a still from public/work, by its name */
export const shot = (k: string, alt = '', cap?: string): Shot => { const [w, h] = SIZE[k] ?? [1440, 900]; if (import.meta.env.DEV && !SIZE[k]) console.warn(`[case] no such shot: ${k}`); return { src: href(`/work/${k}.webp`), r: w / h, alt, cap } }
export const dims = (k: string) => SIZE[k] ?? [1440, 900]
/** a loop from public/, with its poster beside it */
export const loop = (p: string, w: number, h: number, alt = '', cap?: string): Shot => ({ src: href(`${p}.mp4`), poster: href(`${p}.jpg`), video: true, r: w / h, alt, cap })
export const pic = (p: string, w: number, h: number, alt = '', cap?: string): Shot => ({ src: href(p), r: w / h, alt, cap })

/** A page, as the sections it is made of (names in public/work), top to bottom. */
export type WalkPage = { tab: string; url: string; dark?: boolean; tone: string; parts: [key: string, name: string][] }
/** One stop on the walk. `at` is the part to look at; `moments` are several, taken in turn. */
export type WalkStop = { title: string; body: string; page?: number; at?: string; moments?: [name: string, line: string, key: string][] }
export type WalkData = { pages: WalkPage[]; stops: WalkStop[] }

export type BoardData = { name: string; m: Shot; cap: string; spots: [name: string, x: number, y: number, w: number, h: number][] }
export type Swatch = { name: string; hex: string }
export type SwitchSet = { name: string; line: string; shots: Shot[]; swatches: Swatch[] }

export type Block =
  | { kind: 'hard'; items: [string, string][] }
  | { kind: 'quote' }
  | { kind: 'walk'; walk: WalkData }
  | { kind: 'board'; boards: BoardData[] }
  | { kind: 'deck'; cards: { m: Shot; name: string; note: string }[] }
  | { kind: 'flips'; pairs: { now: string; was?: string; name: string }[]; cap: string }
  | { kind: 'switch'; sets: [SwitchSet, SwitchSet]; label: string; pixels?: boolean }
  | { kind: 'strip'; items: Shot[]; cap?: string }
  | { kind: 'clips'; items: { name: string; note: string; m: Shot }[] }
  | { kind: 'figs'; items: Shot[]; cols?: 1 | 2 | 3; tone?: string }
  | { kind: 'window'; m: Shot; url: string; dark?: boolean; tone: string }
  | { kind: 'chose'; rows: [chose: string, because: string, instead: string][] }
  | { kind: 'toy'; toy: 'build' | 'prompt' | 'tabs'; cap: string }

export type Chapter = { id: string; label: string; title: string; lead: string; body?: string[]; blocks?: Block[] }
export type Case = {
  slug: string
  title: string
  intro: string
  facts: [string, string][]
  /** what the page opens on: pages that scroll themselves (one in a window, or three side by side), or a loop */
  cover: { pages: WalkPage[]; m?: undefined } | { m: Shot; pages?: undefined }
  quote?: { text: string; name: string; role: string; avatar: string; logo: string }
  chapters: Chapter[]
  end: { title: string; body: string; note?: string }
  live?: string
}
