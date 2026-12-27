import * as React from 'react'
import { AnimatePresence, motion, useMotionValue, useTransform } from 'motion/react'
import { Btn } from '@/components/kit'
import type { Shot } from '@/cases/types'
import { sfx, scaleNote } from '@/lib/sfx'
import { cn } from '@/lib/utils'
import { EASE_OUT, UI } from '@/lib/motion'

/* The concepts, as a stack on the desk. Throw the ones that didn't make it, or
   press the button, until the one that stayed is the only one left. */

type Item = { m: Shot; name: string; note: string }
export function Deck({ cards, tone }: { cards: Item[]; tone: string }) {
  const last = cards.length - 1
  const [gone, setGone] = React.useState(0), [way, setWay] = React.useState(1)
  const toss = (dir: number, flung = false) => {
    if (gone >= last) return
    setWay(dir); setGone(gone + 1); sfx(flung ? 'throw' : 'shuffle')
    if (gone + 1 === last) sfx('fixed', { delay: 260 }); else sfx('notch', { transpose: scaleNote(gone), delay: 180, gain: 0.7 })
  }
  const back = () => { if (gone) { sfx('back'); setGone(gone - 1) } }
  const c = cards[gone]
  return (
    <figure className="canvas grid items-center gap-x-10 gap-y-7 overflow-hidden rounded-card border border-line p-5 md:p-9 lg:grid-cols-[minmax(0,1fr)_260px]" style={{ ['--tone' as string]: tone }}>
      <div className="relative mx-auto w-full max-w-[720px]" style={{ aspectRatio: String(cards[last].m.r) }}>
        <AnimatePresence initial={false} custom={way}>
          {cards.map((k, i) => (i < gone ? null : <Sheet key={k.name} card={k} depth={i - gone} way={way} live={i === gone && gone < last} onToss={toss} />)).reverse()}
        </AnimatePresence>
      </div>
      <figcaption className="flex flex-col items-start">
        <div className="flex gap-1.5" aria-hidden="true">{cards.map((k, i) => <motion.i key={k.name} initial={false} animate={{ width: i === gone ? 24 : 8, backgroundColor: i === gone ? 'var(--orange)' : 'color-mix(in oklab, var(--ink) 18%, transparent)' }} transition={UI} className="h-[3px] rounded-full" />)}</div>
        <div className="mt-4 min-h-[112px]" aria-live="polite">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div key={c.name} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.12 } }} transition={{ duration: 0.3, ease: EASE_OUT }}>
              <h3 className="t-heading">{c.name}</h3><p className="t-small mt-1.5 text-[15px] text-ink-2">{c.note}</p>
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="mt-5 flex gap-2">
          {gone < last ? <Btn kind="solid" dir="right" data-sound="none" onClick={() => toss(1)}>Next idea</Btn> : <Btn kind="card" data-sound="none" onClick={() => { sfx('shuffle'); setGone(0) }}>Start over</Btn>}
          {gone > 0 && gone < last && <Btn kind="plain" data-sound="none" onClick={back}>Back</Btn>}
        </div>
      </figcaption>
    </figure>
  )
}

function Sheet({ card, depth, way, live, onToss }: { card: Item; depth: number; way: number; live: boolean; onToss: (dir: number, flung?: boolean) => void }) {
  const x = useMotionValue(0), tilt = useTransform(x, [-300, 300], [-9, 9])
  const lean = [0, 1.6, -1.8, 1.2][depth] ?? 0
  return (
    <motion.div drag={live} dragSnapToOrigin dragElastic={0.9} dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }} style={{ x, rotate: tilt, zIndex: 10 - depth }}
      onDragStart={() => sfx('lift')} onDragEnd={(_, i) => { const v = i.offset.x + i.velocity.x * 0.2; if (Math.abs(v) > 130) onToss(Math.sign(v), true); else sfx('land') }}
      variants={{ out: (d: number) => ({ x: d * 720, y: 60, rotate: d * 16, opacity: 0, transition: { duration: 0.42, ease: [0.3, 0, 0.6, 1] } }) }} custom={way} exit="out"
      className={cn('absolute inset-0 grid place-items-center', live ? 'cursor-grab touch-pan-y active:cursor-grabbing' : 'pointer-events-none')}>
      <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: depth > 2 ? 0 : 1, scale: 1 - depth * 0.045, y: depth * 15, rotate: lean }} transition={{ type: 'spring', visualDuration: 0.42, bounce: 0.18 }}
        className="overflow-hidden rounded-tile border border-black/10 bg-white shadow-[0_18px_40px_-22px_rgb(0_0_0/.45)]" style={{ aspectRatio: String(card.m.r), width: '100%', maxHeight: '100%' }}>
        <img src={card.m.src} alt={live || depth === 0 ? card.m.alt : ''} draggable={false} loading="lazy" decoding="async" className="block size-full object-cover" />
      </motion.div>
    </motion.div>
  )
}
