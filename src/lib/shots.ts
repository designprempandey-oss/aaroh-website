import { asset } from '@/components/primitives'
import { href } from '@/lib/route'

/* Every shot we can show, tagged for the playground filters.
   (Placeholders until the real playground set is exported.) */
export type Kind = 'Landing pages' | 'Product UI' | 'Brand' | 'Social'
export type Shot = { src: string; kind: Kind; project: string; w: number; h: number }

const home = (id: string, kind: Kind, project: string): Shot => ({ src: asset(`images/${id}.png`), kind, project, w: 480, h: 360 })
const app = (id: string, kind: Kind = 'Landing pages'): Shot => ({ src: href(`/work/apptics/shots/${id}.jpg`), kind, project: 'Apptics', w: 900, h: 570 })

export const HOME_SHOTS: Shot[] = [
  home('LatPMInXm1SQpikAibUn7HcVaY', 'Landing pages', 'DevlopAI'),
  home('YtJgRW4zELPcdh96WLaPYJYN0', 'Brand', 'Nodex'),
  home('fPmsbDRN5B6UfxbfLky13dN2nk', 'Product UI', 'App icons'),
  home('y0NhOb6hoyo9AQunP7hxBisQiXM', 'Landing pages', 'Ascend'),
  home('MjE4biVBPmlmRBSGrHvK6GYaHk', 'Landing pages', 'Apptics'),
  home('7y5kg0jeN0IH5PUKnckwD4dVI', 'Social', 'Apptics'),
  home('FJ191q3fzmT72WT9oYiwkAeUs', 'Product UI', 'Dashboard'),
  home('4n1JChQsCLtfTUHwFugKDQTQML0', 'Landing pages', 'Music AI'),
  home('XHGkAD4lhgctNRUytJGSLNn0Qt4', 'Product UI', 'Settings menu'),
  home('OzbEcpReafl4uz6i1HipnGK3UVo', 'Landing pages', 'Chasi'),
  home('I4Csuhk7jL5sf6k4APjUVDG3R0', 'Landing pages', 'Clarity'),
  home('KLw8Kq6TZ2RxP4V1QxNF6vyrXU', 'Landing pages', 'App builder'),
  home('xXV9NaXNZcYvpkmFxBTmiCgfYik', 'Landing pages', 'Wellness'),
  home('9hLsfSwVPy8OZGHGmyyD7D1q8', 'Product UI', 'Editor'),
  home('gPQLViJFxXvnCm4OW01SR2ynkA', 'Product UI', 'Bento'),
  home('kYNk6TsL5rXUtoL8ciBLiXjFrTg', 'Product UI', 'Content pipeline'),
]

const IDS = 'affiliate-1,affiliate-4,affiliate-5,crm-1,crm-2,crm-3,crm-4,crm-5,crm-6,learn-1,learn-2,learn-4,learn-5,learn-6,learn-7,max-1,max-2,max-3,max-4,max-6,payments-2,payments-3,payments-5,payments-6,payments-7,stealth-1,stealth-2,stealth-3,stealth-4,stealth-5,stealth-6,stealth-7,theme-1,theme-2,theme-4,theme-5,theme-7'.split(',')
export const APPTICS_SHOTS: Shot[] = IDS.map((id) => app(id, id.startsWith('stealth') ? 'Brand' : 'Landing pages'))
export const appticsShots = (page: string) => APPTICS_SHOTS.filter((s) => s.src.includes(`/shots/${page}-`))

const at = (slug: string, project: string, name: string, kind: Kind, w = 1200, h = 760): Shot => ({ src: href(`/work/${slug}/${name}.jpg`), kind, project, w, h })
const pages = (slug: string, project: string, ids: number[]) => ids.map((k) => at(slug, project, `shots/p-${k}`, 'Landing pages', 900, 570))
export const CASE_SHOTS: Shot[] = [
  ...pages('pcos-pal', 'PCOS Pal', [1, 2, 4, 5, 7]), at('pcos-pal', 'PCOS Pal', 'after', 'Product UI', 1600, 496), at('pcos-pal', 'PCOS Pal', 'hero', 'Brand', 1600, 1063),
  ...pages('devlop-ai', 'DevlopAI', [1, 2, 3, 4]),
  ...[1, 2, 3, 4, 5, 6].map((k) => at('spacesheep', 'SpaceSheep', `pasture-${k}`, 'Brand', 1200, 668)),
  ...[1, 2, 4, 6].map((k) => at('spacesheep', 'SpaceSheep', `flock-${k}`, 'Brand', 1200, 672)),
  ...[1, 2, 3, 4, 5, 6].map((k) => at('spacesheep', 'SpaceSheep', `social-${k}`, 'Social', 800, 1002)),
  ...pages('spacesheep', 'SpaceSheep', [1, 2]), ...pages('almanac', 'Almanac', [1, 2, 3, 5, 7]),
  ...[1, 2, 4, 5, 6, 8].map((k) => at('nodex', 'Nodex', `brand-${k}`, 'Brand', 1200, 669)),
  at('nodex', 'Nodex', 'shots/p-5', 'Product UI', 900, 570), ...pages('nodex', 'Nodex', [1, 3]),
]
export const ALL_SHOTS: Shot[] = [...HOME_SHOTS, ...APPTICS_SHOTS, ...CASE_SHOTS]
export const KINDS: ('All' | Kind)[] = ['All', 'Landing pages', 'Product UI', 'Brand', 'Social']
