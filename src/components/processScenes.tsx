import * as React from 'react'
import { motion } from 'motion/react'

/* Flat hairline scenes for the five process steps, drawn as the real
   tools we use: the call, the strategy board, the Figma file, the launch
   and the analytics. Multiplayer cursors carry names, like in Figma. */

const L = 'var(--line)', E = 'var(--hairline-edge)', M = 'var(--hairline-mid)', CARD = 'var(--card)', PAPER = 'var(--paper-2)'
const SKY = '#0ea5e9', GREEN = '#22c55e'
const sw = { strokeWidth: 1, vectorEffect: 'non-scaling-stroke' as const, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
const loop = (duration: number, delay = 0) => ({ duration, delay, repeat: Infinity, ease: 'easeInOut' as const })

/** A Figma-style cursor: rounded arrow and a name pill. */
export function Cursor({ name, color, xs, ys, dur, delay = 0, flip }: { name: string; color: string; xs: number[]; ys: number[]; dur: number; delay?: number; flip?: boolean }) {
  return (
    <motion.g animate={{ x: xs, y: ys }} transition={{ ...loop(dur, delay) }}>
      <g transform={flip ? 'scale(-1,1)' : undefined}>
        <path d="M0 0L5.2 15.5C5.6 16.7 7.2 16.8 7.8 15.7L10 11.4L15.2 10.5C16.4 10.3 16.6 8.7 15.5 8.2Z" fill={color} stroke={color} strokeWidth={1.5} strokeLinejoin="round" />
      </g>
      <g transform={flip ? 'translate(-16 18)' : 'translate(12 18)'}>
        <rect x={flip ? -(name.length * 6.6 + 18) : 0} y={0} width={name.length * 6.6 + 18} height={20} rx={10} fill={color} />
        <text x={flip ? -(name.length * 6.6 + 18) / 2 : (name.length * 6.6 + 18) / 2} y={14} textAnchor="middle" fontSize={11.5} fontWeight={600} fill="#fff" fontFamily="var(--font-sans)">{name}</text>
      </g>
    </motion.g>
  )
}

function Window({ children, title }: { children: React.ReactNode; title?: string }) {
  return (
    <g>
      <rect x={16} y={16} width={568} height={328} rx={14} fill={CARD} stroke={L} {...sw} />
      <path d="M16 46H584" stroke={L} {...sw} />
      {[0, 1, 2].map((i) => <circle key={i} cx={34 + i * 14} cy={31} r={4} fill="none" stroke={M} {...sw} />)}
      {title && <text x={300} y={35} textAnchor="middle" fontSize={11} fill={E} fontFamily="var(--font-sans)">{title}</text>}
      {children}
    </g>
  )
}
const Txt = ({ x, y, children, size = 11, fill = E, anchor = 'start', weight = 400 }: { x: number; y: number; children: React.ReactNode; size?: number; fill?: string; anchor?: 'start' | 'middle' | 'end'; weight?: number }) =>
  <text x={x} y={y} fontSize={size} fill={fill} textAnchor={anchor} fontWeight={weight} fontFamily="var(--font-sans)">{children}</text>
const Bar = ({ x, y, w, o = 1 }: { x: number; y: number; w: number; o?: number }) => <rect x={x} y={y} width={w} height={6} rx={3} fill={M} opacity={o * 0.55} />

/* 01 · Discover: a Google Meet kickoff. The speaker ring hops between
   tiles while the notes write themselves. */
function Person({ cx, cy }: { cx: number; cy: number }) {
  return <g><circle cx={cx} cy={cy - 14} r={18} fill={CARD} stroke={E} {...sw} /><path d={`M${cx - 36} ${cy + 40}C${cx - 34} ${cy + 12} ${cx - 18} ${cy + 6} ${cx} ${cy + 6}S${cx + 34} ${cy + 12} ${cx + 36} ${cy + 40}`} fill={CARD} stroke={E} {...sw} /></g>
}
export function DiscoverScene() {
  return (
    <svg viewBox="0 0 600 360" className="h-full w-full" role="img" aria-label="A video kickoff call with live notes">
      <Window title="Kickoff · Google Meet">
        {[0, 1].map((i) => (
          <g key={i}>
            <rect x={36 + i * 196} y={62} width={182} height={150} rx={12} fill={PAPER} stroke={L} {...sw} />
            <Person cx={127 + i * 196} cy={132} />
            <rect x={46 + i * 196} y={184} width={i ? 46 : 64} height={18} rx={9} fill={CARD} />
            <Txt x={56 + i * 196} y={197} size={10.5}>{i ? 'Prem' : 'You'}</Txt>
            <motion.rect x={36 + i * 196} y={62} width={182} height={150} rx={12} fill="none" stroke={GREEN} strokeWidth={2} vectorEffect="non-scaling-stroke" animate={{ opacity: i ? [0, 0, 1, 1, 0] : [1, 1, 0, 0, 1] }} transition={{ ...loop(5), times: [0, 0.45, 0.5, 0.95, 1] }} />
          </g>
        ))}
        {/* controls */}
        {[0, 1, 2].map((i) => <circle key={i} cx={176 + i * 44} cy={252} r={15} fill={i === 2 ? '#ef4444' : PAPER} stroke={i === 2 ? 'none' : L} {...sw} />)}
        <path d="M172 247v6a4 4 0 008 0v-6a4 4 0 00-8 0zM168 253a8 8 0 0016 0M176 261v3" fill="none" stroke={E} {...sw} />
        <path d="M212 246h12v12h-12zM224 250l6-3v10l-6-3" fill="none" stroke={E} {...sw} />
        <path d="M256 254c3-4 10-4 16 0" fill="none" stroke="#fff" strokeWidth={2.2} strokeLinecap="round" />
        {/* notes */}
        <rect x={430} y={62} width={136} height={232} rx={12} fill={CARD} stroke={L} {...sw} />
        <Txt x={444} y={84} size={11.5} fill="var(--ink)" weight={600}>Notes</Txt>
        {[0, 1, 2, 3, 4, 5].map((k) => (
          <motion.rect key={k} x={444} y={100 + k * 22} height={6} rx={3} fill={M} opacity={0.55} initial={{ width: 0 }} animate={{ width: [0, 96 - (k % 3) * 18, 96 - (k % 3) * 18, 0] }} transition={{ ...loop(6, k * 0.35), times: [0, 0.25, 0.9, 1] }} />
        ))}
        <rect x={444} y={248} width={70} height={24} rx={8} fill={PAPER} stroke={L} {...sw} /><Txt x={479} y={264} size={10.5} anchor="middle">Buyers</Txt>
        <Cursor name="Prem" color={GREEN} xs={[340, 470, 500, 340]} ys={[150, 120, 260, 150]} dur={7} />
      </Window>
    </svg>
  )
}

/* 02 · Define: the strategy board. Rivals bunch up in one corner of the
   positioning map; we drag you into the open space. */
const RIVALS: [number, number, string][] = [[158, 236, 'A'], [184, 254, 'B'], [142, 266, 'C'], [196, 228, 'D']]
export function DefineScene() {
  return (
    <svg viewBox="0 0 600 360" className="h-full w-full" role="img" aria-label="A positioning map where rivals cluster and you move to open space">
      <Window title="Positioning · Strategy board">
        <path d="M80 190H420M250 70V310" stroke={L} {...sw} />
        <Txt x={424} y={194} size={10}>Premium</Txt><Txt x={30} y={194} size={10}>Cheap</Txt>
        <Txt x={250} y={64} size={10} anchor="middle">Simple</Txt><Txt x={250} y={326} size={10} anchor="middle">Complex</Txt>
        {RIVALS.map(([x, y, n], i) => (
          <motion.g key={n} animate={{ x: [0, i % 2 ? 2 : -2, 0], y: [0, -2, 0] }} transition={loop(2 + i * 0.4)}>
            <circle cx={x} cy={y} r={13} fill={PAPER} stroke={M} {...sw} /><Txt x={x} y={y + 4} size={10} anchor="middle">{n}</Txt>
          </motion.g>
        ))}
        <motion.path d="M190 240C250 210 300 150 350 112" fill="none" stroke={SKY} strokeDasharray="3 4" {...sw} initial={{ pathLength: 0 }} animate={{ pathLength: [0, 1, 1, 0] }} transition={{ ...loop(6), times: [0, 0.45, 0.9, 1] }} />
        <motion.g animate={{ x: [0, 160, 160, 0], y: [0, -128, -128, 0] }} transition={{ ...loop(6), times: [0, 0.45, 0.9, 1] }}>
          <circle cx={190} cy={240} r={16} fill={SKY} /><Txt x={190} y={244} size={10.5} fill="#fff" anchor="middle" weight={600}>You</Txt>
        </motion.g>
        {/* sticky notes */}
        {['For seed SaaS', 'Calm, expert', 'Proof first'].map((t, i) => (
          <motion.g key={t} animate={{ rotate: [i - 1.5, i - 0.5, i - 1.5] }} transition={loop(3 + i)} style={{ originX: '510px', originY: `${96 + i * 70}px` }}>
            <rect x={452} y={70 + i * 70} width={116} height={56} rx={6} fill={i === 1 ? 'color-mix(in oklab, #fbbf24 22%, var(--card))' : PAPER} stroke={L} {...sw} />
            <Txt x={464} y={92 + i * 70} size={11} fill="var(--ink)">{t}</Txt>
            <Bar x={464} y={104 + i * 70} w={64} />
          </motion.g>
        ))}
        <Cursor name="Founder" color={SKY} xs={[214, 374, 374, 214]} ys={[256, 128, 128, 256]} dur={6} />
      </Window>
    </svg>
  )
}

/* 03 · Design: the Figma file. Layers, a frame being built, a selected
   button with its component tag, and two people working live. */
export function DesignScene() {
  return (
    <svg viewBox="0 0 600 360" className="h-full w-full" role="img" aria-label="A Figma file with a landing page being designed by two people">
      <Window title="Aaroh × You · Figma">
        <path d="M128 46V344M472 46V344" stroke={L} {...sw} />
        {['Frame · Home', 'Nav', 'Hero', 'Button', 'Cards', 'Footer'].map((t, i) => (
          <g key={t}>
            {i === 3 && <rect x={22} y={60 + i * 24} width={100} height={20} rx={5} fill="color-mix(in oklab, #0ea5e9 14%, var(--card))" />}
            <Txt x={i ? 40 : 30} y={74 + i * 24} size={10.5} fill={i === 3 ? 'var(--ink)' : E}>{t}</Txt>
          </g>
        ))}
        {/* the frame */}
        <Txt x={160} y={70} size={10}>Home · Desktop</Txt>
        <rect x={160} y={78} width={280} height={244} rx={6} fill={PAPER} stroke={L} {...sw} />
        <Bar x={176} y={92} w={40} /><Bar x={340} y={92} w={22} /><Bar x={370} y={92} w={22} /><Bar x={400} y={92} w={24} />
        <rect x={210} y={124} width={180} height={12} rx={6} fill={E} opacity={0.75} />
        <rect x={234} y={144} width={132} height={8} rx={4} fill={M} opacity={0.6} />
        <rect x={262} y={168} width={76} height={24} rx={8} fill="var(--ink)" />
        {[0, 1, 2].map((i) => <motion.rect key={i} x={176 + i * 86} y={216} width={76} height={90} rx={8} fill={CARD} stroke={L} {...sw} initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 1, 0] }} transition={{ ...loop(6, i * 0.4), times: [0, 0.15, 0.9, 1] }} />)}
        {/* selection on the button */}
        <rect x={258} y={164} width={84} height={32} fill="none" stroke={SKY} {...sw} />
        {[[258, 164], [342, 164], [258, 196], [342, 196]].map(([x, y], i) => <rect key={i} x={x - 3} y={y - 3} width={6} height={6} fill={CARD} stroke={SKY} {...sw} />)}
        <rect x={258} y={200} width={98} height={18} rx={4} fill={SKY} /><Txt x={264} y={213} size={10} fill="#fff" weight={600}>Button / Primary</Txt>
        {/* properties */}
        {['Fill', 'Radius', 'Padding', 'Effects'].map((t, i) => (
          <g key={t}><Txt x={486} y={74 + i * 44} size={10.5}>{t}</Txt><rect x={486} y={82 + i * 44} width={84} height={18} rx={5} fill={PAPER} stroke={L} {...sw} /></g>
        ))}
        <circle cx={496} cy={91} r={5} fill="var(--ink)" />
        <Cursor name="Sr Designers" color={SKY} xs={[300, 410, 300, 300]} ys={[150, 240, 250, 150]} dur={8} />
        <Cursor name="Prem" color={GREEN} xs={[520, 420, 360, 520]} ys={[120, 110, 186, 120]} dur={7} delay={0.6} flip />
      </Window>
    </svg>
  )
}

/* 04 · Ship: seven days on the calendar fill in and the site goes live. */
export function ShipScene() {
  return (
    <svg viewBox="0 0 600 360" className="h-full w-full" role="img" aria-label="Seven days fill in and the site is published live">
      <Window title="yourstartup.com">
        {Array.from({ length: 7 }, (_, d) => (
          <g key={d}>
            <rect x={40 + d * 76} y={66} width={64} height={60} rx={10} fill={PAPER} stroke={L} {...sw} />
            <motion.rect x={40 + d * 76} y={66} width={64} height={60} rx={10} fill={d === 6 ? GREEN : 'var(--ink)'} animate={{ opacity: [0, 0, 1, 1, 0] }} transition={{ ...loop(7), times: [0, d * 0.09, d * 0.09 + 0.04, 0.95, 1] }} />
            <Txt x={72 + d * 76} y={92} size={10.5} anchor="middle" fill="var(--muted)">Day</Txt>
            <Txt x={72 + d * 76} y={112} size={15} anchor="middle" weight={600} fill="var(--muted)">{d + 1}</Txt>
          </g>
        ))}
        {/* browser preview */}
        <rect x={40} y={146} width={520} height={176} rx={12} fill={PAPER} stroke={L} {...sw} />
        <rect x={120} y={176} width={240} height={14} rx={7} fill={E} opacity={0.7} />
        <rect x={120} y={200} width={170} height={8} rx={4} fill={M} opacity={0.6} />
        <rect x={120} y={226} width={86} height={26} rx={8} fill="var(--ink)" />
        <rect x={392} y={168} width={140} height={130} rx={10} fill={CARD} stroke={L} {...sw} />
        <rect x={60} y={290} width={300} height={8} rx={4} fill={CARD} stroke={L} {...sw} />
        <motion.rect x={60} y={290} height={8} rx={4} fill={GREEN} initial={{ width: 0 }} animate={{ width: [0, 300, 300, 0] }} transition={{ ...loop(7), times: [0, 0.6, 0.95, 1] }} />
        <motion.g animate={{ opacity: [0, 0, 1, 1, 0], scale: [0.6, 0.6, 1, 1, 0.6] }} transition={{ ...loop(7), times: [0, 0.6, 0.66, 0.95, 1] }} style={{ originX: '420px', originY: '294px' }}>
          <rect x={380} y={282} width={84} height={24} rx={12} fill={GREEN} /><circle cx={396} cy={294} r={3.5} fill="#fff" /><Txt x={430} y={298} size={11} fill="#fff" anchor="middle" weight={600}>Live</Txt>
        </motion.g>
        <Cursor name="Prem" color={GREEN} xs={[300, 420, 420, 300]} ys={[230, 296, 296, 230]} dur={7} />
      </Window>
    </svg>
  )
}

/* 05 · Grow: the numbers after launch. The line climbs, the result pops. */
export function GrowScene() {
  return (
    <svg viewBox="0 0 600 360" className="h-full w-full" role="img" aria-label="An analytics chart climbing after launch">
      <Window title="Analytics · 30 days">
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <rect x={36 + i * 180} y={62} width={166} height={64} rx={10} fill={PAPER} stroke={L} {...sw} />
            <Txt x={50 + i * 180} y={84} size={10.5}>{['Demo requests', 'Sign-up rate', 'Time on site'][i]}</Txt>
            <Txt x={50 + i * 180} y={112} size={20} weight={600} fill="var(--ink)">{['+38%', '4.1%', '2m 40s'][i]}</Txt>
          </g>
        ))}
        {[160, 200, 240, 280].map((y) => <path key={y} d={`M40 ${y}H560`} stroke={L} strokeDasharray="2 4" {...sw} />)}
        <path d="M40 300H560" stroke={L} {...sw} />
        <motion.path d="M40 284C90 280 120 288 170 276S240 268 290 250 360 214 410 196 490 170 560 150" fill="none" stroke="var(--ink)" strokeWidth={2} strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: [0, 1, 1] }} transition={{ ...loop(5), times: [0, 0.6, 1] }} />
        <path d="M290 150V300" stroke={M} strokeDasharray="3 3" {...sw} />
        <rect x={262} y={306} width={56} height={18} rx={9} fill={PAPER} /><Txt x={290} y={319} size={10} anchor="middle">Launch</Txt>
        <motion.g animate={{ opacity: [0, 0, 1, 1, 0], y: [8, 8, 0, 0, 8] }} transition={{ ...loop(5), times: [0, 0.55, 0.65, 0.95, 1] }}>
          <rect x={470} y={112} width={86} height={26} rx={8} fill="var(--ink)" /><Txt x={513} y={129} size={11} fill="var(--paper)" anchor="middle" weight={600}>+38% demos</Txt>
          <circle cx={556} cy={152} r={5} fill={CARD} stroke="var(--ink)" strokeWidth={2} />
        </motion.g>
        <Cursor name="You" color={SKY} xs={[200, 540, 540, 200]} ys={[250, 160, 160, 250]} dur={5} />
      </Window>
    </svg>
  )
}

export const SCENES = [DiscoverScene, DefineScene, DesignScene, ShipScene, GrowScene]
