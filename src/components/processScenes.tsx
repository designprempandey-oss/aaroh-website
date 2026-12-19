import * as React from 'react'
import { motion } from 'motion/react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  Video01Icon, UserGroupIcon, Search01Icon, Target02Icon, FlagIcon, PenTool03Icon, TextFontIcon, PaintBoardIcon, Layers01Icon,
  LaptopIcon, Tablet01Icon, SmartPhone01Icon, Rocket01Icon, CheckmarkCircle02Icon, ArrowUpRight01Icon, SparklesIcon, Idea01Icon,
} from '@hugeicons/core-free-icons'

/* The five process steps as quiet hairline mockups: one idea each, no
   words, a few icons, one accent colour, and a single gentle loop. */

const L = 'var(--line)', E = 'var(--hairline-edge)', M = 'var(--hairline-mid)', CARD = 'var(--card)', PAPER = 'var(--paper-2)'
const SKY = '#0ea5e9', VIOLET = '#8b5cf6', ORANGE = '#ff5600', GREEN = '#22c55e'
const sw = { strokeWidth: 1, vectorEffect: 'non-scaling-stroke' as const, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
const loop = (duration: number, delay = 0) => ({ duration, delay, repeat: Infinity, ease: 'easeInOut' as const })
const tint = (c: string, p = 14) => `color-mix(in oklab, ${c} ${p}%, var(--card))`
type Icon = typeof Search01Icon

/** an icon in a rounded hairline tile */
function Chip({ x, y, icon, c, s = 44, on }: { x: number; y: number; icon: Icon; c?: string; s?: number; on?: boolean }) {
  const i = Math.round(s * 0.5)
  return (
    <g transform={`translate(${x - s / 2} ${y - s / 2})`}>
      <rect width={s} height={s} rx={s * 0.28} fill={on && c ? tint(c, 16) : CARD} stroke={on && c ? c : L} {...sw} />
      <g transform={`translate(${(s - i) / 2} ${(s - i) / 2})`}><HugeiconsIcon icon={icon} size={i} color={on && c ? c : 'var(--hairline-edge)'} strokeWidth={1.5} /></g>
    </g>
  )
}
/** a placeholder line of copy */
const Bar = ({ x, y, w, h = 6, c = M, o = 0.5 }: { x: number; y: number; w: number; h?: number; c?: string; o?: number }) => <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={c} opacity={o} />
const Svg = ({ label, children }: { label: string; children: React.ReactNode }) => <svg viewBox="0 0 600 360" className="h-full w-full" role="img" aria-label={label}>{children}</svg>
const Arrow = ({ x, y }: { x: number; y: number }) => <path transform={`translate(${x} ${y})`} d="M0 0L5.2 15.5C5.6 16.7 7.2 16.8 7.8 15.7L10 11.4L15.2 10.5C16.4 10.3 16.6 8.7 15.5 8.2Z" fill={E} stroke={CARD} strokeWidth={1.4} strokeLinejoin="round" />

/* 01 · Discover: the call, the people and the research flow into one page,
   and the lens finds what's in the way. */
export function DiscoverScene() {
  const inputs: [Icon, number][] = [[Video01Icon, 120], [UserGroupIcon, 180], [Search01Icon, 240]]
  return (
    <Svg label="A call, your buyers and research flow into one page, and a lens finds what is in the way">
      {inputs.map(([ic, y], k) => (
        <g key={k}>
          <motion.path d={`M132 ${y}C190 ${y} 200 180 250 180`} fill="none" stroke={SKY} strokeDasharray="3 5" {...sw} animate={{ strokeDashoffset: [0, -16] }} transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }} opacity={0.7} />
          <Chip x={110} y={y} icon={ic} c={SKY} on={k === 0} />
        </g>
      ))}
      {/* the page */}
      <rect x={250} y={70} width={220} height={220} rx={14} fill={CARD} stroke={L} {...sw} />
      <path d="M250 96H470" stroke={L} {...sw} />
      {[0, 1, 2].map((i) => <circle key={i} cx={264 + i * 10} cy={83} r={2.6} fill="none" stroke={M} {...sw} />)}
      <Bar x={274} y={116} w={120} h={10} c={E} o={0.6} /><Bar x={274} y={134} w={86} h={10} c={E} o={0.6} />
      <Bar x={274} y={156} w={150} /><Bar x={274} y={168} w={124} />
      <rect x={274} y={186} width={60} height={20} rx={7} fill={PAPER} stroke={L} {...sw} />
      {[0, 1, 2].map((i) => <rect key={i} x={274 + i * 58} y={222} width={50} height={46} rx={8} fill={PAPER} />)}
      {/* findings */}
      {[[268, 182, 72, 28, 0.35], [268, 216, 172, 58, 0.6]].map(([x, y, w, h, t], k) => (
        <motion.rect key={k} x={x} y={y} width={w} height={h} rx={10} fill="none" stroke={SKY} strokeDasharray="4 4" {...sw} animate={{ opacity: [0, 0, 1, 1, 0] }} transition={{ ...loop(6), times: [0, t, t + 0.05, 0.92, 1] }} />
      ))}
      {/* the lens */}
      <motion.g animate={{ x: [0, 0, -70, -70, 0], y: [0, 70, 70, 0, 0] }} transition={loop(6)}>
        <circle cx={420} cy={150} r={30} fill={tint(SKY, 8)} fillOpacity={0.6} stroke={E} strokeWidth={1.6} />
        <path d="M441 171L462 192" stroke={E} strokeWidth={5} strokeLinecap="round" />
      </motion.g>
      <Chip x={500} y={80} icon={Idea01Icon} c={SKY} s={36} on />
    </Svg>
  )
}

/* 02 · Define: everyone sits on the outer ring; one dot finds the centre. */
export function DefineScene() {
  const others = [[-1.9, 118], [-1.4, 118], [-0.6, 118], [0.4, 118], [1.2, 118], [2.2, 118], [2.8, 118], [-2.6, 86], [0.9, 86], [-0.2, 86]]
  return (
    <Svg label="A target: other brands sit on the outer rings while yours moves to the centre">
      {[118, 86, 54, 22].map((r, i) => <circle key={r} cx={300} cy={180} r={r} fill={i === 3 ? tint(VIOLET, 14) : 'none'} stroke={i === 3 ? VIOLET : L} {...sw} />)}
      <path d="M300 50V310M170 180H430" stroke={L} strokeDasharray="2 5" {...sw} />
      {others.map(([a, r], i) => (
        <motion.circle key={i} cx={300 + Math.cos(a) * r} cy={180 + Math.sin(a) * r} r={6} fill={CARD} stroke={M} {...sw} animate={{ opacity: [0.5, 1, 0.5] }} transition={loop(2.4, i * 0.2)} />
      ))}
      <motion.path d="M392 107C360 120 330 150 300 180" fill="none" stroke={VIOLET} strokeDasharray="3 4" {...sw} animate={{ pathLength: [0, 1, 1, 0] }} transition={{ ...loop(5), times: [0, 0.5, 0.9, 1] }} />
      <motion.g animate={{ x: [92, 0, 0, 92], y: [-73, 0, 0, -73] }} transition={{ ...loop(5), times: [0, 0.5, 0.9, 1] }}>
        <motion.circle cx={300} cy={180} r={11} fill="none" stroke={VIOLET} {...sw} animate={{ r: [10, 22], opacity: [0.8, 0] }} transition={{ duration: 1.4, repeat: Infinity }} />
        <circle cx={300} cy={180} r={9} fill={VIOLET} />
      </motion.g>
      <Chip x={470} y={90} icon={FlagIcon} c={VIOLET} on />
      <Chip x={130} y={270} icon={Target02Icon} />
    </Svg>
  )
}

/* 03 · Design: the toolbar, the artboard building block by block, and the
   selection resizing the hero. */
export function DesignScene() {
  const tools: [Icon, boolean][] = [[PenTool03Icon, true], [TextFontIcon, false], [PaintBoardIcon, false], [Layers01Icon, false]]
  return (
    <Svg label="A design tool: a toolbar, and an artboard building itself while a block is resized">
      <rect x={70} y={70} width={60} height={220} rx={16} fill={CARD} stroke={L} {...sw} />
      {tools.map(([ic, on], i) => <Chip key={i} x={100} y={106 + i * 50} icon={ic} c={ORANGE} s={38} on={on} />)}
      {/* artboard */}
      <rect x={170} y={60} width={360} height={240} rx={14} fill={PAPER} stroke={L} {...sw} />
      <circle cx={192} cy={82} r={5} fill={ORANGE} /><Bar x={204} y={79} w={34} />
      {[0, 1, 2].map((i) => <Bar key={i} x={420 + i * 30} y={79} w={22} />)}
      <motion.rect x={240} y={112} height={12} rx={6} fill={E} opacity={0.75} animate={{ width: [0, 220, 220, 0] }} transition={{ ...loop(7), times: [0, 0.12, 0.94, 1] }} />
      <motion.rect x={270} y={132} height={12} rx={6} fill={E} opacity={0.75} animate={{ width: [0, 160, 160, 0] }} transition={{ ...loop(7), times: [0.06, 0.18, 0.94, 1] }} />
      <rect x={314} y={158} width={72} height={22} rx={8} fill={ORANGE} />
      {[0, 1, 2].map((i) => (
        <motion.rect key={i} x={194 + i * 110} y={200} width={92} height={78} rx={10} fill={CARD} stroke={L} {...sw} animate={{ opacity: [0, 1, 1, 0], y: [8, 0, 0, 0] }} transition={{ ...loop(7), times: [0.2 + i * 0.07, 0.3 + i * 0.07, 0.94, 1] }} />
      ))}
      {/* selection on the button, breathing as it's resized */}
      <motion.g animate={{ scaleX: [1, 1.18, 1.18, 1] }} style={{ originX: '350px', originY: '169px' }} transition={{ ...loop(7), times: [0.35, 0.5, 0.8, 0.95] }}>
        <rect x={309} y={153} width={82} height={32} fill="none" stroke={SKY} {...sw} />
        {[[309, 153], [391, 153], [309, 185], [391, 185]].map(([x, y], i) => <rect key={i} x={x - 3} y={y - 3} width={6} height={6} fill={CARD} stroke={SKY} {...sw} />)}
      </motion.g>
      <motion.g animate={{ x: [0, 50, 50, 0], y: [0, 6, 6, 0] }} transition={{ ...loop(7), times: [0.35, 0.5, 0.8, 0.95] }}><Arrow x={392} y={186} /></motion.g>
      <Chip x={540} y={62} icon={SparklesIcon} c={ORANGE} s={34} on />
    </Svg>
  )
}

/* 04 · Ship: every screen size checks out, then the rocket goes. */
export function ShipScene() {
  const devices: [Icon, number, number, number][] = [[LaptopIcon, 170, 150, 100], [Tablet01Icon, 300, 100, 120], [SmartPhone01Icon, 410, 64, 120]]
  return (
    <Svg label="A laptop, a tablet and a phone each get a green check, then a rocket lifts off">
      {/* the three screens, outlines only */}
      <rect x={112} y={110} width={150} height={100} rx={8} fill={CARD} stroke={E} {...sw} /><path d="M98 222H276l-8-12H106z" fill={CARD} stroke={E} {...sw} />
      <rect x={290} y={96} width={104} height={136} rx={10} fill={CARD} stroke={E} {...sw} />
      <rect x={414} y={110} width={64} height={122} rx={11} fill={CARD} stroke={E} {...sw} /><path d="M438 116h16" stroke={M} {...sw} />
      {[[124, 122, 126], [302, 110, 80], [424, 128, 44]].map(([x, y, w], i) => (
        <g key={i}><Bar x={x} y={y} w={w * 0.7} h={7} c={E} o={0.55} /><Bar x={x} y={y + 14} w={w * 0.5} /><rect x={x} y={y + 30} width={w} height={36} rx={5} fill={PAPER} /></g>
      ))}
      {/* checks, one by one */}
      {devices.map(([, x], i) => {
        const cx = [262, 394, 478][i], t = 0.15 + i * 0.15
        return (
          <motion.g key={i} animate={{ scale: [0, 0, 1, 1, 0] }} style={{ originX: `${cx}px`, originY: '104px' }} transition={{ ...loop(7), times: [0, t, t + 0.06, 0.92, 1] }}>
            <circle cx={cx} cy={104} r={12} fill={GREEN} /><path d={`M${cx - 5} 104l3.5 3.5 6.5-7`} fill="none" stroke="#fff" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
          </motion.g>
        )
      })}
      {/* progress */}
      <rect x={112} y={262} width={366} height={6} rx={3} fill={PAPER} stroke={L} {...sw} />
      <motion.rect x={112} y={262} height={6} rx={3} fill={GREEN} animate={{ width: [0, 366, 366, 0] }} transition={{ ...loop(7), times: [0, 0.6, 0.92, 1] }} />
      <Chip x={88} y={265} icon={CheckmarkCircle02Icon} c={GREEN} s={34} on />
      {/* the rocket */}
      <motion.path d="M520 230C520 170 530 120 548 80" fill="none" stroke={GREEN} strokeDasharray="3 5" {...sw} animate={{ pathLength: [0, 0, 1, 1, 0] }} transition={{ ...loop(7), times: [0, 0.6, 0.8, 0.92, 1] }} />
      <motion.g animate={{ x: [0, 0, 28, 28, 0], y: [0, 0, -150, -150, 0], opacity: [1, 1, 1, 0, 1] }} transition={{ ...loop(7), times: [0, 0.6, 0.85, 0.93, 1] }}>
        <Chip x={520} y={240} icon={Rocket01Icon} c={GREEN} on />
      </motion.g>
    </Svg>
  )
}

/* 05 · Grow: before is flat, after climbs. */
export function GrowScene() {
  const before = [40, 46, 42, 48], after = [70, 96, 124, 158]
  return (
    <Svg label="A chart: bars before launch stay flat, bars after launch climb, with a rising arrow">
      <rect x={90} y={60} width={420} height={240} rx={14} fill={CARD} stroke={L} {...sw} />
      {[110, 160, 210].map((y) => <path key={y} d={`M114 ${y}H486`} stroke={L} strokeDasharray="2 5" {...sw} />)}
      <path d="M114 260H486" stroke={E} {...sw} />
      <path d="M300 84V268" stroke={M} strokeDasharray="3 4" {...sw} />
      <Chip x={300} y={84} icon={Rocket01Icon} s={30} />
      {before.map((h, i) => <rect key={i} x={128 + i * 40} y={260 - h} width={24} height={h} rx={5} fill={PAPER} stroke={L} {...sw} />)}
      {after.map((h, i) => (
        <motion.rect key={i} x={318 + i * 40} width={24} rx={5} fill={i === 3 ? ORANGE : tint(ORANGE, 22 + i * 10)} animate={{ height: [0, h, h, 0], y: [260, 260 - h, 260 - h, 260] }} transition={{ ...loop(6), times: [0.05 + i * 0.06, 0.3 + i * 0.06, 0.92, 1], ease: [0.22, 1, 0.36, 1] }} />
      ))}
      <motion.path d="M140 214L180 208L220 214L260 206L330 186L370 160L410 132L450 98" fill="none" stroke={E} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" animate={{ pathLength: [0, 1, 1, 0] }} transition={{ ...loop(6), times: [0, 0.55, 0.92, 1] }} />
      <motion.g animate={{ scale: [0, 0, 1, 1, 0] }} style={{ originX: '470px', originY: '82px' }} transition={{ ...loop(6), times: [0, 0.55, 0.62, 0.92, 1] }}>
        <Chip x={470} y={82} icon={ArrowUpRight01Icon} c={ORANGE} s={36} on />
      </motion.g>
    </Svg>
  )
}

export const SCENES = [DiscoverScene, DefineScene, DesignScene, ShipScene, GrowScene]
