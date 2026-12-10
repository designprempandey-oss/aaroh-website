import * as React from 'react'
import { motion } from 'motion/react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Layers01Icon, BrowserIcon, SmartPhone01Icon, DashboardSquare01Icon, Rocket01Icon, ComponentIcon, CursorPointer01Icon, SparklesIcon, PaintBoardIcon, CodeIcon } from '@hugeicons/core-free-icons'
import { Riffle, Laptop, Slow } from '@lucasmarkes/hairline/react'
import { services } from '@/content'
import { Rail, SectionHead, Reveal, RevealItem, spring } from '@/components/primitives'
import { ProductUI, DesignSystem } from '@/components/figures'
import { useTheme } from '@/lib/theme'
import { cn } from '@/lib/utils'

const TAG_ICONS = [BrowserIcon, SmartPhone01Icon, DashboardSquare01Icon, Rocket01Icon, ComponentIcon, CursorPointer01Icon]
const AI_TAGS: [string, typeof Layers01Icon][] = [['Tokens', PaintBoardIcon], ['Components', ComponentIcon], ['AI rules', SparklesIcon], ['Code-ready', CodeIcon]]

function Tag({ label, icon }: { label: string; icon: typeof Layers01Icon }) {
  return (
    <li className="group/t inline-flex cursor-default items-center gap-1.5 rounded-full border border-line bg-paper py-1 pl-2 pr-3 text-[13px] text-ink-2 transition-[color,background-color,border-color,transform] duration-300 hover:-translate-y-px hover:border-line-2 hover:bg-card hover:text-ink active:scale-[.97] active:border-line-2 active:bg-card active:text-ink">
      <HugeiconsIcon icon={icon} size={14} strokeWidth={1.8} className="text-muted transition-colors duration-300 group-hover/t:text-orange group-active/t:text-orange" />{label}
    </li>
  )
}

/** A bento tile. Big tiles put the copy beside a wide figure that fills
 *  the rest of the tile; small tiles stack a figure over the copy. */
function Tile({ title, body, children, className, big, tags, flip }: { title: string; body: string; children: (hover: boolean) => React.ReactNode; className?: string; big?: boolean; tags?: [string, typeof Layers01Icon][]; flip?: boolean }) {
  const [hover, setHover] = React.useState(false)
  return (
    <RevealItem className={cn('h-full', className)}>
      <motion.article onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)} animate={{ y: hover ? -3 : 0 }} transition={spring}
        className={cn('relative flex h-full flex-col overflow-hidden rounded-[22px] border border-line bg-card shadow-[var(--shadow)]', big && (flip ? 'md:flex-row-reverse' : 'md:flex-row'))}
        style={{ ['--hairline-plate' as string]: 'var(--card)' }}>
        <div className={cn('relative z-[1] flex flex-col p-6 md:px-7 md:pb-6', big ? 'md:w-[36%] md:shrink-0 md:justify-between md:py-7' : 'order-2 pt-3 md:pt-2')}>
          <div>
            <h3 className={cn('font-semibold tracking-[-0.035em] text-balance', big ? 'text-[26px]' : 'text-[20px]')}>{title}</h3>
            <p className="mt-2.5 max-w-[44ch] text-[15px] leading-[1.6] text-muted">{body}</p>
          </div>
          {tags && <ul className="mt-6 flex flex-wrap gap-2">{tags.map(([t, ic]) => <Tag key={t} label={t} icon={ic} />)}</ul>}
        </div>
        <div className={cn('relative flex items-center justify-center', big ? 'px-2 pb-2 md:flex-1 md:px-0 md:py-0' : 'order-1 px-4 pt-2')}>
          <div className={cn('w-full', big ? 'md:max-w-[600px]' : 'max-w-[300px]')}>{children(hover)}</div>
        </div>
      </motion.article>
    </RevealItem>
  )
}

function Lib({ Figure, hover, label }: { Figure: typeof Riffle; hover: boolean; label: string }) {
  const { dark } = useTheme()
  return <Figure intensity={0.85} play={!hover} theme={dark ? 'dark' : 'light'} aria-label={label} style={{ ['--hairline-plate' as string]: 'var(--card)' } as React.CSSProperties} />
}

export function Services() {
  const [b, w, l, a] = services.tiles
  return (
    <Rail id="services" inner="px-5 py-16 md:px-10 md:py-24">
      <SectionHead label="Services" icon={<HugeiconsIcon icon={Layers01Icon} size={16} />} title={services.title} sub={services.sub} />
      <Reveal className="mt-12 grid gap-3 md:grid-cols-6" stagger={0.08}>
        <Tile big className="md:col-span-6" title={services.product.title} body={services.product.body} tags={services.product.tags.map((t, i) => [t, TAG_ICONS[i]])}>
          {(h) => <ProductUI hover={h} accent="var(--blue)" />}
        </Tile>
        <Tile className="md:col-span-2" title={b.title} body={b.body}>{(h) => <Lib Figure={Riffle} hover={h} label={b.title} />}</Tile>
        <Tile className="md:col-span-2" title={w.title} body={w.body}>{(h) => <Lib Figure={Laptop} hover={h} label={w.title} />}</Tile>
        <Tile className="md:col-span-2" title={l.title} body={l.body}>{(h) => <Lib Figure={Slow} hover={h} label={l.title} />}</Tile>
        <Tile className="md:col-span-6" big flip title={a.title} body={a.body} tags={AI_TAGS}>
          {(h) => <DesignSystem hover={h} accent="var(--violet)" />}
        </Tile>
      </Reveal>
    </Rail>
  )
}
