import * as React from 'react'
import { motion, useScroll, useTransform, useSpring, useAnimationFrame, useMotionValue, type MotionValue } from 'motion/react'
import { cn } from '@/lib/utils'
import type { Shot } from '@/lib/shots'

/* Building blocks for the design-first pages: shots that blur in, a tilted
   wall of sliding columns (the showreel), and a wheel of shots that turns
   with the scroll. */

/** A shot that comes into focus as it scrolls into view. */
export function BlurShot({ shot, className, imgClass, delay = 0, alt }: { shot: Shot | string; className?: string; imgClass?: string; delay?: number; alt?: string }) {
  const src = typeof shot === 'string' ? shot : shot.src
  return (
    <motion.div className={cn('overflow-hidden', className)}
      initial={{ opacity: 0, filter: 'blur(14px)', scale: 1.04, y: 24 }} whileInView={{ opacity: 1, filter: 'blur(0px)', scale: 1, y: 0 }}
      viewport={{ once: true, margin: '-6% 0px' }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay }}>
      <img src={src} alt={alt ?? (typeof shot === 'string' ? '' : `${shot.project}: ${shot.kind}`)} loading="lazy" decoding="async" className={cn('block size-full object-cover object-top', imgClass)} draggable={false} />
    </motion.div>
  )
}

/** The showreel: columns of shots on a tilted plane, sliding up and down forever. */
export function TiltWall({ shots, cols = 5, className }: { shots: Shot[]; cols?: number; className?: string }) {
  const columns = Array.from({ length: cols }, (_, c) => shots.filter((_, i) => i % cols === c))
  const [paused, setPaused] = React.useState(false)
  return (
    <div className={cn('relative overflow-hidden', paused && 'reel-paused', className)} onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)}>
      <div className="absolute left-1/2 top-1/2 grid w-[150%] gap-4 [transform:translate(-50%,-50%)_perspective(1600px)_rotateX(28deg)_rotateZ(-14deg)] md:w-[120%]"
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
        {columns.map((list, c) => (
          <div key={c} className={cn('reel-col flex flex-col gap-4', c % 2 === 1 && 'reel-col--down')} style={{ ['--d' as string]: `${50 + c * 9}s` }}>
            {[...list, ...list].map((s, i) => (
              <img key={i} src={s.src} alt="" loading="lazy" decoding="async" draggable={false} className="block aspect-[4/3] w-full rounded-[14px] object-cover object-top shadow-[0_20px_40px_-20px_rgb(0_0_0/.5)]" />
            ))}
          </div>
        ))}
      </div>
      {/* fade the edges into the page */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 [background:radial-gradient(120%_90%_at_50%_50%,transparent_55%,var(--paper)_100%)]" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-paper to-transparent" />
    </div>
  )
}

/** Shots on a ring, each facing out from the centre. It turns slowly on its own and with the scroll. */
export function ShotWheel({ shots, progress, className }: { shots: Shot[]; progress: MotionValue<number>; className?: string }) {
  const spin = useMotionValue(0)
  useAnimationFrame((t) => spin.set(t / 1000 * 3))
  const scroll = useTransform(progress, [0, 1], [0, -200])
  const rotate = useTransform([scroll, spin], ([a, b]: number[]) => a - b)
  const n = shots.length
  return (
    <div className={cn('relative aspect-square [container-type:inline-size]', className)}>
      <motion.div className="absolute inset-0" style={{ rotate }}>
        {shots.map((s, i) => (
          <div key={i} className="absolute left-1/2 top-1/2 w-[24%]" style={{ transform: `translate(-50%, -50%) rotate(${(i / n) * 360}deg) translateY(-36cqw)` }}>
            <img src={s.src} alt="" loading="lazy" draggable={false} className="block aspect-[4/3] w-full rounded-[8px] object-cover object-top shadow-[0_14px_30px_-14px_rgb(0_0_0/.5)]" />
          </div>
        ))}
      </motion.div>
    </div>
  )
}

/** A sticky stage that is `screens` tall: gives its children a 0..1 progress through it. */
export function ScrollStage({ screens = 2.4, id, children, className }: { screens?: number; id?: string; children: (p: MotionValue<number>) => React.ReactNode; className?: string }) {
  const ref = React.useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 })
  return (
    <section ref={ref} id={id} className={cn('relative', className)} style={{ height: `${screens * 100}vh` }}>
      <div className="sticky top-0 flex h-screen items-center overflow-hidden">{children(p)}</div>
    </section>
  )
}
