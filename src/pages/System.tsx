import * as React from 'react'
import { motion } from 'motion/react'
import { ArrowReloadHorizontalIcon, Calendar03Icon, GridViewIcon, Menu01Icon, VolumeHighIcon } from '@hugeicons/core-free-icons'
import { AButton, Rail, RevealItem, Reveal, TextLink } from '@/components/primitives'
import { Browser, Btn, Card, Chip, IconTile, Mark, Seg, Stage } from '@/components/kit'
import { PROBLEM_FIGS, DesignSystem } from '@/components/figures'
import { Footer } from '@/sections/Footer'
import { D, EASE_OUT, EASE_UI, FOLD, MORPH, POP, PRESS, TURN, UI } from '@/lib/motion'
import { href } from '@/lib/route'
import { sfx, type Moment } from '@/lib/sfx'
import { useTheme } from '@/lib/theme'
import { cn } from '@/lib/utils'

/* The living design system: the real tokens and the real parts, each one usable here.
   Values are read from the page, so this can not drift from the site. The written rules
   are in DESIGN.md at the root of the project. */

/* ---------------- frame ---------------- */
function Part({ id, title, rule, children }: { id: string; title: string; rule: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={id + '-t'} className="grid gap-x-12 gap-y-7 border-t border-line py-12 md:py-16 lg:grid-cols-[232px_minmax(0,1fr)]">
      <div className="lg:sticky lg:top-28 lg:self-start"><h2 id={id + '-t'} className="t-chapter">{title}</h2><p className="t-small mt-2.5 max-w-[44ch] text-muted">{rule}</p></div>
      <div className="min-w-0">{children}</div>
    </section>
  )
}
const Say = ({ children }: { children: React.ReactNode }) => <p className="t-label mb-3 text-muted">{children}</p>

/* ---------------- colour ---------------- */
const INKS = [['--ink', 'Words'], ['--ink-2', 'Longer text'], ['--muted', 'Notes and labels'], ['--faint', 'Marks, never words'], ['--line-2', 'Edge, hovered'], ['--line', 'Edge'], ['--paper-2', 'Wells'], ['--paper', 'Page'], ['--card', 'Card']] as const
const HUES = [['--orange', 'Ours'], ['--blue', 'Aakar'], ['--rose', 'Arambh'], ['--green', 'Shilpa'], ['--violet', 'Systems'], ['--amber', 'Hints']] as const
/** a token's value as hex, whatever way it was written */
const hexOf = (v: string) => { const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!; c.fillStyle = v; c.fillRect(0, 0, 1, 1); return '#' + [...c.getImageData(0, 0, 1, 1).data.slice(0, 3)].map((n) => n.toString(16).padStart(2, '0')).join('') }
function Swatches({ list, tall }: { list: readonly (readonly [string, string])[]; tall?: boolean }) {
  const { dark } = useTheme(), box = React.useRef<HTMLUListElement>(null), t = React.useRef(0)
  const [hex, setHex] = React.useState<Record<string, string>>({}), [copied, setCopied] = React.useState('')
  React.useEffect(() => { const s = getComputedStyle(box.current!); setHex(Object.fromEntries(list.map(([k]) => [k, hexOf(s.getPropertyValue(k).trim())]))) }, [dark, list])
  const copy = (k: string) => navigator.clipboard?.writeText(hex[k]).then(() => { sfx('copied'); setCopied(k); clearTimeout(t.current); t.current = window.setTimeout(() => setCopied(''), 1400) }).catch(() => {})
  return (
    <ul ref={box} className={cn('grid gap-2.5', tall ? 'grid-cols-2 sm:grid-cols-3 xl:grid-cols-6' : 'grid-cols-2 sm:grid-cols-3')}>
      {list.map(([k, name]) => (
        <li key={k}>
          <button type="button" data-sound="none" onClick={() => copy(k)} aria-label={`Copy ${name}, ${hex[k] ?? ''}`} className={cn('press w-full overflow-hidden rounded-tile border border-line bg-card text-left hover:border-line-2', !tall && 'flex items-center gap-3 p-2')}>
            <span className={cn('block border-line', tall ? 'h-20 border-b' : 'size-10 shrink-0 rounded-tag border')} style={{ background: `var(${k})` }} />
            <span className={cn('t-label block min-w-0', tall && 'px-3 py-2.5')}><span className="block text-ink">{name}</span><span className="tnum block text-muted">{copied === k ? 'Copied' : hex[k]}</span></span>
          </button>
        </li>
      ))}
    </ul>
  )
}

/* ---------------- type ---------------- */
const TYPE = [['t-title', 'Page and section titles', 'Look like the leader'], ['t-chapter', 'Chapters', 'What we changed first'], ['t-heading', 'Inside a chapter', 'One clear message'], ['t-lead', 'The first sentence', 'We research your market, then design.'], ['t-body', 'Reading', 'Body text stays between 60 and 75 characters a line.'], ['t-small', 'Cards', 'Pitch decks, screenshots and social kits.'], ['t-label', 'Labels', 'Website, Brand, Copy'], ['t-micro', 'The smallest we go', '12 pixels']] as const
function Type() {
  const box = React.useRef<HTMLDivElement>(null), [px, setPx] = React.useState<string[]>([])
  React.useEffect(() => { const on = () => setPx([...box.current!.querySelectorAll('[data-t]')].map((e) => { const s = getComputedStyle(e); return `${Math.round(parseFloat(s.fontSize))} / ${Math.round(parseFloat(s.lineHeight))}` })); on(); window.addEventListener('resize', on); return () => window.removeEventListener('resize', on) }, [])
  return (
    <div ref={box}>
      {TYPE.map(([c, use, text], i) => (
        <div key={c} className="grid items-baseline gap-x-6 gap-y-1 border-b border-line py-4 first:pt-0 sm:grid-cols-[minmax(0,1fr)_170px]">
          <p data-t className={cn(c, 'text-ink')}>{i ? text : <>Look like <span className="hl">the leader</span></>}</p>
          <p className="t-label flex justify-between text-muted"><span>{use}</span><span className="tnum">{px[i]}</span></p>
        </div>
      ))}
    </div>
  )
}

/* ---------------- corners ---------------- */
function Corners() {
  const [pad, setPad] = React.useState(12)
  return (
    <div className="grid items-center gap-8 sm:grid-cols-2">
      <div className="grid h-[230px] w-full place-items-stretch rounded-stage border border-line-2 bg-paper-2" style={{ padding: pad }}>
        <div className="grid border border-line-2 bg-card" style={{ borderRadius: Math.max(2, 24 - pad), padding: pad }}><div className="border border-orange bg-fill" style={{ borderRadius: Math.max(2, 24 - pad * 2) }} /></div>
      </div>
      <div>
        <p className="t-small flex justify-between text-ink">Padding<span className="tnum text-muted">{pad}px</span></p>
        <input type="range" aria-label="Padding" min={2} max={20} value={pad} onChange={(e) => setPad(+e.target.value)} className="mt-3 w-full accent-[var(--orange)]" />
        <p className="t-small tnum mt-4 text-muted">24, then {Math.max(2, 24 - pad)}, then {Math.max(2, 24 - pad * 2)}. A corner inside another is the outer one minus the space between them, so the curves share a centre.</p>
      </div>
    </div>
  )
}

/* ---------------- motion ---------------- */
const MOVES = [
  ['Press', 'Under your finger', PRESS], ['Pop', 'Small things arriving', POP], ['UI', 'Tabs and thumbs', UI], ['Fold', 'Rows opening', FOLD], ['Turn', 'Cards flipping', TURN], ['Morph', 'One shape into another', MORPH],
  ['Fade in', 'Menus, 250ms', { duration: D.fast, ease: EASE_OUT }], ['Fill', 'Hover colours, 150ms', { duration: D.quick, ease: EASE_UI }],
] as const
function Move({ name, use, t }: { name: string; use: string; t: (typeof MOVES)[number][2] }) {
  const [on, setOn] = React.useState(false)
  return (
    <button type="button" onClick={() => setOn((v) => !v)} aria-label={`Play ${name}`} className="press rounded-tile border border-line bg-card p-4 text-left hover:border-line-2">
      <span className="flex h-9 items-center rounded-full bg-fill p-1" style={{ justifyContent: on ? 'flex-end' : 'flex-start' }}><motion.span layout transition={t} className="block size-7 rounded-full bg-orange" /></span>
      <span className="t-small mt-3 block text-ink">{name}</span><span className="t-label block text-muted">{use}</span>
    </button>
  )
}

const HEAR: [Moment, string][] = [['step', 'Step'], ['lift', 'Lift'], ['land', 'Land'], ['copied', 'Copied'], ['shuffle', 'Shuffle'], ['page-turn', 'Page turn'], ['to-the-top', 'To the top'], ['win', 'Win']]
const FIGS = [['A mark on the one part that matters', 1], ['One outer line, quieter inside', 2], ['Plates hide what is behind them', 7]] as const
const NAV = [['colour', 'Colour'], ['type', 'Type'], ['corners', 'Corners'], ['parts', 'Parts'], ['motion', 'Motion'], ['drawing', 'Drawing'], ['sound', 'Sound']] as const

export function SystemPage() {
  const { dark } = useTheme(), [seg, setSeg] = React.useState<'grid' | 'list'>('grid'), [all, setAll] = React.useState(0)
  React.useEffect(() => { document.title = 'Design system · Aaroh' }, [])
  const figs = Object.values(PROBLEM_FIGS)
  return (
    <>
      <main id="main" tabIndex={-1} className="overflow-x-clip outline-none">
        <Rail lazy={false} inner="px-5 pb-10 pt-32 md:px-10 md:pt-40">
          <Reveal className="pb-12 md:pb-16">
            <RevealItem><h1 className="t-title max-w-[20ch] [text-wrap:balance]">The rules this site <span className="hl">is built from.</span></h1></RevealItem>
            <RevealItem><p className="t-lead mt-5 max-w-[52ch] text-ink-2">One set of colours, sizes, parts and movements. Everything here is the real thing: press it, drag it, pull the cord to see it in the other light.</p></RevealItem>
            <RevealItem><nav aria-label="On this page" className="mt-7 flex flex-wrap gap-1.5">{NAV.map(([id, name]) => <Btn key={id} size="sm" onClick={() => document.getElementById(id)?.scrollIntoView({ block: 'start' })}>{name}</Btn>)}</nav></RevealItem>
          </Reveal>

          <Part id="colour" title="Colour" rule="Greys do the work. Orange is ours and is spent on one thing at a time. The other hues mark a plan or a kind of thing. Press any to copy it.">
            <Swatches list={HUES} tall /><div className="h-6" /><Swatches list={INKS} />
          </Part>
          <Part id="type" title="Type" rule="Inter Display speaks, Source Serif in orange italics says the part worth remembering. Eight sizes, and no ninth."><Type /></Part>
          <Part id="corners" title="Corners" rule="Stage, card, tile, control, tag: 24, 20, 14, 10 and 7 pixels, by what they hold."><Corners /></Part>
          <Part id="parts" title="Parts" rule="Used as they are. A new section starts from these before anything new is drawn.">
            <div className="grid gap-3 md:grid-cols-2">
              <Card><Say>Buttons</Say><div className="flex flex-wrap items-center gap-2.5"><AButton kind="call-small" /><Btn kind="solid" icon={Calendar03Icon}>Solid</Btn><Btn>Quiet</Btn><Btn size="sm" dir="left" label="Back" /><Btn size="sm" dir="right" label="Next" /></div></Card>
              <Card><Say>Switch between views</Say><Seg label="View" value={seg} onChange={setSeg} options={[{ value: 'grid', label: 'Covers', icon: GridViewIcon, count: 6 }, { value: 'list', label: 'List', icon: Menu01Icon }]} /></Card>
              <Card><Say>Chips, tiles and marks</Say><div className="flex flex-wrap items-center gap-2.5"><Chip>Brand</Chip><Chip tone="ink">Concept</Chip><IconTile icon={GridViewIcon} tone="var(--blue)" /><IconTile icon={Calendar03Icon} tone="var(--green)" /><span className="t-small"><Mark>Marked words</Mark></span></div></Card>
              <Card><Say>Links</Say><div className="flex flex-wrap items-center gap-6"><TextLink href={href('/work')}>See the work</TextLink><TextLink href={href('/playground')}>Playground</TextLink></div></Card>
              <Stage className="p-6 md:col-span-2 md:p-9"><Browser name="aaroh.studio" dark={dark} className="mx-auto max-w-[560px]"><div className="grid h-40 place-items-center"><p className="t-heading">Any page <span className="hl">goes in here</span></p></div></Browser></Stage>
            </div>
          </Part>
          <Part id="motion" title="Motion" rule="Things answer in under 300ms, leave faster than they arrive, and can be stopped halfway. Press one, then press it again before it lands.">
            <div key={all} className="grid grid-cols-2 gap-2.5 xl:grid-cols-4">{MOVES.map(([name, use, t]) => <Move key={name} name={name} use={use} t={t} />)}</div>
            <p className="t-small mt-5 text-muted">If someone asks for less motion, on their device or in our footer, movement becomes a fade.</p>
            <div className="mt-4"><Btn size="sm" icon={ArrowReloadHorizontalIcon} onClick={() => setAll((n) => n + 1)}>Put them back</Btn></div>
          </Part>
          <Part id="drawing" title="Drawing" rule="Thin lines, one angle, no shading. Each figure says one thing, and one colour marks the part that says it.">
            <div className="grid gap-3 md:grid-cols-3">{FIGS.map(([text, i]) => { const [, F] = figs[i] ?? figs[0]; return <figure key={text}><Card pad={false} className="grid h-[200px] place-items-center p-4"><F accent="var(--orange)" hover={false} className="max-h-[160px]" /></Card><figcaption className="t-label mt-2.5 text-muted">{text}</figcaption></figure> })}</div>
            <Card pad={false} className="mt-3 p-4"><DesignSystem accent="var(--violet)" /></Card>
          </Part>
          <Part id="sound" title="Sound" rule="Quiet, short and different for each moment. Off is one press away, in the footer.">
            <div className="flex flex-wrap gap-2">{HEAR.map(([m, name]) => <Btn key={m} icon={VolumeHighIcon} data-sound="none" onClick={() => sfx(m)}>{name}</Btn>)}</div>
          </Part>
        </Rail>
      </main>
      <Footer />
    </>
  )
}
