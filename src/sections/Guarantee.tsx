import * as React from 'react'
import { motion, animate, useInView, useMotionValue, useTransform, useMotionTemplate } from 'motion/react'
import { HugeiconsIcon } from '@hugeicons/react'
import { CheckmarkBadge01Icon } from '@hugeicons/core-free-icons'
import { guarantee } from '@/content'
import { Rail, SectionHead, Logo } from '@/components/primitives'
import { cn } from '@/lib/utils'

/* One plain sheet in the handwritten font, with two more sheets tucked
   behind it. Hover and the bottom-right corner lifts a little, like paper.
   Prem's signature writes itself once the letter is in view. */

/* Prem's signature (Figma 1486:31), in the order the pen draws it */
const SIG = [
  'M7.97 7.97C92.96 53.12 284.86 162.15 372.51 237.05',
  'M7.97 300.79C158.03 282.87 462.55 249 480.08 256.97C497.61 264.94 500.66 280.21 500 286.85L513.4 248.31C514.46 245.25 518.53 244.67 520.41 247.3L541.27 276.5C543.16 279.15 547.26 278.53 548.29 275.45L564.68 226.26C565.81 222.89 570.44 222.56 572.03 225.73L589.95 261.58C590.89 263.47 593.13 264.3 595.05 263.43C624.1 250.26 679.44 216.64 693.22 175.3',
  'M127.49 284.86C121.51 373.84 137.45 549 249 537.84C360.55 526.69 376.49 330.01 370.52 233.07C389.11 436.25 398.4 633.46 446.21 756.96C547.8 636.78 687.24 370.52 629.48 314.74C585.65 300.79 177.29 693.22 121.51 846.61',
  'M444.22 752.98C450.19 766.26 463.34 805.17 468.12 854.57',
  'M584.68 656.52C568.74 655.93 537.36 663.59 539.39 698.92C541.91 743.08 570.02 741.29 584.39 736.42C593.06 733.49 597.79 710.34 599.95 690.87C600.42 686.68 606.88 685.44 608.94 689.12C618.94 706.95 633.41 725.33 644.01 715.13C653.49 706.01 655.78 683.26 655.49 663.56C655.43 659.14 662.33 657.26 664.27 661.24C666.05 664.9 671.85 663.76 672.31 659.71C674.11 643.8 678.01 625.4 685.26 622.46C697.64 617.43 698.49 657.46 716.05 662.84C733.62 668.21 765.47 618.76 761.39 594.46C757.3 570.17 718.01 587.06 727.74 615.8C737.47 644.54 767.3 620.9 767.34 594.93C767.38 568.96 764.86 524.8 753.25 519.9C741.65 514.99 755.39 619.97 776.92 625.66C798.45 631.34 817.03 572.86 799.47 567.48C781.91 562.11 798.92 625.39 819.4 619C839.89 612.62 823.77 563.4 823.93 561.41C824.08 559.43 841.4 618.73 860.68 602.26C866.57 597.23 868.91 590.19 869.19 582.75C869.24 581.29 869.15 581.62 869.53 583.03L930.5 810.63C931.17 813.16 929.26 815.65 926.63 815.64L397.5 813.93C393.03 813.92 391.97 807.68 396.18 806.19L1021.89 584.95',
]
const SIG_T = [0.35, 0.75, 0.9, 0.12, 1.3]   // seconds per stroke

/** Prem's signature, written stroke by stroke. Click it and it signs again. */
export function Signature({ go, className }: { go: boolean; className?: string }) {
  const [run, setRun] = React.useState(0)
  let at = 0
  return (
    <svg viewBox="0 0 1030 863" className={cn('cursor-pointer outline-none [-webkit-tap-highlight-color:transparent] focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange', className)} role="button" tabIndex={0} aria-label="Prem's signature (click to sign again)"
      onClick={() => setRun((r) => r + 1)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setRun((r) => r + 1) } }}>
      {SIG.map((d, i) => {
        const delay = at; at += SIG_T[i] + 0.06
        return <motion.path key={`${run}-${i}`} d={d} fill="none" stroke="currentColor" strokeWidth={15} strokeLinecap="round" strokeLinejoin="round"
          initial={{ pathLength: 0, opacity: 0 }} animate={go ? { pathLength: 1, opacity: 1 } : {}}
          transition={{ pathLength: { duration: SIG_T[i], delay, ease: [0.45, 0, 0.35, 1] }, opacity: { duration: 0.01, delay } }} />
      })}
    </svg>
  )
}

/* plain paper: a soft grey in both themes, no texture */
const SHEET = 'bg-[#f3f3f1] text-[#1c1c1c] dark:bg-[#26262a] dark:text-[#ececec]'
const SOFT = 'text-[#76767a] dark:text-[#9a9aa0]'

export function Guarantee() {
  const ref = React.useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-25%' })
  const peel = useMotionValue(0)
  const lift = (on: boolean) => animate(peel, on ? 46 : 0, { type: 'spring', stiffness: 260, damping: 20 })
  const clip = useMotionTemplate`polygon(0 0, 100% 0, 100% calc(100% - ${peel}px), calc(100% - ${peel}px) 100%, 0 100%)`
  const flapSize = useTransform(peel, (v) => `${v}px`)
  const date = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

  return (
    <Rail id="guarantee" inner="px-5 py-16 md:px-10 md:py-20">
      <SectionHead label={guarantee.eyebrow} icon={<HugeiconsIcon icon={CheckmarkBadge01Icon} size={16} />} title={guarantee.title} />
      <motion.div ref={ref} initial={{ y: 36, opacity: 0 }} animate={inView ? { y: 0, opacity: 1 } : {}} transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        className="relative mx-auto mt-10 w-full max-w-[500px]" onPointerEnter={() => lift(true)} onPointerLeave={() => lift(false)}>
        {/* the sheets underneath */}
        <div aria-hidden="true" className={`absolute inset-0 translate-x-[10px] translate-y-[10px] rotate-[2.2deg] rounded-[4px] shadow-[0_10px_30px_-16px_rgb(0_0_0/.35)] ${SHEET} brightness-[.97]`} />
        <div aria-hidden="true" className={`absolute inset-0 -translate-x-[6px] translate-y-[6px] -rotate-[1.4deg] rounded-[4px] shadow-[0_10px_30px_-16px_rgb(0_0_0/.3)] ${SHEET} brightness-[.985]`} />

        <div className="relative">
          <motion.article style={{ clipPath: clip, WebkitClipPath: clip }} className={`relative rounded-[4px] px-7 pb-7 pt-7 shadow-[0_24px_50px_-26px_rgb(0_0_0/.45),0_1px_3px_rgb(0_0_0/.06)] md:px-10 md:pt-9 ${SHEET}`}>
            <div className="flex items-start justify-between">
              <Logo markOnly className="h-5 w-auto" />
              <span className={`font-hand text-[13px] ${SOFT}`}>{date}</span>
            </div>
            <div className="mt-6 flex flex-col gap-3 font-hand text-[15px] leading-[1.55] md:text-[16px]">
              <p>Dear founder,</p>
              <p>Hiring a designer shouldn’t feel like a gamble. So here’s my promise, in writing:</p>
              <ol className="flex flex-col gap-2.5 pl-1">
                {guarantee.items.map((g, i) => (
                  <li key={g.title} className="flex gap-2.5">
                    <span className={`shrink-0 ${SOFT}`}>{i + 1}.</span>
                    <span><span className="underline decoration-[currentColor]/25 underline-offset-4">{g.title}</span> <span className={SOFT}>{g.body}</span></span>
                  </li>
                ))}
              </ol>
              <p>If something isn’t right, just tell me.</p>
            </div>
            <div className="mt-5">
              <p className="font-hand text-[15px]">With care,</p>
              <Signature go={inView} className="-ml-1 mt-1 h-[80px] w-auto" />
              <p className={`mt-1 font-hand text-[13px] ${SOFT}`}>Prem Pandey, founder of Aaroh</p>
            </div>
          </motion.article>
          {/* the lifted corner: the back of the sheet, folded over */}
          <motion.span aria-hidden="true" className="pointer-events-none absolute bottom-0 right-0 drop-shadow-[-3px_-3px_5px_rgb(0_0_0/.22)]"
            style={{ width: flapSize, height: flapSize }}>
            <span className="block size-full rounded-tl-[3px] bg-[linear-gradient(315deg,#ffffff_0%,#ececea_50%,#d6d6d2_100%)] [clip-path:polygon(0_0,100%_0,0_100%)] dark:bg-[linear-gradient(315deg,#3a3a3f_0%,#303035_50%,#2a2a2e_100%)]" />
          </motion.span>
        </div>
      </motion.div>
    </Rail>
  )
}
