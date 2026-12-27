import * as React from 'react'
import { motion, useInView } from 'motion/react'
import { Seg } from '@/components/kit'
import { shot } from '@/cases/types'
import { useCalm } from '@/lib/calm'
import { sfx, scaleNote } from '@/lib/sfx'
import { cn } from '@/lib/utils'

/* Before and after, as cards with two sides. The switch turns the whole row, one
   card after the next; pressing a card turns only that one. */

export function Flips({ pairs, cap, tone }: { pairs: { now: string; was?: string; name: string }[]; cap: string; tone: string }) {
  const calm = useCalm()
  const [now, setNow] = React.useState<boolean[]>(() => pairs.map(() => false))
  const el = React.useRef<HTMLDivElement>(null), seen = useInView(el, { once: true, margin: '0px 0px -30% 0px' })
  /* it opens on the old set and turns once by itself, so the idea needs no explaining */
  React.useEffect(() => { if (!seen) return; const t = setTimeout(() => setNow(pairs.map(() => true)), calm ? 0 : 700); return () => clearTimeout(t) }, [seen, calm, pairs])
  const all = now.every(Boolean) ? 'now' : now.some(Boolean) ? 'mix' : 'was'
  const turn = (v: boolean) => { sfx('shuffle'); setNow(pairs.map(() => v)) }
  const one = (i: number) => { sfx('notch', { transpose: scaleNote(i) }); setNow((s) => s.map((v, k) => (k === i ? !v : v))) }
  return (
    <figure>
      <div ref={el} className="canvas overflow-hidden rounded-card border border-line py-5 md:py-8" style={{ ['--tone' as string]: tone }}>
        <div className="mb-5 flex justify-center md:mb-7"><Seg tone="glass" label="Which set" value={all} onChange={(v) => turn(v === 'now')} options={[{ value: 'was', label: 'Before' }, { value: 'now', label: 'After' }]} /></div>
        <ul className="flex snap-x gap-3 overflow-x-auto px-5 [perspective:1600px] [scrollbar-width:none] md:px-8 lg:grid lg:grid-cols-8 lg:gap-3.5 lg:overflow-visible">
          {pairs.map((p, i) => (
            <li key={p.now} className="w-[41vw] max-w-[190px] shrink-0 snap-center lg:w-auto lg:max-w-none">
              <button type="button" data-sound="none" onClick={() => one(i)} aria-label={`${p.name}: showing the ${now[i] ? 'new' : 'old'} screen. Turn it over`} className="press block w-full rounded-[14px]">
                <motion.span className="relative block w-full [transform-style:preserve-3d]" style={{ aspectRatio: '508 / 1097' }} initial={false} animate={{ rotateY: now[i] ? 180 : 0 }} transition={calm ? { duration: 0 } : { type: 'spring', visualDuration: 0.55, bounce: 0.16, delay: all === 'mix' ? 0 : i * 0.045 }}>
                  <Side>{p.was ? <img src={shot(p.was).src} alt={`${p.name}, before`} loading="lazy" decoding="async" draggable={false} className="size-full object-cover" /> : <span className="t-small grid size-full place-items-center border-[1.5px] border-dashed border-ink/30 px-2 text-center text-ink-2 [border-radius:inherit]">No screen for this before</span>}</Side>
                  <Side back><img src={shot(p.now).src} alt={`${p.name}, after`} loading="lazy" decoding="async" draggable={false} className="size-full object-cover" /></Side>
                </motion.span>
              </button>
              <p className="t-micro mt-2.5 text-center text-ink-2">{p.name}</p>
            </li>
          ))}
        </ul>
      </div>
      <figcaption className="t-small mt-3 max-w-[62ch] text-muted">{cap}</figcaption>
    </figure>
  )
}
const Side = ({ back, children }: { back?: boolean; children: React.ReactNode }) => <span className={cn('absolute inset-0 block overflow-hidden rounded-[11%/5%] [backface-visibility:hidden]', back && '[transform:rotateY(180deg)]')}>{children}</span>
