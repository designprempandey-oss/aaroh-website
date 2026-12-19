import * as React from 'react'
import { motion } from 'motion/react'

/* Hairline scenes for the five process steps, drawn as the real tools we
   use: the kickoff call, the strategy board, the Figma file, the launch and
   the analytics. Every line is 1px, every surface the card colour, with one
   accent per scene. Multiplayer cursors carry names, like in Figma. */

const L = 'var(--line)', E = 'var(--hairline-edge)', M = 'var(--hairline-mid)', LO = 'var(--hairline-lo, var(--line))', CARD = 'var(--card)', PAPER = 'var(--paper-2)', INK = 'var(--ink)'
const SKY = '#0ea5e9', GREEN = '#22c55e', ORANGE = '#ff5600', VIOLET = '#8b5cf6', PINK = '#ec4899', AMBER = '#f59e0b'
const sw = { strokeWidth: 1, vectorEffect: 'non-scaling-stroke' as const, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
const loop = (duration: number, delay = 0) => ({ duration, delay, repeat: Infinity, ease: 'easeInOut' as const })
const tint = (c: string, p = 14) => `color-mix(in oklab, ${c} ${p}%, var(--card))`

/** A Figma-style cursor: rounded arrow and a name pill. */
export function Cursor({ name, color, xs, ys, dur, delay = 0, flip, times }: { name: string; color: string; xs: number[]; ys: number[]; dur: number; delay?: number; flip?: boolean; times?: number[] }) {
  const w = name.length * 6.4 + 18
  return (
    <motion.g animate={{ x: xs, y: ys }} transition={{ ...loop(dur, delay), times }}>
      <g transform={flip ? 'scale(-1,1)' : undefined}>
        <path d="M0 0L5.2 15.5C5.6 16.7 7.2 16.8 7.8 15.7L10 11.4L15.2 10.5C16.4 10.3 16.6 8.7 15.5 8.2Z" fill={color} stroke="#fff" strokeWidth={1.2} strokeLinejoin="round" />
      </g>
      <g transform={flip ? 'translate(-14 18)' : 'translate(12 18)'}>
        <rect x={flip ? -w : 0} y={0} width={w} height={19} rx={9.5} fill={color} />
        <text x={flip ? -w / 2 : w / 2} y={13.2} textAnchor="middle" fontSize={11} fontWeight={600} fill="#fff" fontFamily="var(--font-sans)">{name}</text>
      </g>
    </motion.g>
  )
}

/** The app window: traffic lights, a title, and a toolbar row of tiny controls. */
function Window({ children, title, accent = SKY, avatars = 2 }: { children: React.ReactNode; title?: string; accent?: string; avatars?: number }) {
  return (
    <g>
      <rect x={10} y={10} width={580} height={340} rx={14} fill={CARD} stroke={L} {...sw} />
      <path d="M10 40H590" stroke={L} {...sw} />
      {[0, 1, 2].map((i) => <circle key={i} cx={28 + i * 13} cy={25} r={3.6} fill="none" stroke={M} {...sw} />)}
      {title && <>
        <rect x={210} y={16} width={180} height={18} rx={6} fill={PAPER} />
        <path d="M222 22.5h5v5h-5zM223 22.5v-1.6a1.5 1.5 0 013 0v1.6" fill="none" stroke={M} {...sw} />
        <text x={306} y={29} textAnchor="middle" fontSize={10.5} fill={E} fontFamily="var(--font-sans)">{title}</text>
      </>}
      {/* who's here, and share */}
      {Array.from({ length: avatars }, (_, i) => <circle key={i} cx={508 + i * 13} cy={25} r={7} fill={i ? tint(GREEN, 30) : tint(accent, 30)} stroke={CARD} strokeWidth={2} />)}
      <rect x={540} y={17} width={40} height={16} rx={5} fill={accent} />
      <text x={560} y={28.5} textAnchor="middle" fontSize={9.5} fontWeight={600} fill="#fff" fontFamily="var(--font-sans)">Share</text>
      {children}
    </g>
  )
}
const Txt = ({ x, y, children, size = 11, fill = E, anchor = 'start', weight = 400, mono }: { x: number; y: number; children: React.ReactNode; size?: number; fill?: string; anchor?: 'start' | 'middle' | 'end'; weight?: number; mono?: boolean }) =>
  <text x={x} y={y} fontSize={size} fill={fill} textAnchor={anchor} fontWeight={weight} fontFamily={mono ? 'ui-monospace, SFMono-Regular, Menlo, monospace' : 'var(--font-sans)'}>{children}</text>
const Bar = ({ x, y, w, o = 1, h = 5 }: { x: number; y: number; w: number; o?: number; h?: number }) => <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={M} opacity={o * 0.55} />
const Check = ({ x, y, c = GREEN, s = 1 }: { x: number; y: number; c?: string; s?: number }) => <path d={`M${x} ${y}l${3 * s} ${3 * s} ${6 * s}-${7 * s}`} fill="none" stroke={c} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />

/* ───────── 01 · Discover: the kickoff on Google Meet ─────────
   Two people on camera (a bookshelf and a plant behind them), the speaker
   ring and voice bars hop between tiles, captions type along, and the
   notes tick off the questions while their current site sits shared. */
function Face({ cx, cy, hair, glasses, talking }: { cx: number; cy: number; hair: 'short' | 'long'; glasses?: boolean; talking: boolean[] }) {
  return (
    <g>
      {/* shoulders and collar */}
      <path d={`M${cx - 46} ${cy + 54}C${cx - 44} ${cy + 22} ${cx - 24} ${cy + 12} ${cx} ${cy + 12}S${cx + 44} ${cy + 22} ${cx + 46} ${cy + 54}`} fill={CARD} stroke={E} {...sw} />
      <path d={`M${cx - 10} ${cy + 13}L${cx} ${cy + 26}L${cx + 10} ${cy + 13}`} fill="none" stroke={M} {...sw} />
      <path d={`M${cx} ${cy + 26}V${cy + 54}`} stroke={LO} {...sw} />
      {/* neck and head */}
      <path d={`M${cx - 7} ${cy + 2}V${cy + 13}M${cx + 7} ${cy + 2}V${cy + 13}`} stroke={E} {...sw} />
      <ellipse cx={cx} cy={cy - 14} rx={19} ry={22} fill={CARD} stroke={E} {...sw} />
      {hair === 'short'
        ? <path d={`M${cx - 19} ${cy - 16}C${cx - 20} ${cy - 40} ${cx + 18} ${cy - 44} ${cx + 19} ${cy - 18}C${cx + 12} ${cy - 28} ${cx - 6} ${cy - 30} ${cx - 19} ${cy - 16}Z`} fill={PAPER} stroke={E} {...sw} />
        : <path d={`M${cx - 20} ${cy + 4}C${cx - 28} ${cy - 30} ${cx - 14} ${cy - 40} ${cx} ${cy - 38}S${cx + 28} ${cy - 30} ${cx + 20} ${cy + 4}C${cx + 18} ${cy - 18} ${cx + 10} ${cy - 26} ${cx - 2} ${cy - 28}C${cx - 10} ${cy - 22} ${cx - 18} ${cy - 18} ${cx - 20} ${cy + 4}Z`} fill={PAPER} stroke={E} {...sw} />}
      {/* ears, eyes, brows */}
      <path d={`M${cx - 19} ${cy - 16}c-5 0-5 8 0 8M${cx + 19} ${cy - 16}c5 0 5 8 0 8`} fill="none" stroke={E} {...sw} />
      <circle cx={cx - 7} cy={cy - 14} r={1.4} fill={E} /><circle cx={cx + 7} cy={cy - 14} r={1.4} fill={E} />
      <path d={`M${cx - 11} ${cy - 20}q4-2 8 0M${cx + 3} ${cy - 20}q4-2 8 0`} fill="none" stroke={M} {...sw} />
      {glasses && <path d={`M${cx - 13} ${cy - 14}a5 5 0 1010 0a5 5 0 10-10 0M${cx + 3} ${cy - 14}a5 5 0 1010 0a5 5 0 10-10 0M${cx - 3} ${cy - 14}h6`} fill="none" stroke={E} {...sw} />}
      <path d={`M${cx} ${cy - 11}l-2 6h3`} fill="none" stroke={M} {...sw} />
      {/* the mouth opens while this person talks */}
      <motion.ellipse cx={cx} cy={cy - 1} rx={5} fill="none" stroke={E} {...sw} animate={{ ry: talking.map((t) => (t ? 2.6 : 0.6)) }} transition={{ ...loop(5), times: talking.map((_, i) => i / (talking.length - 1)) }} />
    </g>
  )
}
function Room({ x, y, w, h, plant }: { x: number; y: number; w: number; h: number; plant?: boolean }) {
  return (
    <g>
      {/* bookshelf on the back wall */}
      <path d={`M${x + 12} ${y + 40}H${x + 70}M${x + 12} ${y + 70}H${x + 70}`} stroke={LO} {...sw} />
      {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={x + 14 + i * 9} y={y + 24 + (i % 2) * 3} width={6} height={16 - (i % 2) * 3} rx={1} fill="none" stroke={LO} {...sw} />)}
      {[0, 1, 2, 3].map((i) => <rect key={'b' + i} x={x + 16 + i * 12} y={y + 56} width={9} height={14} rx={1} fill="none" stroke={LO} {...sw} transform={i === 3 ? `rotate(14 ${x + 56} ${y + 70})` : undefined} />)}
      {/* window or plant on the right */}
      {plant
        ? <g><path d={`M${x + w - 30} ${y + h - 20}h18l-3 18h-12z`} fill="none" stroke={LO} {...sw} /><path d={`M${x + w - 21} ${y + h - 20}c-2-14-12-20-16-30M${x + w - 21} ${y + h - 20}c0-16 6-26 12-34M${x + w - 21} ${y + h - 20}c-6-10-2-22 2-28`} fill="none" stroke={LO} {...sw} /><ellipse cx={x + w - 37} cy={y + h - 50} rx={6} ry={3} transform={`rotate(-50 ${x + w - 37} ${y + h - 50})`} fill="none" stroke={LO} {...sw} /><ellipse cx={x + w - 9} cy={y + h - 54} rx={6} ry={3} transform={`rotate(50 ${x + w - 9} ${y + h - 54})`} fill="none" stroke={LO} {...sw} /></g>
        : <g><rect x={x + w - 56} y={y + 16} width={42} height={48} rx={2} fill="none" stroke={LO} {...sw} /><path d={`M${x + w - 35} ${y + 16}V${y + 64}M${x + w - 56} ${y + 40}H${x + w - 14}`} stroke={LO} {...sw} /></g>}
    </g>
  )
}
export function DiscoverScene() {
  /* who is talking, sampled across the 5s loop: you, then Prem */
  const you = [true, false, true, false, true, false, false, false, false, false, true]
  const prem = [false, false, false, false, false, true, false, true, false, true, false]
  const tiles = [{ name: 'You', t: you, hair: 'long' as const, plant: true }, { name: 'Prem', t: prem, hair: 'short' as const, glasses: true }]
  const questions = ['Who buys, and why now?', 'What do rivals promise?', 'Where do visitors drop?', 'What does “won” look like?']
  return (
    <svg viewBox="0 0 600 360" className="h-full w-full" role="img" aria-label="A kickoff video call with live captions, a shared site audit and notes ticking off questions">
      <Window title="meet.google.com/aaroh-kickoff" accent={GREEN}>
        {/* recording + timer */}
        <circle cx={30} cy={56} r={3.5} fill="#ef4444" /><Txt x={38} y={60} size={9.5} mono>REC 12:04</Txt>
        <Txt x={392} y={60} size={9.5} anchor="end">Kickoff · 45 min</Txt>
        {tiles.map((p, i) => {
          const x = 22 + i * 188, y = 68
          return (
            <g key={p.name}>
              <rect x={x} y={y} width={180} height={136} rx={10} fill={PAPER} stroke={L} {...sw} />
              <Room x={x} y={y} w={180} h={136} plant={p.plant} />
              <Face cx={x + 90} cy={y + 76} hair={p.hair} glasses={p.glasses} talking={p.t} />
              <rect x={x + 8} y={y + 112} width={p.name.length * 7 + 30} height={17} rx={8.5} fill={CARD} />
              {/* voice bars */}
              {[0, 1, 2].map((b) => <motion.rect key={b} x={x + 14 + b * 4} width={2.4} rx={1.2} fill={GREEN} animate={{ height: p.t.map((t) => (t ? [6, 10, 7][b] : 2)), y: p.t.map((t) => y + 120.5 - (t ? [6, 10, 7][b] : 2) / 2) }} transition={{ ...loop(5), times: p.t.map((_, k) => k / (p.t.length - 1)) }} />)}
              <Txt x={x + 30} y={y + 124} size={10}>{p.name}</Txt>
              <motion.rect x={x} y={y} width={180} height={136} rx={10} fill="none" stroke={GREEN} strokeWidth={2} vectorEffect="non-scaling-stroke" animate={{ opacity: p.t.map((t) => (t ? 1 : 0)) }} transition={{ ...loop(5), times: p.t.map((_, k) => k / (p.t.length - 1)) }} />
            </g>
          )
        })}
        {/* captions typing */}
        <rect x={22} y={212} width={368} height={26} rx={8} fill={PAPER} />
        <motion.g animate={{ opacity: [1, 1, 0, 0, 1] }} transition={{ ...loop(5), times: [0, 0.45, 0.5, 0.95, 1] }}>
          <Txt x={32} y={229} size={10} weight={600} fill={INK}>You:</Txt>
          <motion.rect x={58} y={223} height={5} rx={2.5} fill={M} opacity={0.6} animate={{ width: [0, 220, 220] }} transition={{ ...loop(5), times: [0, 0.4, 1] }} />
        </motion.g>
        <motion.g animate={{ opacity: [0, 0, 1, 1, 0] }} transition={{ ...loop(5), times: [0, 0.45, 0.5, 0.95, 1] }}>
          <Txt x={32} y={229} size={10} weight={600} fill={INK}>Prem:</Txt>
          <motion.rect x={64} y={223} height={5} rx={2.5} fill={M} opacity={0.6} animate={{ width: [0, 0, 260, 260] }} transition={{ ...loop(5), times: [0, 0.5, 0.9, 1] }} />
        </motion.g>
        {/* shared screen: their current site, annotated */}
        <rect x={22} y={246} width={180} height={92} rx={8} fill={CARD} stroke={L} {...sw} />
        <Txt x={30} y={259} size={9}>Your site · shared</Txt>
        <rect x={30} y={266} width={164} height={64} rx={4} fill={PAPER} />
        <Bar x={38} y={274} w={30} /><Bar x={150} y={274} w={36} />
        <rect x={48} y={288} width={100} height={7} rx={3.5} fill={M} opacity={0.5} /><Bar x={60} y={300} w={76} />
        <rect x={76} y={312} width={44} height={11} rx={4} fill={M} opacity={0.4} />
        <motion.ellipse cx={98} cy={317} rx={34} ry={12} fill="none" stroke={ORANGE} strokeWidth={1.4} strokeDasharray="3 3" animate={{ opacity: [0, 1, 1, 0] }} transition={{ ...loop(5), times: [0.1, 0.25, 0.85, 1] }} />
        <motion.g animate={{ opacity: [0, 1, 1, 0] }} transition={{ ...loop(5), times: [0.2, 0.32, 0.85, 1] }}>
          <rect x={136} y={300} width={60} height={15} rx={4} fill={ORANGE} /><Txt x={166} y={311} size={8.5} anchor="middle" fill="#fff" weight={600}>CTA buried</Txt>
        </motion.g>
        {/* call controls */}
        {[0, 1, 2, 3].map((i) => <circle key={i} cx={236 + i * 40} cy={292} r={14} fill={i === 3 ? '#ef4444' : PAPER} stroke={i === 3 ? 'none' : L} {...sw} />)}
        <path d="M232 287v6a4 4 0 008 0v-6a4 4 0 00-8 0zM228 293a8 8 0 0016 0M236 301v2" fill="none" stroke={E} {...sw} />
        <path d="M269 286h12v12h-12zM281 290l6-3v10l-6-3" fill="none" stroke={E} {...sw} />
        <path d="M308 286h16v11h-16zM316 297v4M311 301h10M316 289v6M313 292l3-3 3 3" fill="none" stroke={E} {...sw} />
        <path d="M348 294c3-4 10-4 16 0" fill="none" stroke="#fff" strokeWidth={2.2} strokeLinecap="round" />
        <Txt x={300} y={326} size={9} anchor="middle">Muted · Camera on · Presenting</Txt>
        {/* notes doc */}
        <rect x={402} y={50} width={176} height={288} rx={10} fill={CARD} stroke={L} {...sw} />
        <rect x={414} y={62} width={16} height={20} rx={2} fill={tint(SKY, 24)} /><path d="M418 70h8M418 74h8M418 78h5" stroke={SKY} {...sw} />
        <Txt x={436} y={71} size={11} weight={600} fill={INK}>Discovery brief</Txt>
        <Txt x={436} y={82} size={8.5}>Edited just now</Txt>
        <path d="M414 92H566" stroke={L} {...sw} />
        <Txt x={414} y={108} size={8.5} weight={600}>QUESTIONS</Txt>
        {questions.map((q, k) => (
          <g key={q}>
            <rect x={414} y={116 + k * 26} width={12} height={12} rx={3} fill={CARD} stroke={M} {...sw} />
            <motion.g animate={{ opacity: [0, 0, 1, 1, 0] }} transition={{ ...loop(8), times: [0, 0.12 + k * 0.17, 0.16 + k * 0.17, 0.95, 1] }}>
              <rect x={414} y={116 + k * 26} width={12} height={12} rx={3} fill={GREEN} /><Check x={416.5} y={122.5} c="#fff" s={0.8} />
            </motion.g>
            <Txt x={432} y={126 + k * 26} size={9.5} fill={INK}>{q}</Txt>
          </g>
        ))}
        <path d="M414 228H566" stroke={L} {...sw} />
        <Txt x={414} y={244} size={8.5} weight={600}>TAGS</Txt>
        {[['Buyers', SKY], ['Rivals', VIOLET], ['Gaps', ORANGE]].map(([t, c], k) => (
          <g key={t}><rect x={414 + k * 50} y={252} width={44} height={17} rx={8.5} fill={tint(c, 16)} /><Txt x={436 + k * 50} y={264} size={9} anchor="middle" fill={c}>{t}</Txt></g>
        ))}
        <Txt x={414} y={292} size={8.5} weight={600}>NEXT</Txt>
        <Bar x={414} y={300} w={128} /><Bar x={414} y={312} w={96} />
        <motion.rect x={414} y={322} width={1.2} height={10} fill={INK} animate={{ opacity: [1, 0, 1] }} transition={{ duration: 1, repeat: Infinity }} />
        <Cursor name="Prem" color={GREEN} xs={[470, 430, 430, 120, 470]} ys={[220, 140, 190, 318, 220]} dur={9} />
      </Window>
    </svg>
  )
}

/* ───────── 02 · Define: the strategy board ─────────
   A positioning map with ruled axes: rivals huddle in the generic corner,
   we drag you into open space and the trail stays. Beside it, the message
   ladder fills in, and three pinned notes carry the brand's voice. */
const RIVALS: [number, number, string][] = [[118, 248, 'A'], [144, 266, 'B'], [102, 274, 'C'], [152, 238, 'D'], [128, 292, 'E']]
export function DefineScene() {
  const ladder = ['Promise', 'Proof', 'Pillars', 'Voice']
  return (
    <svg viewBox="0 0 600 360" className="h-full w-full" role="img" aria-label="A positioning map where rivals cluster and you move into open space, beside a message ladder and notes">
      <Window title="Strategy board · Positioning" accent={SKY} avatars={3}>
        {/* board dot grid */}
        {Array.from({ length: 12 }, (_, i) => Array.from({ length: 9 }, (_, j) => <circle key={`${i}-${j}`} cx={36 + i * 30} cy={62 + j * 30} r={0.8} fill={M} opacity={0.5} />))}
        {/* axes with ticks */}
        <path d="M40 190H352M196 58V328" stroke={E} {...sw} />
        <path d="M346 186l6 4-6 4M192 64l4-6 4 6" fill="none" stroke={E} {...sw} />
        {Array.from({ length: 15 }, (_, i) => <path key={'x' + i} d={`M${46 + i * 20} 187v6`} stroke={M} {...sw} />)}
        {Array.from({ length: 13 }, (_, i) => <path key={'y' + i} d={`M193 ${70 + i * 20}h6`} stroke={M} {...sw} />)}
        <Txt x={350} y={206} size={9.5} anchor="end">Distinct</Txt><Txt x={42} y={206} size={9.5}>Generic</Txt>
        <Txt x={204} y={66} size={9.5}>Premium</Txt><Txt x={204} y={326} size={9.5}>Budget</Txt>
        {/* the open quadrant */}
        <rect x={236} y={74} width={104} height={92} rx={8} fill={tint(SKY, 8)} stroke={SKY} strokeDasharray="3 4" {...sw} />
        <Txt x={244} y={160} size={9} fill={SKY}>Open space</Txt>
        {/* the crowd */}
        <ellipse cx={128} cy={266} rx={50} ry={42} fill="none" stroke={M} strokeDasharray="2 4" {...sw} />
        <Txt x={84} y={318} size={9}>Everyone else</Txt>
        {RIVALS.map(([x, y, n], i) => (
          <motion.g key={n} animate={{ x: [0, i % 2 ? 2 : -2, 0], y: [0, -2, 0] }} transition={loop(2 + i * 0.4)}>
            <circle cx={x} cy={y} r={12} fill={CARD} stroke={M} {...sw} /><Txt x={x} y={y + 3.5} size={9.5} anchor="middle">{n}</Txt>
          </motion.g>
        ))}
        {/* the move */}
        <motion.path d="M160 252C200 226 238 160 290 118" fill="none" stroke={SKY} strokeDasharray="3 4" {...sw} initial={{ pathLength: 0 }} animate={{ pathLength: [0, 1, 1, 0] }} transition={{ ...loop(6), times: [0, 0.45, 0.9, 1] }} />
        <motion.g animate={{ x: [0, 130, 130, 0], y: [0, -134, -134, 0] }} transition={{ ...loop(6), times: [0, 0.45, 0.9, 1] }}>
          <motion.circle cx={160} cy={252} r={16} fill="none" stroke={SKY} animate={{ r: [16, 26], opacity: [0.8, 0] }} transition={{ duration: 1.6, repeat: Infinity }} {...sw} />
          <circle cx={160} cy={252} r={15} fill={SKY} /><Txt x={160} y={256} size={10} fill="#fff" anchor="middle" weight={600}>You</Txt>
        </motion.g>
        {/* message ladder */}
        <rect x={372} y={52} width={206} height={150} rx={10} fill={CARD} stroke={L} {...sw} />
        <Txt x={384} y={70} size={10} weight={600} fill={INK}>Message ladder</Txt>
        {ladder.map((t, i) => (
          <g key={t}>
            <rect x={384} y={80 + i * 29} width={182} height={23} rx={6} fill={PAPER} />
            <Txt x={392} y={95 + i * 29} size={9}>{t}</Txt>
            <motion.rect x={436} y={89 + i * 29} height={5} rx={2.5} fill={i ? M : SKY} opacity={i ? 0.55 : 1} animate={{ width: [0, 118 - i * 14, 118 - i * 14, 0] }} transition={{ ...loop(7), times: [0.05 + i * 0.1, 0.18 + i * 0.1, 0.92, 1] }} />
            {i < 3 && <path d={`M556 ${103 + i * 29}v5`} stroke={M} {...sw} />}
          </g>
        ))}
        {/* pinned notes */}
        {[['For seed SaaS', AMBER], ['Calm, expert', PINK], ['Proof first', GREEN]].map(([t, c], i) => (
          <motion.g key={t} animate={{ rotate: [i - 1.5, i - 0.2, i - 1.5] }} transition={loop(3 + i)} style={{ originX: `${410 + i * 62}px`, originY: '216px' }}>
            <rect x={378 + i * 66} y={216} width={60} height={64} rx={4} fill={tint(c, 22)} stroke={L} {...sw} />
            <circle cx={408 + i * 66} cy={222} r={3} fill={c} />
            <Txt x={384 + i * 66} y={240} size={8.5} fill={INK} weight={600}>{t.split(' ')[0]}</Txt>
            <Txt x={384 + i * 66} y={251} size={8.5} fill={INK}>{t.split(' ').slice(1).join(' ')}</Txt>
            <Bar x={384 + i * 66} y={260} w={36} h={4} /><Bar x={384 + i * 66} y={268} w={26} h={4} />
          </motion.g>
        ))}
        {/* a comment */}
        <motion.g animate={{ opacity: [0, 1, 1, 0], y: [6, 0, 0, 6] }} transition={{ ...loop(6), times: [0.5, 0.56, 0.9, 1] }}>
          <rect x={392} y={292} width={170} height={40} rx={10} fill={CARD} stroke={L} {...sw} />
          <circle cx={408} cy={312} r={8} fill={tint(SKY, 30)} />
          <Txt x={422} y={308} size={9} weight={600} fill={INK}>Founder</Txt>
          <Txt x={422} y={321} size={9}>That’s the gap. Let’s own it.</Txt>
        </motion.g>
        <Cursor name="Founder" color={SKY} xs={[180, 310, 310, 180]} ys={[268, 134, 134, 268]} dur={6} times={[0, 0.45, 0.9, 1]} />
        <Cursor name="Prem" color={GREEN} xs={[470, 520, 470]} ys={[150, 120, 150]} dur={5} delay={0.4} flip />
      </Window>
    </svg>
  )
}

/* ───────── 03 · Design: the Figma file ─────────
   Toolbar, layers with icons, a frame building itself (nav, headline,
   image, cards), spacing redlines, the selected button with its component
   tag, a properties panel whose radius slider moves, and a comment pin. */
export function DesignScene() {
  const layers: [string, number, 'frame' | 'text' | 'comp' | 'img'][] = [['Home', 0, 'frame'], ['Nav', 1, 'frame'], ['Headline', 1, 'text'], ['Hero image', 1, 'img'], ['Button', 1, 'comp'], ['Cards', 1, 'frame'], ['Footer', 1, 'frame']]
  const icon = (k: string, x: number, y: number) =>
    k === 'frame' ? <path d={`M${x + 2} ${y}v9M${x + 7} ${y}v9M${x} ${y + 2}h9M${x} ${y + 7}h9`} stroke={M} {...sw} />
      : k === 'text' ? <path d={`M${x} ${y + 1}h9M${x + 4.5} ${y + 1}v8`} stroke={M} {...sw} />
        : k === 'img' ? <g><rect x={x} y={y} width={9} height={9} rx={1.5} fill="none" stroke={M} {...sw} /><path d={`M${x} ${y + 7}l3-3 2 2 2-2 2 2`} fill="none" stroke={M} {...sw} /></g>
          : <path d={`M${x + 4.5} ${y}l4.5 4.5-4.5 4.5-4.5-4.5z`} fill="none" stroke={VIOLET} {...sw} />
  return (
    <svg viewBox="0 0 600 360" className="h-full w-full" role="img" aria-label="A Figma file where a landing page is being designed live by two people">
      <Window title="Aaroh × You · Figma" accent={VIOLET} avatars={3}>
        {/* toolbar */}
        <path d="M10 64H590" stroke={L} {...sw} />
        <rect x={16} y={45} width={18} height={15} rx={4} fill={VIOLET} />
        <path d="M21 48l2 8 1.6-3.2 3.4-1z" fill="#fff" />
        <path d="M44 49v9M50 49v9M41 52h12M41 55h12" stroke={E} {...sw} />
        <rect x={62} y={48} width={10} height={10} rx={1.5} fill="none" stroke={E} {...sw} />
        <path d="M82 58l4-9 4 9M83.5 55h5" fill="none" stroke={E} {...sw} />
        <path d="M100 57c2-6 6-8 9-8M103 53l-3 4h4" fill="none" stroke={E} {...sw} />
        <Txt x={300} y={57} size={9.5} anchor="middle">Home · Desktop · 1440</Txt>
        <Txt x={580} y={57} size={9.5} anchor="end">100%</Txt>
        <path d="M120 64V350M468 64V350" stroke={L} {...sw} />
        {/* layers */}
        <Txt x={18} y={80} size={8.5} weight={600}>LAYERS</Txt>
        {layers.map(([t, d, k], i) => (
          <g key={t}>
            {i === 4 && <rect x={14} y={86 + i * 21} width={102} height={18} rx={4} fill={tint(VIOLET, 16)} />}
            {icon(k, 20 + d * 10, 90 + i * 21)}
            <Txt x={34 + d * 10} y={98 + i * 21} size={9.5} fill={i === 4 ? INK : E}>{t}</Txt>
          </g>
        ))}
        <Txt x={18} y={258} size={8.5} weight={600}>ASSETS</Txt>
        {[0, 1, 2].map((i) => <rect key={i} x={18 + i * 33} y={266} width={28} height={28} rx={5} fill={PAPER} stroke={L} {...sw} />)}
        <path d="M24 286h16M24 280h10" stroke={M} {...sw} /><circle cx={65} cy={280} r={7} fill="none" stroke={M} {...sw} /><path d="M90 272l8 16h-16z" fill="none" stroke={M} {...sw} />
        {/* canvas frame */}
        <Txt x={140} y={80} size={9}>Home</Txt>
        <rect x={140} y={86} width={308} height={248} rx={4} fill={PAPER} stroke={L} {...sw} />
        {/* nav */}
        <circle cx={156} cy={102} r={5} fill={ORANGE} /><Bar x={166} y={100} w={26} />
        {[0, 1, 2].map((i) => <Bar key={i} x={300 + i * 30} y={100} w={22} />)}
        <rect x={398} y={95} width={40} height={14} rx={7} fill={INK} />
        {/* headline, typing in */}
        <motion.rect x={190} y={128} height={11} rx={5.5} fill={E} opacity={0.8} animate={{ width: [0, 208, 208, 0] }} transition={{ ...loop(8), times: [0.02, 0.14, 0.94, 1] }} />
        <motion.rect x={214} y={145} height={11} rx={5.5} fill={E} opacity={0.8} animate={{ width: [0, 160, 160, 0] }} transition={{ ...loop(8), times: [0.1, 0.2, 0.94, 1] }} />
        <Bar x={222} y={164} w={144} /><Bar x={244} y={173} w={100} />
        {/* the selected button */}
        <rect x={258} y={186} width={72} height={22} rx={8} fill={INK} />
        <Txt x={294} y={200} size={9} anchor="middle" fill="var(--paper)" weight={600}>Book a call</Txt>
        <rect x={255} y={183} width={78} height={28} fill="none" stroke={VIOLET} {...sw} />
        {[[255, 183], [333, 183], [255, 211], [333, 211]].map(([x, y], i) => <rect key={i} x={x - 2.5} y={y - 2.5} width={5} height={5} fill={CARD} stroke={VIOLET} {...sw} />)}
        <rect x={255} y={214} width={82} height={14} rx={3} fill={VIOLET} /><Txt x={259} y={224.5} size={8.5} fill="#fff" weight={600}>◆ Button / Primary</Txt>
        <Txt x={337} y={180} size={8} fill={VIOLET}>78 × 28</Txt>
        {/* spacing redlines */}
        <motion.g animate={{ opacity: [0, 1, 1, 0] }} transition={{ ...loop(8), times: [0.3, 0.36, 0.7, 0.76] }}>
          <path d="M294 156v27M290 156h8M290 183h8" stroke={PINK} {...sw} />
          <rect x={300} y={164} width={18} height={11} rx={2} fill={PINK} /><Txt x={309} y={172.5} size={7.5} anchor="middle" fill="#fff" weight={600}>24</Txt>
        </motion.g>
        {/* hero image, then cards */}
        {[0, 1, 2].map((i) => (
          <motion.g key={i} animate={{ opacity: [0, 1, 1, 0], y: [6, 0, 0, 0] }} transition={{ ...loop(8), times: [0.4 + i * 0.06, 0.48 + i * 0.06, 0.94, 1] }}>
            <rect x={156 + i * 98} y={240} width={88} height={82} rx={6} fill={CARD} stroke={L} {...sw} />
            <rect x={164 + i * 98} y={248} width={72} height={38} rx={4} fill={PAPER} />
            <path d={`M${164 + i * 98} ${282}l18-14 12 9 14-12 28 17`} fill="none" stroke={M} {...sw} />
            <circle cx={176 + i * 98} cy={258} r={4} fill="none" stroke={M} {...sw} />
            <Bar x={164 + i * 98} y={294} w={52} /><Bar x={164 + i * 98} y={304} w={64} h={4} />
          </motion.g>
        ))}
        {/* comment pin */}
        <motion.g animate={{ scale: [0, 1, 1, 0] }} style={{ originX: '420px', originY: '150px' }} transition={{ ...loop(8), times: [0.55, 0.6, 0.92, 0.96] }}>
          <path d="M420 150a10 10 0 1110 0l-5 0z" fill={AMBER} /><Txt x={425} y={146} size={9} anchor="middle" fill="#fff" weight={700}>F</Txt>
        </motion.g>
        {/* properties */}
        <Txt x={480} y={80} size={8.5} weight={600}>DESIGN</Txt>
        <Txt x={480} y={98} size={9}>Fill</Txt>
        <rect x={480} y={104} width={98} height={18} rx={4} fill={PAPER} stroke={L} {...sw} /><rect x={485} y={108} width={10} height={10} rx={2} fill={INK} /><Txt x={500} y={116.5} size={9} mono>171717</Txt><Txt x={572} y={116.5} size={9} anchor="end">100%</Txt>
        <Txt x={480} y={140} size={9}>Radius</Txt>
        <path d="M480 152H578" stroke={L} {...sw} />
        <motion.circle cy={152} r={5} fill={CARD} stroke={VIOLET} {...sw} animate={{ cx: [500, 540, 520, 500] }} transition={loop(6)} />
        <Txt x={480} y={176} size={9}>Auto layout</Txt>
        <rect x={480} y={182} width={46} height={18} rx={4} fill={PAPER} stroke={L} {...sw} /><Txt x={488} y={194.5} size={9} mono>↔ 16</Txt>
        <rect x={532} y={182} width={46} height={18} rx={4} fill={PAPER} stroke={L} {...sw} /><Txt x={540} y={194.5} size={9} mono>↕ 10</Txt>
        <Txt x={480} y={220} size={9}>Text</Txt>
        <rect x={480} y={226} width={98} height={18} rx={4} fill={PAPER} stroke={L} {...sw} /><Txt x={486} y={238.5} size={9}>Inter Display · 600</Txt>
        <Txt x={480} y={264} size={9}>Effects</Txt>
        <rect x={480} y={270} width={98} height={18} rx={4} fill={PAPER} stroke={L} {...sw} /><Txt x={486} y={282.5} size={9}>Drop shadow</Txt>
        <rect x={480} y={304} width={98} height={30} rx={6} fill={tint(VIOLET, 12)} />
        <Txt x={529} y={323} size={9} anchor="middle" fill={VIOLET} weight={600}>Dev mode · Ready</Txt>
        <Cursor name="Senior Designer" color={VIOLET} xs={[300, 410, 250, 300]} ys={[150, 260, 268, 150]} dur={8} />
        <Cursor name="Prem" color={GREEN} xs={[540, 430, 360, 540]} ys={[150, 104, 196, 150]} dur={7} delay={0.6} flip />
      </Window>
    </svg>
  )
}

/* ───────── 04 · Ship: QA, deploy, live ─────────
   The QA checklist ticks through every device, the deploy log types out,
   the progress bar fills, and the site flips to Live with a ping. */
export function ShipScene() {
  const qa = ['Desktop · Chrome', 'Laptop · Safari', 'Tablet · iPad', 'Phone · iOS', 'Phone · Android']
  const log = ['$ framer publish', '✓ Optimised 48 images', '✓ SEO + meta tags', '✓ Analytics connected', '✓ SSL · yourstartup.com']
  const t = (k: number) => 0.06 + k * 0.1
  return (
    <svg viewBox="0 0 600 360" className="h-full w-full" role="img" aria-label="Devices are checked, the deploy runs, and the site goes live">
      <Window title="yourstartup.com" accent={GREEN}>
        {/* QA list */}
        <rect x={22} y={52} width={170} height={176} rx={10} fill={CARD} stroke={L} {...sw} />
        <Txt x={34} y={71} size={10} weight={600} fill={INK}>QA checklist</Txt>
        <motion.text x={180} y={71} fontSize={9} textAnchor="end" fill={GREEN} fontFamily="var(--font-sans)" animate={{ opacity: [0, 0, 1, 1, 0] }} transition={{ ...loop(9), times: [0, t(4), t(4) + 0.03, 0.95, 1] }}>All passed</motion.text>
        {qa.map((q, k) => (
          <g key={q}>
            <rect x={34} y={84 + k * 27} width={146} height={21} rx={6} fill={PAPER} />
            {/* device glyph */}
            {k < 2 ? <path d={`M42 ${89 + k * 27}h14v9h-14zM40 ${100 + k * 27}h18`} fill="none" stroke={M} {...sw} />
              : k === 2 ? <rect x={44} y={88 + k * 27} width={10} height={13} rx={2} fill="none" stroke={M} {...sw} />
                : <rect x={45} y={88 + k * 27} width={8} height={13} rx={2} fill="none" stroke={M} {...sw} />}
            <Txt x={64} y={98 + k * 27} size={9}>{q}</Txt>
            <circle cx={168} cy={94.5 + k * 27} r={6} fill="none" stroke={M} {...sw} />
            <motion.g animate={{ opacity: [0, 0, 1, 1, 0] }} transition={{ ...loop(9), times: [0, t(k), t(k) + 0.03, 0.95, 1] }}>
              <circle cx={168} cy={94.5 + k * 27} r={6} fill={GREEN} /><Check x={165} y={94.5 + k * 27} c="#fff" s={0.6} />
            </motion.g>
          </g>
        ))}
        {/* deploy log */}
        <rect x={22} y={236} width={170} height={102} rx={10} fill={INK} />
        {[0, 1, 2].map((i) => <circle key={i} cx={34 + i * 9} cy={247} r={2.5} fill="var(--paper)" opacity={0.35} />)}
        {log.map((l, k) => (
          <motion.text key={l} x={32} y={266 + k * 15} fontSize={8.5} fill={k ? '#86efac' : 'var(--paper)'} fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" animate={{ opacity: [0, 0, 1, 1, 0] }} transition={{ ...loop(9), times: [0, 0.5 + k * 0.07, 0.52 + k * 0.07, 0.95, 1] }}>{l}</motion.text>
        ))}
        {/* the site, in three breakpoints */}
        <rect x={204} y={52} width={374} height={232} rx={10} fill={PAPER} stroke={L} {...sw} />
        {/* desktop */}
        <rect x={218} y={66} width={220} height={150} rx={6} fill={CARD} stroke={L} {...sw} />
        <path d="M218 80H438" stroke={L} {...sw} />
        <circle cx={228} cy={73} r={3} fill={ORANGE} /><Bar x={236} y={71} w={22} h={4} />
        {[0, 1, 2].map((i) => <Bar key={i} x={362 + i * 18} y={71} w={13} h={4} />)}
        <rect x={262} y={98} width={132} height={10} rx={5} fill={E} opacity={0.75} />
        <rect x={284} y={114} width={88} height={10} rx={5} fill={E} opacity={0.75} />
        <Bar x={276} y={132} w={104} h={4} />
        <rect x={306} y={144} width={44} height={14} rx={6} fill={INK} />
        {[0, 1, 2].map((i) => <rect key={i} x={232 + i * 68} y={170} width={58} height={36} rx={4} fill={PAPER} />)}
        {/* tablet */}
        <rect x={452} y={66} width={66} height={92} rx={7} fill={CARD} stroke={L} {...sw} />
        <rect x={462} y={84} width={46} height={6} rx={3} fill={E} opacity={0.7} /><Bar x={466} y={96} w={38} h={4} />
        <rect x={474} y={106} width={22} height={9} rx={4} fill={INK} /><rect x={462} y={122} width={46} height={26} rx={3} fill={PAPER} />
        {/* phone */}
        <rect x={530} y={66} width={36} height={70} rx={7} fill={CARD} stroke={L} {...sw} />
        <path d="M543 71h10" stroke={M} {...sw} />
        <rect x={536} y={84} width={24} height={5} rx={2.5} fill={E} opacity={0.7} /><Bar x={538} y={94} w={20} h={3} />
        <rect x={540} y={102} width={16} height={7} rx={3} fill={INK} /><rect x={536} y={114} width={24} height={16} rx={2} fill={PAPER} />
        {/* lighthouse-style rings */}
        {[['Perf', 96], ['A11y', 100], ['SEO', 100]].map(([n, v], i) => (
          <g key={n as string}>
            <circle cx={470 + i * 36} cy={186} r={13} fill="none" stroke={L} strokeWidth={2.5} />
            <motion.circle cx={470 + i * 36} cy={186} r={13} fill="none" stroke={GREEN} strokeWidth={2.5} strokeLinecap="round" transform={`rotate(-90 ${470 + i * 36} 186)`} animate={{ pathLength: [0, 0, (v as number) / 100, (v as number) / 100, 0] }} transition={{ ...loop(9), times: [0, 0.55, 0.7, 0.95, 1] }} />
            <Txt x={470 + i * 36} y={189.5} size={8.5} anchor="middle" fill={INK} weight={600}>{v}</Txt>
            <Txt x={470 + i * 36} y={212} size={8} anchor="middle">{n}</Txt>
          </g>
        ))}
        {/* deploy progress and live */}
        <Txt x={218} y={240} size={9}>Deploying to production</Txt>
        <rect x={218} y={248} width={232} height={7} rx={3.5} fill={CARD} stroke={L} {...sw} />
        <motion.rect x={218} y={248} height={7} rx={3.5} fill={GREEN} animate={{ width: [0, 0, 232, 232, 0] }} transition={{ ...loop(9), times: [0, 0.5, 0.86, 0.95, 1] }} />
        <motion.g animate={{ opacity: [0, 0, 1, 1, 0], scale: [0.6, 0.6, 1, 1, 0.6] }} transition={{ ...loop(9), times: [0, 0.86, 0.9, 0.95, 1] }} style={{ originX: '510px', originY: '251px' }}>
          <motion.circle cx={480} cy={251} r={6} fill="none" stroke={GREEN} animate={{ r: [5, 14], opacity: [0.9, 0] }} transition={{ duration: 1, repeat: Infinity }} />
          <rect x={466} y={240} width={92} height={22} rx={11} fill={GREEN} /><circle cx={480} cy={251} r={3.5} fill="#fff" /><Txt x={516} y={255} size={10.5} fill="#fff" anchor="middle" weight={600}>Live</Txt>
        </motion.g>
        {/* launch assets */}
        <Txt x={204} y={304} size={8.5} weight={600}>LAUNCH ASSETS</Txt>
        {[['OG image', 1.9], ['X post', 1], ['Product Hunt', 1.3], ['Email', 1]].map(([n, r], i) => (
          <g key={n as string}>
            <rect x={204 + i * 94} y={312} width={86} height={26} rx={6} fill={CARD} stroke={L} {...sw} />
            <rect x={210 + i * 94} y={317} width={16 * (r as number)} height={16} rx={2} fill={PAPER} />
            <Txt x={232 + i * 94 + (r as number > 1.5 ? 12 : 0)} y={328.5} size={9}>{n}</Txt>
          </g>
        ))}
        <Cursor name="Prem" color={GREEN} xs={[300, 170, 170, 500, 300]} ys={[190, 120, 200, 256, 190]} dur={9} />
      </Window>
    </svg>
  )
}

/* ───────── 05 · Grow: the numbers after launch ─────────
   KPI cards with their own sparklines, a chart whose line climbs past the
   launch marker with a hatched area beneath, a scroll-depth heatmap, and
   the results review we walk you through. Figures are illustrative. */
export function GrowScene() {
  const kpis: [string, string, string][] = [['Demo requests', '↑', 'M2 18l10-3 10 2 10-6 10-1 10-6'], ['Sign-up rate', '↑', 'M2 16l10 1 10-4 10 0 10-5 10-4'], ['Bounce rate', '↓', 'M2 6l10 2 10 3 10 1 10 4 10 3']]
  return (
    <svg viewBox="0 0 600 360" className="h-full w-full" role="img" aria-label="An analytics dashboard climbing after launch, with a results review">
      <defs>
        <pattern id="grow-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V6" stroke={ORANGE} strokeOpacity={0.35} strokeWidth={1} /></pattern>
        <clipPath id="grow-reveal"><motion.rect x={36} y={120} height={210} animate={{ width: [0, 380, 380, 0] }} transition={{ ...loop(7), times: [0, 0.6, 0.94, 1] }} /></clipPath>
      </defs>
      <Window title="Analytics · Last 30 days" accent={ORANGE}>
        {/* date range + filters */}
        <rect x={22} y={50} width={96} height={18} rx={5} fill={PAPER} stroke={L} {...sw} /><Txt x={30} y={62.5} size={9}>Last 30 days ▾</Txt>
        <rect x={124} y={50} width={70} height={18} rx={5} fill={PAPER} stroke={L} {...sw} /><Txt x={132} y={62.5} size={9}>All pages ▾</Txt>
        {kpis.map(([n, dir, d], i) => (
          <g key={n}>
            <rect x={22 + i * 130} y={76} width={122} height={56} rx={10} fill={CARD} stroke={L} {...sw} />
            <Txt x={34 + i * 130} y={93} size={9}>{n}</Txt>
            <rect x={34 + i * 130} y={102} width={34} height={16} rx={8} fill={tint(GREEN, 18)} /><Txt x={51 + i * 130} y={113.5} size={9} anchor="middle" fill={GREEN} weight={700}>{dir}</Txt>
            <motion.path d={d} transform={`translate(${76 + i * 130} 98)`} fill="none" stroke={ORANGE} strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" animate={{ pathLength: [0, 1, 1, 0] }} transition={{ ...loop(7, i * 0.2), times: [0, 0.4, 0.94, 1] }} />
          </g>
        ))}
        {/* chart */}
        <rect x={22} y={140} width={382} height={198} rx={10} fill={CARD} stroke={L} {...sw} />
        <Txt x={34} y={158} size={10} weight={600} fill={INK}>Visitors → demo requests</Txt>
        {[180, 220, 260, 300].map((y, i) => <g key={y}><path d={`M52 ${y}H392`} stroke={L} strokeDasharray="2 4" {...sw} /><Txt x={46} y={y + 3} size={8} anchor="end">{(4 - i) * 25}</Txt></g>)}
        <path d="M52 320H392" stroke={E} {...sw} />
        {['W1', 'W2', 'W3', 'W4', 'W5', 'W6'].map((w, i) => <Txt key={w} x={64 + i * 64} y={332} size={8} anchor="middle">{w}</Txt>)}
        <path d="M216 168V320" stroke={M} strokeDasharray="3 3" {...sw} />
        <rect x={192} y={164} width={48} height={14} rx={7} fill={PAPER} /><Txt x={216} y={174} size={8.5} anchor="middle">Launch</Txt>
        <g clipPath="url(#grow-reveal)">
          <path d="M52 304C84 300 112 306 144 298S196 292 216 286 260 262 292 244 348 214 392 190V320H52Z" fill="url(#grow-hatch)" />
          <path d="M52 304C84 300 112 306 144 298S196 292 216 286 260 262 292 244 348 214 392 190" fill="none" stroke={ORANGE} strokeWidth={2} strokeLinecap="round" />
          <path d="M52 310C90 308 130 312 170 306S240 300 290 298 350 292 392 288" fill="none" stroke={M} strokeDasharray="4 3" {...sw} />
        </g>
        <motion.g animate={{ opacity: [0, 0, 1, 1, 0], y: [6, 6, 0, 0, 6] }} transition={{ ...loop(7), times: [0, 0.58, 0.66, 0.94, 1] }}>
          <circle cx={392} cy={190} r={4.5} fill={CARD} stroke={ORANGE} strokeWidth={2} />
          <rect x={312} y={164} width={74} height={18} rx={6} fill={INK} /><Txt x={349} y={176.5} size={9} fill="var(--paper)" anchor="middle" weight={600}>Best week yet</Txt>
        </motion.g>
        <g><path d="M300 154h10" stroke={ORANGE} strokeWidth={2} /><Txt x={314} y={157} size={8}>After</Txt><path d="M346 154h10" stroke={M} strokeDasharray="4 3" {...sw} /><Txt x={360} y={157} size={8}>Before</Txt></g>
        {/* scroll heatmap */}
        <rect x={412} y={76} width={166} height={110} rx={10} fill={CARD} stroke={L} {...sw} />
        <Txt x={424} y={93} size={9.5} weight={600} fill={INK}>Scroll depth</Txt>
        <rect x={424} y={100} width={58} height={78} rx={4} fill={PAPER} />
        {[0, 1, 2, 3, 4, 5].map((i) => <motion.rect key={i} x={424} y={100 + i * 13} width={58} height={13} fill={ORANGE} animate={{ opacity: [0.05, 0.75 - i * 0.12, 0.05] }} transition={loop(4, i * 0.15)} />)}
        {['Hero', 'Proof', 'Work', 'Pricing', 'FAQ'].map((s, i) => <Txt key={s} x={492} y={110 + i * 15} size={8.5}>{s}</Txt>)}
        {[92, 81, 74, 66, 52].map((v, i) => <Txt key={i} x={570} y={110 + i * 15} size={8.5} anchor="end" mono>{v}%</Txt>)}
        {/* results review */}
        <rect x={412} y={194} width={166} height={144} rx={10} fill={CARD} stroke={L} {...sw} />
        <Txt x={424} y={212} size={9.5} weight={600} fill={INK}>Results review · Day 30</Txt>
        {['Headline test won', 'Pricing page reads', 'Fix mobile nav'].map((r, i) => (
          <g key={r}>
            <circle cx={430} cy={230 + i * 22} r={6} fill={i === 2 ? tint(AMBER, 30) : tint(GREEN, 30)} />
            {i < 2 ? <Check x={427} y={230 + i * 22} c={GREEN} s={0.6} /> : <path d="M430 227v3.5M430 233v.2" stroke={AMBER} strokeWidth={1.6} strokeLinecap="round" />}
            <Txt x={442} y={233 + i * 22} size={9}>{r}</Txt>
          </g>
        ))}
        <path d="M424 294H566" stroke={L} {...sw} />
        <Txt x={424} y={310} size={8.5}>Next sprint</Txt>
        <rect x={424} y={316} width={142} height={7} rx={3.5} fill={PAPER} />
        <motion.rect x={424} y={316} height={7} rx={3.5} fill={ORANGE} animate={{ width: [0, 0, 98, 98, 0] }} transition={{ ...loop(7), times: [0, 0.3, 0.7, 0.94, 1] }} />
        <Cursor name="You" color={SKY} xs={[200, 380, 380, 500, 200]} ys={[280, 196, 196, 240, 280]} dur={7} />
      </Window>
    </svg>
  )
}

export const SCENES = [DiscoverScene, DefineScene, DesignScene, ShipScene, GrowScene]
