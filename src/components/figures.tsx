import * as React from 'react'
import { motion, useAnimationFrame } from 'motion/react'
import { Iso, Box, Plane, WallX, WallY, Line, Ring, Cylinder, iso, ax, ay, ring, tint, useIsoHover, type V3 } from '@/components/iso'

/* Hairline figures drawn for Aaroh. Every one moves on its own and
   answers the pointer (or its card's hover). */

const loop = (duration: number, delay = 0, ease: 'easeInOut' | 'linear' = 'easeInOut') => ({ duration, delay, repeat: Infinity, ease })
const depth = <T extends { x: number; y: number }>(a: T[]) => [...a].sort((p, q) => p.x + p.y - (q.x + q.y))
const sp = (p: V3) => iso(p[0], p[1], p[2])
/** screen-space keyframes through world points, relative to the first */
function track(points: V3[]) {
  const [x0, y0] = sp(points[0])
  return { x: points.map((p) => sp(p)[0] - x0), y: points.map((p) => sp(p)[1] - y0) }
}
type FigProps = { className?: string; hover?: boolean; accent?: string }
const F = ({ label, ratio, pad, children, ...p }: FigProps & { label: string; ratio?: number; pad?: number; children: React.ReactNode }) => <Iso label={label} ratio={ratio} pad={pad} {...p}>{children}</Iso>

/* ============================== PROBLEMS ============================== */
const GRID = depth([0, 1, 2].flatMap((c) => [0, 1].map((r) => ({ x: c * 30, y: r * 30 }))))

export function P01(p: FigProps) {
  return (
    <F label="Six identical blocks: you look like everyone else" ratio={16 / 10} {...p}>
      <Plane x={-8} y={-8} w={86} d={56} tone="lo" />
      <motion.g animate={{ y: [0, -3, 0] }} transition={loop(2.6)}>
        {GRID.map((g) => <Box key={`${g.x}${g.y}`} x={g.x} y={g.y} w={18} d={18} h={14} tone="mid" />)}
      </motion.g>
    </F>
  )
}
export function S01(p: FigProps) {
  const { hover } = useIsoHover()
  return (
    <F label="One block stands up from the grid in orange: a brand only you can own" ratio={16 / 10} {...p}>
      <Plane x={-8} y={-8} w={86} d={56} tone="lo" />
      {GRID.map((g) => g.x === 30 && g.y === 30
        ? <motion.g key="me" animate={{ y: hover ? -14 : [0, -8, 0] }} transition={hover ? { type: 'spring', bounce: 0.4 } : loop(2.2)}><Box x={g.x} y={g.y} w={18} d={18} h={26} tone="accent" top={tint(30)} side={tint(8)} /></motion.g>
        : <Box key={`${g.x}${g.y}`} x={g.x} y={g.y} w={18} d={18} h={14} tone="mid" />)}
    </F>
  )
}

const CROOKED: [number, number][] = [[0, 0], [7, -5], [-6, 5], [9, 3], [-4, -7]]
export function P02(p: FigProps) {
  return (
    <F label="Five crooked slabs of text: a confusing story" ratio={16 / 10} {...p}>
      {CROOKED.map(([dx, dy], i) => (
        <motion.g key={i} animate={{ x: [0, i % 2 ? 2.5 : -2.5, 0] }} transition={loop(1.6 + i * 0.3)}>
          <Box x={dx} y={dy} z={i * 6} w={56} d={40} h={3} tone="mid" />
          {i === 4 && [[8, 8, 40], [8, 16, 22], [8, 24, 46], [8, 32, 14]].map(([x, y, l], k) => <Line key={k} p={[[dx + x, dy + y, 27.2], [dx + x + l, dy + y, 27.2]]} tone="edge" dash={k % 2 ? '2 3' : undefined} />)}
        </motion.g>
      ))}
    </F>
  )
}
export function S02(p: FigProps) {
  return (
    <F label="Three aligned slabs with one clear headline" ratio={16 / 10} {...p}>
      {[0, 1, 2].map((i) => <Box key={i} x={0} y={0} z={i * 8} w={56} d={40} h={4} tone={i === 2 ? 'accent' : 'mid'} top={i === 2 ? tint(10) : undefined} />)}
      <motion.path d={`M${iso(8, 10, 20).join(' ')}L${iso(46, 10, 20).join(' ')}`} stroke="var(--accent, var(--orange))" strokeWidth={2.2} strokeLinecap="round" fill="none" style={{ vectorEffect: 'non-scaling-stroke' }} initial={{ pathLength: 0 }} animate={{ pathLength: [0, 1, 1, 0] }} transition={{ ...loop(3.2), times: [0, 0.35, 0.85, 1] }} />
      {[[8, 20, 30], [8, 28, 22]].map(([x, y, l], k) => <motion.g key={k} animate={{ opacity: [0, 1, 1, 0] }} transition={{ ...loop(3.2), times: [0.2, 0.45, 0.85, 1] }}><Line p={[[x, y, 20], [x + l, y, 20]]} tone="edge" /></motion.g>)}
    </F>
  )
}

export function P03(p: FigProps) {
  return (
    <F label="A tiny block on a big plinth next to the outline of where you should be" ratio={16 / 10} {...p}>
      <Box x={0} y={0} w={70} d={60} h={4} tone="mid" />
      <Box x={22} y={18} z={4} w={26} d={26} h={52} tone="lo" dash top="transparent" side="transparent" />
      <motion.g animate={{ y: [0, -2, 0] }} transition={loop(2)}><Box x={30} y={26} z={4} w={10} d={10} h={8} tone="edge" /></motion.g>
    </F>
  )
}
const BARS = [12, 22, 34, 50]
export function S03(p: FigProps) {
  const { hover } = useIsoHover()
  return (
    <F label="Bars step up to a tall orange one: you look like the leader" ratio={16 / 10} {...p}>
      <Plane x={-6} y={-6} w={84} d={30} tone="lo" />
      {BARS.map((h, i) => (
        <motion.g key={i} initial={false} animate={{ y: hover && i === 3 ? -8 : 0 }} transition={{ type: 'spring', bounce: 0.4 }}>
          <Box x={i * 19} y={0} w={14} d={14} h={h} tone={i === 3 ? 'accent' : 'mid'} top={i === 3 ? tint(30) : undefined} side={i === 3 ? tint(8) : undefined} />
        </motion.g>
      ))}
      <motion.g animate={{ y: [0, -5, 0], opacity: [0.4, 1, 0.4] }} transition={loop(2)}>
        <Line p={[[60, 7, 60], [60, 7, 72]]} tone="accent" /><Line p={[[57, 7, 68], [60, 7, 72], [63, 7, 68]]} tone="accent" />
      </motion.g>
    </F>
  )
}

const TILES = [0, 1, 2, 3, 4, 5]
export function P04(p: FigProps) {
  const path = track([[7, 7, 8], [24, 7, 8], [41, 7, 8], [55, 7, 8], [55, 7, -16]])
  return (
    <F label="A path of tiles with a gap; the ball falls through" ratio={16 / 10} {...p}>
      {TILES.map((i) => i !== 3 && <Box key={i} x={i * 17} y={0} w={14} d={14} h={3} tone="mid" />)}
      <Plane x={51} y={0} z={0} w={14} d={14} tone="lo" dash />
      <motion.g animate={{ x: path.x, y: path.y, opacity: [1, 1, 1, 1, 0] }} transition={{ ...loop(3, 0.4, 'linear'), times: [0, 0.25, 0.5, 0.68, 0.85] }}>
        <circle cx={sp([7, 7, 8])[0]} cy={sp([7, 7, 8])[1]} r={4.6} fill="var(--hairline-plate)" stroke="var(--hairline-edge)" strokeWidth="var(--hairline-stroke)" style={{ vectorEffect: 'non-scaling-stroke' }} />
      </motion.g>
    </F>
  )
}
export function S04(p: FigProps) {
  const path = track([[7, 7, 8], [92, 7, 8]])
  return (
    <F label="A full path to an orange goal with a flag; the ball arrives" ratio={16 / 10} {...p}>
      {TILES.map((i) => <Box key={i} x={i * 17} y={0} w={14} d={14} h={3} tone={i === 5 ? 'accent' : 'mid'} top={i === 5 ? tint(30) : undefined} />)}
      <Line p={[[92, 3, 3], [92, 3, 34]]} tone="edge" />
      <motion.g animate={{ skewY: [0, -4, 0] }} transition={loop(1.4)}><Line p={[[92, 3, 34], [92, -9, 29], [92, 3, 24]]} tone="accent" close fill={tint(40)} /></motion.g>
      <motion.g animate={{ x: [0, path.x[1], path.x[1]], y: [0, path.y[1], path.y[1]] }} transition={{ ...loop(3.2, 0.2, 'easeInOut'), times: [0, 0.7, 1] }}>
        <circle cx={sp([7, 7, 8])[0]} cy={sp([7, 7, 8])[1]} r={4.6} fill="var(--hairline-plate)" stroke="var(--accent, var(--orange))" strokeWidth="var(--hairline-stroke)" style={{ vectorEffect: 'non-scaling-stroke' }} />
      </motion.g>
    </F>
  )
}

const CAL = depth([0, 1, 2, 3, 4].flatMap((c) => [0, 1, 2].map((r) => ({ x: c * 15, y: r * 15 }))))
export function P05(p: FigProps) {
  return (
    <F label="A calendar where days go missing and the typing dots stop" ratio={16 / 10} {...p}>
      {CAL.map((t, i) => <Plane key={i} x={t.x} y={t.y} w={12} d={12} tone={i % 4 === 1 ? 'lo' : 'mid'} dash={i % 4 === 1} />)}
      <motion.g animate={{ y: [0, -3, 0] }} transition={loop(2.4)}>
        <Box x={52} y={-30} z={22} w={30} d={4} h={16} tone="edge" />
        {[0, 1, 2].map((k) => <motion.g key={k} animate={{ opacity: [0.15, 1, 0.15, 0.15] }} transition={{ ...loop(2.4, k * 0.2), times: [0, 0.2, 0.4, 1] }}><Ring c={[60 + k * 7, -26, 30]} r={1.6} plane="y" tone="edge" /></motion.g>)}
      </motion.g>
    </F>
  )
}
export function S05(p: FigProps) {
  return (
    <F label="A calendar where every other day lights up: an update every 48 hours" ratio={16 / 10} {...p}>
      {CAL.map((t, i) => (
        <g key={i}>
          <Plane x={t.x} y={t.y} w={12} d={12} tone="mid" />
          {i % 2 === 0 && <motion.g animate={{ opacity: [0, 1, 1, 0] }} transition={{ ...loop(3.6, i * 0.12), times: [0, 0.15, 0.7, 1] }}><Box x={t.x + 2} y={t.y + 2} w={8} d={8} h={3} tone="accent" top={tint(35)} /></motion.g>}
        </g>
      ))}
    </F>
  )
}

export function P06(p: FigProps) {
  return (
    <F label="A tall senior pillar fades out and a small junior one takes over" ratio={16 / 10} {...p}>
      <Plane x={-14} y={-14} w={100} d={40} tone="lo" />
      <Line p={[[0, 6, 0], [70, 6, 0]]} tone="mid" dash="3 3" />
      <motion.g animate={{ opacity: [1, 1, 0.12, 0.12, 1] }} transition={{ ...loop(4), times: [0, 0.3, 0.45, 0.85, 1] }}><Cylinder x={0} y={6} r={7} h={36} tone="edge" /></motion.g>
      <motion.g animate={{ opacity: [0.1, 0.1, 1, 1, 0.1] }} transition={{ ...loop(4), times: [0, 0.3, 0.45, 0.85, 1] }}><Cylinder x={70} y={6} r={4} h={12} tone="edge" /></motion.g>
    </F>
  )
}
export function S06(p: FigProps) {
  const t = { x: [0, ax(32).x, ax(64).x, ax(64).x, 0], y: [0, ax(32).y, ax(64).y, ax(64).y, 0] }
  return (
    <F label="One orange pillar walks every stage: the person you meet does the work" ratio={16 / 10} {...p}>
      <Line p={[[10, 10, 0], [74, 10, 0]]} tone="accent" />
      {[0, 32, 64].map((x) => <Box key={x} x={x} y={0} w={20} d={20} h={2} tone="mid" />)}
      <motion.g animate={t} transition={{ ...loop(5), times: [0, 0.3, 0.6, 0.85, 1] }}><Cylinder x={10} y={10} z={2} r={5} h={22} tone="accent" top={tint(35)} /></motion.g>
    </F>
  )
}

const SHEETS = [0, 1, 2, 3, 4]
const NOTES: [number, number, number][] = [[6, 4, 0], [30, 2, 1], [18, 20, 2], [36, 22, 3]]
export function P07(p: FigProps) {
  return (
    <F label="A stack of revisions, v1 to v5, buried under sticky-note opinions" ratio={16 / 10} {...p}>
      <Box x={-6} y={-6} w={66} d={48} h={3} tone="mid" />
      {SHEETS.map((i) => (
        <motion.g key={i} animate={{ x: [0, (i % 2 ? 2 : -2), 0], y: [0, -1, 0] }} transition={loop(2.2 + i * 0.3, i * 0.2)}>
          <g transform={`translate(${(i - 2) * 2.5},${-i * 2.2})`}>
            <Box x={4} y={2} z={3} w={44} d={32} h={0.8} tone={i === 4 ? 'edge' : 'mid'} />
            {i === 4 && [8, 14, 20].map((yy) => <Line key={yy} p={[[10, yy, 3.8], [34, yy, 3.8]]} tone="lo" />)}
          </g>
        </motion.g>
      ))}
      {NOTES.map(([x, y, k]) => (
        <motion.g key={k} initial={{ y: -14, opacity: 0 }} animate={{ y: [-14, 0, 0, -14], opacity: [0, 1, 1, 0] }} transition={{ ...loop(4.4, k * 0.5), times: [0, 0.18, 0.82, 1] }}>
          <g transform="translate(0,-11)"><Box x={x} y={y} z={4} w={11} d={11} h={0.6} tone="edge" />
            <Line p={[[x + 2.5, y + 4, 4.7], [x + 8.5, y + 4, 4.7]]} tone="mid" /><Line p={[[x + 2.5, y + 7, 4.7], [x + 6.5, y + 7, 4.7]]} tone="mid" /></g>
        </motion.g>
      ))}
      <motion.g style={{ originX: '50%', originY: '50%' }} animate={{ rotate: 360 }} transition={loop(9, 0, 'linear')}>
        <Line p={ring(27, 18, 26, 30, 'z', 48).slice(4, 44)} tone="lo" dash="2 3" />
      </motion.g>
    </F>
  )
}
export function S07(p: FigProps) {
  const { hover } = useIsoHover()
  return (
    <F label="One page, one reasoned decision, approved" ratio={16 / 10} {...p}>
      <Box x={-6} y={-6} w={66} d={48} h={3} tone="mid" />
      <Box x={4} y={2} z={3} w={44} d={32} h={0.8} tone="edge" />
      {[8, 13, 18].map((yy, i) => <Line key={yy} p={[[10, yy, 3.8], [i === 2 ? 26 : 38, yy, 3.8]]} tone="mid" />)}
      <Line p={[[10, 24, 3.8], [22, 24, 3.8], [22, 30, 3.8], [10, 30, 3.8]]} close tone="mid" />
      <motion.g animate={{ y: hover ? -4 : 0 }} transition={{ type: 'spring', duration: 0.6, bounce: 0.3 }}>
        <Cylinder x={38} y={26} z={3.8} r={6} h={2} tone="accent" top={tint(18)} />
        <motion.path d={`M${iso(35, 26, 6).join(' ')}L${iso(37.5, 28.5, 6).join(' ')}L${iso(41.5, 23.5, 6).join(' ')}`} fill="none" stroke="var(--accent, var(--orange))" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: [0, 1, 1, 0] }} transition={{ ...loop(3), times: [0, 0.25, 0.85, 1] }} />
      </motion.g>
      <Line p={[[48, 18, 3.4], [64, 18, 3.4]]} tone="lo" dash="2 3" />
    </F>
  )
}

const BLOCKS: [number, number][] = [[8, 10], [28, 10], [48, 10]]
export function P08(p: FigProps) {
  return (
    <F label="A neat design on top, and below it the same blocks fallen apart in production" ratio={16 / 10} {...p}>
      <Box x={0} y={0} w={70} d={40} h={2} tone="mid" />
      {[[6, 18], [31, 4], [52, 20]].map(([x, y], i) => <motion.g key={i} animate={{ x: [0, i === 1 ? 3 : -2, 0], rotate: 0 }} transition={loop(0.7 + i * 0.2)}><Box x={x} y={y} z={2} w={14} d={14} h={i === 2 ? 3 : 6} tone="edge" /></motion.g>)}
      <g transform="translate(0,-46)">
        <Box x={0} y={0} w={70} d={40} h={2} tone="mid" />
        {BLOCKS.map(([x, y], i) => <Box key={i} x={x} y={y} z={2} w={14} d={14} h={6} tone="edge" />)}
      </g>
    </F>
  )
}
export function S08(p: FigProps) {
  return (
    <F label="Design and production line up block for block" ratio={16 / 10} {...p}>
      <Box x={0} y={0} w={70} d={40} h={2} tone="mid" />
      {BLOCKS.map(([x, y], i) => <Box key={i} x={x} y={y} z={2} w={14} d={14} h={6} tone="edge" />)}
      {BLOCKS.map(([x, y], i) => (
        <g key={`v${i}`}>
          <Line p={[[x + 7, y + 7, 8], [x + 7, y + 7, 48]]} tone="accent" dash="2 3" />
          <motion.g animate={{ y: [0, 40], opacity: [0, 1, 1, 0] }} transition={loop(1.6, i * 0.25, 'linear')}><circle r={1.8} fill="var(--accent, var(--orange))" cx={sp([x + 7, y + 7, 48])[0]} cy={sp([x + 7, y + 7, 48])[1]} /></motion.g>
        </g>
      ))}
      <g transform="translate(0,-46)">
        <Box x={0} y={0} w={70} d={40} h={2} tone="accent" top={tint(10)} />
        {BLOCKS.map(([x, y], i) => <Box key={i} x={x} y={y} z={2} w={14} d={14} h={6} tone="accent" top={tint(30)} />)}
      </g>
    </F>
  )
}

export const PROBLEM_FIGS: Record<string, [React.ComponentType<FigProps>, React.ComponentType<FigProps>]> = {
  '01': [P01, S01], '02': [P02, S02], '03': [P03, S03], '04': [P04, S04], '05': [P05, S05], '06': [P06, S06], '07': [P07, S07], '08': [P08, S08],
}

/* ============================== PROCESS ============================== */
function Person({ cx, z, y = 3.6 }: { cx: number; z: number; y?: number }) {
  const shoulders = ring(cx, y, z - 16, 11, 'y', 36).slice(0, 19)
  return <g><Line p={shoulders} tone="edge" /><Ring c={[cx, y, z]} r={5.5} plane="y" tone="edge" /></g>
}
/** 01 Discover: the kickoff call. Two video tiles, the speaker ring hops, notes fill in. */
export function Discover(p: FigProps) {
  return (
    <F label="A video call on a laptop, with notes being written beside it" {...p}>
      <Box x={0} y={0} w={84} d={52} h={4} tone="mid" />
      <WallX x={4} y={4} z={4} w={76} h={54} tone="edge" />
      {[[8, 'You'], [44, 'Prem']].map(([x], k) => (
        <g key={k}>
          <Line p={[[+x, 3.8, 20], [+x + 32, 3.8, 20], [+x + 32, 3.8, 52], [+x, 3.8, 52]]} close tone="mid" />
          <Person cx={+x + 16} z={42} />
          <motion.g animate={{ opacity: k ? [0, 0, 1, 1, 0] : [1, 1, 0, 0, 1] }} transition={{ ...loop(4), times: [0, 0.45, 0.5, 0.95, 1] }}>
            <Line p={[[+x - 1.5, 3.7, 18.5], [+x + 33.5, 3.7, 18.5], [+x + 33.5, 3.7, 53.5], [+x - 1.5, 3.7, 53.5]]} close tone="accent" />
          </motion.g>
        </g>
      ))}
      {[30, 37, 44, 51].map((x) => <Ring key={x} c={[x, 3.8, 11]} r={2.2} plane="y" tone="mid" />)}
      <Ring c={[58, 3.8, 11]} r={2.6} plane="y" tone="none" fill="var(--red)" />
      <motion.g animate={{ y: [0, -4, 0] }} transition={loop(3)}>
        <Box x={94} y={14} z={18} w={30} d={36} h={1.5} tone="edge" top={tint(8)} />
        {[0, 1, 2, 3].map((k) => <motion.g key={k} animate={{ opacity: [0, 1, 1, 0] }} transition={{ ...loop(4, k * 0.35), times: [0, 0.15, 0.85, 1] }}><Line p={[[99, 20 + k * 7, 19.6], [99 + (k % 2 ? 14 : 20), 20 + k * 7, 19.6]]} tone={k === 0 ? 'accent' : 'edge'} /></motion.g>)}
      </motion.g>
    </F>
  )
}

const RIVALS: V3[] = [[16, 58, 0], [28, 66, 0], [20, 72, 0], [32, 56, 0], [10, 66, 0]]
/** 02 Define: a positioning map. Rivals huddle in one corner; you move to open space. */
export function Define(p: FigProps) {
  const { hover } = useIsoHover()
  const to = { x: ax(44).x + ay(-46).x, y: ax(44).y + ay(-46).y }
  return (
    <F label="A positioning map where your block moves away from the crowd to open space" {...p}>
      <Plane x={0} y={0} w={90} d={90} tone="mid" />
      <Line p={[[45, 2, 0], [45, 88, 0]]} tone="lo" /><Line p={[[2, 45, 0], [88, 45, 0]]} tone="lo" />
      <Plane x={52} y={6} w={32} d={32} tone="accent" dash fill={tint(6)} />
      {RIVALS.map(([x, y], i) => <Box key={i} x={x} y={y} w={7} d={7} h={7} tone="mid" />)}
      <Line p={[[26, 62, 0.2], [70, 16, 0.2]]} tone="accent" dash="2 3" />
      <motion.g animate={hover ? { x: to.x, y: to.y } : { x: [0, 0, to.x, to.x, 0], y: [0, 0, to.y, to.y, 0] }} transition={hover ? { type: 'spring', duration: 0.9, bounce: 0.25 } : { ...loop(5), times: [0, 0.2, 0.45, 0.85, 1] }}>
        <Box x={22} y={58} w={10} d={10} h={16} tone="accent" top={tint(35)} side={tint(8)} />
      </motion.g>
    </F>
  )
}

function Cursor({ name, color, at, keys, dur }: { name: string; color: string; at: V3; keys: V3[]; dur: number }) {
  const [x0, y0] = sp(at), t = track([at, ...keys, at])
  return (
    <motion.g animate={{ x: t.x, y: t.y }} transition={loop(dur)}>
      <g transform={`translate(${x0} ${y0})`}>
        <path d="M0 0L0 11L3 8.2L5.4 13L7.4 12L5 7.4L9 7.2Z" fill={color} stroke="var(--hairline-plate)" strokeWidth={0.8} />
        <rect x={9} y={10} width={name.length * 4.6 + 8} height={10} rx={3} fill={color} />
        <text x={13} y={17.2} fontSize={6.6} fontWeight={600} fill="#fff" fontFamily="Inter Display, Inter, sans-serif">{name}</text>
      </g>
    </motion.g>
  )
}
/** 03 Design: a Figma canvas. Frames, layers, two live cursors; a block drops into place. */
export function DesignCanvas(p: FigProps) {
  return (
    <F label="A Figma canvas with frames, a layers panel and two live cursors placing a block" ratio={16 / 9} {...p}>
      <Box x={0} y={0} w={150} d={96} h={3} tone="mid" />
      <Plane x={3} y={3} z={3.2} w={22} d={90} tone="lo" />
      {[0, 1, 2, 3, 4, 5].map((k) => <Line key={k} p={[[7, 10 + k * 9, 3.4], [k % 2 ? 16 : 21, 10 + k * 9, 3.4]]} tone={k === 2 ? 'accent' : 'mid'} />)}
      <Plane x={128} y={3} z={3.2} w={19} d={90} tone="lo" />
      {[0, 1, 2].map((k) => <Line key={k} p={[[132, 12 + k * 12, 3.4], [143, 12 + k * 12, 3.4]]} tone="mid" />)}
      <Box x={32} y={10} z={3} w={40} d={36} h={2} tone="edge" />
      <Box x={36} y={14} z={5} w={32} d={12} h={1.5} tone="mid" />
      <Box x={78} y={10} z={3} w={44} d={36} h={2} tone="edge" />
      <Plane x={84} y={16} z={5.1} w={30} d={14} tone="accent" dash />
      <Box x={32} y={54} z={3} w={90} d={34} h={2} tone="edge" />
      {[0, 1, 2].map((k) => <Box key={k} x={38 + k * 28} y={60} z={5} w={22} d={22} h={2} tone="mid" />)}
      <motion.g animate={{ y: [-26, -26, 0, 0, -26], opacity: [0, 1, 1, 1, 0] }} transition={{ ...loop(4.5), times: [0, 0.2, 0.45, 0.85, 1] }}>
        <Box x={84} y={16} z={5} w={30} d={14} h={4} tone="accent" top={tint(35)} side={tint(10)} />
      </motion.g>
      <Cursor name="Prem" color="var(--orange)" at={[112, 30, 14]} keys={[[100, 22, 34], [100, 22, 12], [60, 64, 10]]} dur={4.5} />
      <Cursor name="You" color="var(--blue)" at={[40, 70, 8]} keys={[[56, 26, 12], [96, 70, 8]]} dur={6} />
    </F>
  )
}

/** 04 Ship: the 7-day build. Sections land day by day; on day 7 it goes live. */
export function Ship(p: FigProps) {
  const T = 8
  const day = (i: number) => ({ ...loop(T), times: [0, i / 9, i / 9 + 0.05, 0.92, 1] })
  return (
    <F label="A browser page builds itself section by section over seven days, then goes live" {...p}>
      <Box x={0} y={10} w={100} d={26} h={3} tone="mid" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <g key={i}>
          <Box x={6 + i * 13} y={18} z={3} w={9} d={9} h={2} tone="mid" />
          <motion.g animate={{ opacity: [0, 0, 1, 1, 0] }} transition={day(i + 1)}><Box x={6 + i * 13} y={18} z={3} w={9} d={9} h={2} tone="accent" top={tint(45)} /></motion.g>
        </g>
      ))}
      <WallX x={4} y={0} z={3} w={92} h={70} tone="edge" />
      <Line p={[[4, -0.1, 63], [96, -0.1, 63]]} tone="mid" />
      {[9, 14, 19].map((x) => <Ring key={x} c={[x, -0.1, 67]} r={1.4} plane="y" tone="mid" />)}
      <Line p={[[28, -0.1, 65.5], [80, -0.1, 65.5], [80, -0.1, 68.5], [28, -0.1, 68.5]]} close tone="lo" />
      {([
        [[10, 56, 86, 4], 1], [[10, 34, 50, 18], 2], [[64, 34, 22, 18], 3], [[10, 10, 24, 18], 4], [[38, 10, 24, 18], 5], [[66, 10, 20, 18], 6],
      ] as [[number, number, number, number], number][]).map(([[x, z, w, h], i]) => (
        <motion.g key={i} animate={{ opacity: [0, 0, 1, 1, 0], y: [6, 6, 0, 0, 6] }} transition={day(i)}>
          <Line p={[[x, -0.2, z], [x + w, -0.2, z], [x + w, -0.2, z + h], [x, -0.2, z + h]]} close tone={i === 2 ? 'accent' : 'mid'} fill={i === 2 ? tint(14) : 'var(--hairline-plate)'} />
        </motion.g>
      ))}
      <motion.g animate={{ opacity: [0, 0, 1, 1, 0], scale: [0.6, 0.6, 1, 1, 0.6] }} transition={day(7)} style={{ transformOrigin: `${sp([88, 0, 80])[0]}px ${sp([88, 0, 80])[1]}px`, transformBox: 'view-box' }}>
        <g transform={`translate(${sp([88, 0, 80])[0] - 14} ${sp([88, 0, 80])[1] - 6})`}>
          <rect width={30} height={12} rx={6} fill="var(--accent, var(--orange))" />
          <circle cx={7} cy={6} r={2} fill="#fff" />
          <text x={12} y={8.6} fontSize={7} fontWeight={700} fill="#fff" fontFamily="Inter Display, Inter, sans-serif">Live</text>
        </g>
      </motion.g>
    </F>
  )
}

const GROW = [8, 14, 22, 32, 46]
/** 05 Grow: the numbers climb and the rocket takes off from the last bar. */
export function Grow(p: FigProps) {
  const [rx, ry] = sp([80, 15, 56])
  return (
    <F label="Bars climb and a rocket launches from the tallest one" {...p}>
      <Plane x={-6} y={0} w={104} d={36} tone="lo" />
      {GROW.map((h, i) => <Box key={i} x={i * 18} y={10} w={11} d={11} h={h} tone={i === 4 ? 'accent' : 'mid'} top={i === 4 ? tint(30) : undefined} />)}
      <path d={`M${rx} ${ry}Q${rx + 22} ${ry - 18} ${rx + 54} ${ry - 64}`} fill="none" stroke="var(--hairline-mid)" strokeDasharray="2 3" strokeWidth="var(--hairline-stroke)" style={{ vectorEffect: 'non-scaling-stroke' }} />
      <motion.g animate={{ x: [0, 14, 54], y: [0, -14, -64], opacity: [0, 1, 0] }} transition={{ ...loop(3, 0.2, 'easeInOut'), times: [0, 0.3, 1] }}>
        <g transform={`translate(${rx} ${ry - 6}) rotate(38)`}>
          <motion.path d="M-3.6 8L0 18L3.6 8Z" fill="var(--accent, var(--orange))" animate={{ scaleY: [1, 1.5, 0.9, 1.3] }} transition={loop(0.3, 0, 'linear')} style={{ transformOrigin: '0px 8px' }} />
          <path d="M0 -16C6 -10 6.4 0 4.6 8H-4.6C-6.4 0 -6 -10 0 -16Z" fill="var(--hairline-plate)" stroke="var(--hairline-hi)" strokeWidth="var(--hairline-stroke)" style={{ vectorEffect: 'non-scaling-stroke' }} />
          <circle cy={-5} r={2.4} fill="var(--hairline-plate)" stroke="var(--accent, var(--orange))" strokeWidth="var(--hairline-stroke)" style={{ vectorEffect: 'non-scaling-stroke' }} />
          <path d="M-4.6 2L-9 9L-4.4 7.4M4.6 2L9 9L4.4 7.4" fill="none" stroke="var(--hairline-hi)" strokeWidth="var(--hairline-stroke)" style={{ vectorEffect: 'non-scaling-stroke' }} />
        </g>
      </motion.g>
    </F>
  )
}

/* ============================== PRICING ============================== */
const SKETCH: V3[] = [[10, 34, 2.6], [26, 6, 2.6], [42, 34, 2.6], [36, 23, 2.6], [16, 23, 2.6]]
/** Aakar (form): pencil sketching a mark on a sheet of paper. */
export function Aakar(p: FigProps) {
  const lens = SKETCH.slice(1).map((q, i) => Math.hypot(q[0] - SKETCH[i][0], q[1] - SKETCH[i][1]))
  const total = lens.reduce((a, b) => a + b, 0)
  const times = [0, ...lens.map((_, i) => lens.slice(0, i + 1).reduce((a, b) => a + b, 0) / total * 0.7), 1]
  const t = track([...SKETCH, SKETCH[SKETCH.length - 1]])
  const [x0, y0] = sp(SKETCH[0])
  return (
    <F label="A pencil sketching a mark on sheets of paper" ratio={16 / 9} {...p}>
      <Box x={6} y={-6} w={56} d={44} h={1} tone="lo" />
      <Box x={0} y={0} w={56} d={44} h={1.5} tone="mid" />
      <Ring c={[26, 22, 1.6]} r={16} tone="lo" dash />
      <motion.path d={`M${SKETCH.map((q) => sp(q).join(' ')).join('L')}`} fill="none" stroke="var(--accent)" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: [0, 1, 1] }} transition={{ ...loop(4, 0, 'linear'), times: [0, 0.7, 1] }} />
      <motion.g animate={{ x: t.x, y: t.y }} transition={{ ...loop(4, 0, 'linear'), times }}>
        <g transform={`translate(${x0} ${y0}) rotate(-35)`}>
          <path d="M0 0L-2.6 -7H2.6Z" fill="var(--hairline-plate)" stroke="var(--hairline-hi)" strokeWidth="var(--hairline-stroke)" style={{ vectorEffect: 'non-scaling-stroke' }} />
          <path d="M0 0L-0.9 -2.4H0.9Z" fill="var(--accent)" />
          <rect x={-2.6} y={-34} width={5.2} height={27} fill="var(--hairline-plate)" stroke="var(--hairline-hi)" strokeWidth="var(--hairline-stroke)" style={{ vectorEffect: 'non-scaling-stroke' }} />
          <rect x={-2.6} y={-38} width={5.2} height={4} rx={1} fill="var(--accent)" />
        </g>
      </motion.g>
    </F>
  )
}

/** Arambh (beginning): the ribbon is cut and the site opens. */
export function Arambh(p: FigProps) {
  const [ax0, ay0] = sp([10, 46, 18]), [bx0, by0] = sp([72, 46, 18]), [mx, my] = sp([41, 46, 18])
  const T = { ...loop(4.4), times: [0, 0.35, 0.45, 0.85, 1] }
  return (
    <F label="A new site stands behind a ribbon; scissors cut it and the site lights up" ratio={16 / 9} {...p}>
      <Box x={0} y={0} w={82} d={54} h={3} tone="mid" />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <Box x={22} y={6} z={3 + i * 9} w={40} d={26} h={7} tone="edge" />
          <motion.g animate={{ opacity: [0, 0, 1, 1, 0] }} transition={{ ...T, delay: i * 0.08 }}><Box x={22} y={6} z={3 + i * 9} w={40} d={26} h={7} tone="accent" top={i === 2 ? tint(30) : undefined} side={tint(8)} /></motion.g>
        </g>
      ))}
      <Line p={[[28, 12, 30.2], [48, 12, 30.2]]} tone="mid" /><Line p={[[28, 18, 30.2], [40, 18, 30.2]]} tone="mid" />
      <Cylinder x={10} y={46} z={3} r={2.2} h={17} tone="edge" />
      <Cylinder x={72} y={46} z={3} r={2.2} h={17} tone="edge" />
      <motion.path d={`M${ax0} ${ay0}L${mx} ${my}`} stroke="var(--accent)" strokeWidth={2.4} strokeLinecap="round" animate={{ rotate: [0, 0, 32, 32, 0] }} transition={T} style={{ transformOrigin: `${ax0}px ${ay0}px`, transformBox: 'view-box' }} />
      <motion.path d={`M${bx0} ${by0}L${mx} ${my}`} stroke="var(--accent)" strokeWidth={2.4} strokeLinecap="round" animate={{ rotate: [0, 0, -32, -32, 0] }} transition={T} style={{ transformOrigin: `${bx0}px ${by0}px`, transformBox: 'view-box' }} />
      <motion.g animate={{ x: [-26, 0, 0, -26, -26], y: [10, 0, 0, 10, 10], opacity: [0, 1, 0, 0, 0] }} transition={T}>
        <g transform={`translate(${mx} ${my})`}>
          <path d="M0 0L-8 -10M0 0L-10 -4" stroke="var(--hairline-hi)" strokeWidth={1} strokeLinecap="round" />
          <circle cx={-10} cy={-12} r={2.6} fill="none" stroke="var(--hairline-hi)" strokeWidth={0.9} /><circle cx={-12.6} cy={-4} r={2.6} fill="none" stroke="var(--hairline-hi)" strokeWidth={0.9} />
        </g>
      </motion.g>
      {[[-8, -40], [6, -48], [20, -42]].map(([dx, dy], k) => (
        <motion.path key={k} d={`M${mx + dx} ${my + dy}l0 -5M${mx + dx - 2.5} ${my + dy - 2.5}l5 0`} stroke="var(--accent)" strokeWidth={1} strokeLinecap="round" animate={{ opacity: [0, 0, 1, 0, 0], scale: [0.4, 0.4, 1, 1.2, 0.4] }} transition={{ ...T, delay: k * 0.1 }} />
      ))}
    </F>
  )
}

/** Shilpa (craft): a product dashboard and its phone app; a component snaps into place. */
export function Shilpa(p: FigProps) {
  return (
    <F label="A dashboard and a phone app; a component drops into its slot" ratio={16 / 9} {...p}>
      <Box x={0} y={0} w={84} d={60} h={3} tone="edge" />
      <Plane x={2} y={2} z={3.1} w={14} d={56} tone="lo" />
      {[0, 1, 2, 3].map((k) => <Line key={k} p={[[5, 8 + k * 8, 3.2], [12, 8 + k * 8, 3.2]]} tone={k === 1 ? 'accent' : 'mid'} />)}
      <Plane x={60} y={6} z={3.1} w={20} d={14} tone="accent" dash />
      <Plane x={22} y={6} z={3.1} w={32} d={14} tone="mid" />
      {[0, 1, 2, 3, 4].map((k) => <motion.g key={k} animate={{ y: [0, -(k + 1) * 2.4, 0] }} transition={loop(2.4, k * 0.12)}><Box x={24 + k * 7} y={36} z={3} w={5} d={5} h={4 + k * 3} tone={k === 4 ? 'accent' : 'mid'} top={k === 4 ? tint(30) : undefined} /></motion.g>)}
      <Box x={60} y={30} z={3} w={20} d={24} h={1.5} tone="mid" />
      <motion.g animate={{ y: [-22, -22, 0, 0, -22], opacity: [0, 1, 1, 1, 0] }} transition={{ ...loop(3.6), times: [0, 0.2, 0.45, 0.85, 1] }}>
        <Box x={60} y={6} z={3} w={20} d={14} h={3} tone="accent" top={tint(35)} side={tint(10)} />
      </motion.g>
      <Box x={96} y={8} w={20} d={40} h={3} tone="edge" />
      <Plane x={98} y={11} z={3.1} w={16} d={32} tone="mid" />
      {[0, 1, 2].map((k) => <Box key={k} x={100} y={14 + k * 9} z={3} w={12} d={6} h={1} tone={k === 0 ? 'accent' : 'mid'} />)}
    </F>
  )
}

/** Sarathi (design partner): an always-on design engine. Requests drop
 *  into the inbox, a turntable keeps brand, site, product and deck work
 *  turning around a 48-hour hub, and finished pieces ride the belt out.
 *  Hover and the whole engine runs faster. */
export function Sarathi(p: FigProps) {
  const { hover } = useIsoHover()
  const [a, setA] = React.useState(0)
  const speed = React.useRef(1)
  useAnimationFrame((_, dt) => { speed.current += ((hover ? 2.4 : 1) - speed.current) * 0.06; setA((v) => v + dt * 0.0006 * speed.current) })
  const CX = 30, CY = 20, R = 14
  /* the four kinds of work riding the turntable, drawn back to front */
  const work = [0, 1, 2, 3].map((k) => { const t = a + (k * Math.PI) / 2; return { k, x: CX + Math.cos(t) * R, y: CY + Math.sin(t) * R } }).sort((p, q) => p.x + p.y - (q.x + q.y))
  const piece = (k: number, x: number, y: number) => {
    const z = 4
    if (k === 0) return <g key={k}><Box x={x - 2} y={y - 1} z={z} w={4} d={2} h={9} tone="edge" /><Line p={[[x - 1, y - 1, z + 7], [x + 1, y - 1, z + 7]]} tone="mid" /><Line p={[[x - 1.2, y - 1, z + 2], [x + 1.2, y - 1, z + 2], [x + 1.2, y - 1, z + 4], [x - 1.2, y - 1, z + 4]]} close tone="accent" fill={tint(25)} /></g>
    if (k === 1) return <g key={k}><Box x={x - 5} y={y - 1} z={z} w={10} d={2} h={7} tone="edge" /><Line p={[[x - 5, y - 1, z + 5.6], [x + 5, y - 1, z + 5.6]]} tone="mid" /><Line p={[[x - 3, y - 1, z + 3.6], [x + 2, y - 1, z + 3.6]]} tone="mid" /><Line p={[[x - 3, y - 1, z + 1.2], [x, y - 1, z + 1.2], [x, y - 1, z + 2.4], [x - 3, y - 1, z + 2.4]]} close tone="accent" fill={tint(30)} /></g>
    if (k === 2) return <g key={k}><Box x={x - 3} y={y - 3} z={z} w={6} d={6} h={6} tone="accent" top={tint(35)} side={tint(10)} /></g>
    return <g key={k}><Box x={x - 4.5} y={y - 0.8} z={z} w={9} d={1.6} h={5.5} tone="edge" />{[0, 1, 2].map((i) => <Line key={i} p={[[x - 3.5, y - 0.8, z + 1 + i * 1.3], [x - 3.5 + 1.5 + i * 1.5, y - 0.8, z + 1 + i * 1.3]]} tone="mid" />)}</g>
  }
  const belt = (k: number) => ((a * 9 + k * 14) % 42)
  const tick = (Math.floor(a * 2) % 4)
  return (
    <F label="An always-on design engine: requests drop into an inbox, a turntable keeps brand, site, product and deck work turning around a 48-hour hub, and finished work rides out on a belt" ratio={16 / 9} {...p}>
      <Plane x={-20} y={-4} w={104} d={46} tone="lo" />
      {/* inbox tray, with requests dropping in */}
      <Box x={-16} y={4} w={14} d={12} h={3} tone="edge" />
      <Plane x={-15} y={5} z={3.1} w={12} d={10} tone="mid" />
      {[0, 1].map((k) => (
        <motion.g key={k} animate={{ y: [-12, -12, 0, 0], opacity: [0, 1, 1, 0] }} transition={{ ...loop(3, k * 1.5), times: [0, 0.15, 0.55, 1] }}>
          <Line p={[[-13, 7, 4], [-5, 7, 4], [-5, 13, 4], [-13, 13, 4]]} close tone={k ? 'mid' : 'accent'} fill={k ? undefined : tint(22)} />
          <Line p={[[-12, 9, 4], [-7, 9, 4]]} tone="lo" />
        </motion.g>
      ))}
      <Line p={[[-2, 10, 2], [CX - R - 4, CY - 4, 2]]} tone="lo" dash="2 3" />
      {/* turntable: base, rotating rim marks */}
      <Cylinder x={CX} y={CY} r={R + 5} h={2} tone="edge" />
      <Cylinder x={CX} y={CY} z={2} r={R + 4} h={1.5} tone="mid" />
      {Array.from({ length: 12 }, (_, i) => { const t = a + (i * Math.PI) / 6; return <Line key={i} p={[[CX + Math.cos(t) * (R + 2.5), CY + Math.sin(t) * (R + 2.5), 3.6], [CX + Math.cos(t) * (R + 3.8), CY + Math.sin(t) * (R + 3.8), 3.6]]} tone="lo" /> })}
      <Line p={ring(CX, CY, 3.6, R, 'z')} close tone="lo" dash="1.5 2.5" />
      {/* pieces behind the hub, the hub, then pieces in front */}
      {work.filter((w) => w.x + w.y < CX + CY).map((w) => piece(w.k, w.x, w.y))}
      <Cylinder x={CX} y={CY} z={3.5} r={3.6} h={14} tone="edge" />
      <Cylinder x={CX} y={CY} z={17.5} r={6.5} h={2} tone="edge" top={tint(18)} />
      {[0, 1, 2, 3].map((i) => <Line key={i} p={ring(CX, CY, 19.6, 5.2, 'z', 36).slice(i * 9, i * 9 + 8)} tone={i === tick ? 'accent' : 'lo'} />)}
      {/* the hub is a clock: one turn every 48 hours, sped way up */}
      <Line p={[[CX, CY, 19.6], [CX + Math.cos(a * 3) * 4.4, CY + Math.sin(a * 3) * 4.4, 19.6]]} tone="edge" />
      <Line p={[[CX, CY, 19.6], [CX + Math.cos(a * 0.25) * 3, CY + Math.sin(a * 0.25) * 3, 19.6]]} tone="accent" />
      <motion.g animate={{ opacity: [0.4, 1, 0.4] }} transition={loop(1.6)}><Ring c={[CX, CY, 19.6]} r={0.9} tone="accent" fill={tint(60)} /></motion.g>
      {/* orbit of the 48h cadence */}
      <Line p={ring(CX, CY, 24, R + 2, 'z', 48)} close tone="lo" dash="2 4" fill="none" />
      {(() => { const t = a * 1.5; const [x, y] = sp([CX + Math.cos(t) * (R + 2), CY + Math.sin(t) * (R + 2), 24]); return <circle cx={x} cy={y} r={1.6} fill="var(--accent, var(--orange))" /> })()}
      {work.filter((w) => w.x + w.y >= CX + CY).map((w) => piece(w.k, w.x, w.y))}
      {/* out belt: finished work rides off to the right */}
      <Box x={52} y={30} w={34} d={8} h={2} tone="edge" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => <Line key={i} p={[[54 + ((i * 5 + a * 9) % 32), 30, 2], [54 + ((i * 5 + a * 9) % 32), 38, 2]]} tone="lo" />)}
      {[0, 1, 2].map((k) => { const x = 52 + belt(k); return x < 84 ? <Box key={k} x={x} y={32} z={2} w={4} d={4} h={3} tone={k === 0 ? 'accent' : 'mid'} top={k === 0 ? tint(30) : undefined} /> : null })}
      <Line p={[[CX + R + 4, CY + 6, 2], [52, 34, 2]]} tone="lo" dash="2 3" />
      {/* the shipped stack */}
      {[0, 1, 2].map((k) => <Box key={k} x={88} y={30} z={k * 2} w={8} d={8} h={2} tone={k === 2 ? 'accent' : 'edge'} top={k === 2 ? tint(25) : undefined} />)}
    </F>
  )
}

/* ============================== SERVICES (wide) ============================== */
const pulse = (from: V3, to: V3, dur: number, delay = 0) => {
  const [x0, y0] = sp(from), [x1, y1] = sp(to)
  return <motion.circle r={1.4} fill="var(--accent, var(--orange))" cx={x0} cy={y0} animate={{ x: [0, x1 - x0], y: [0, y1 - y0], opacity: [0, 1, 1, 0] }} transition={{ ...loop(dur, delay, 'linear'), times: [0, 0.1, 0.9, 1] }} />
}
const BARS_UI = [10, 18, 14, 26, 20, 32]

/** Product UI/UX: a desktop dashboard, a phone and floating components,
 *  with a cursor working across them. Drawn wide to fill a big tile. */
export function ProductUI(p: FigProps) {
  const { hover } = useIsoHover()
  return (
    <F label="A desktop dashboard, a phone app and floating UI components being designed" ratio={1.55} pad={0.03} {...p}>
      <Box x={0} y={0} w={170} d={60} h={3} tone="mid" />
      {/* monitor */}
      <Box x={30} y={20} z={3} w={10} d={8} h={14} tone="mid" />
      <Box x={22} y={26} z={3} w={26} d={10} h={1.5} tone="mid" />
      <Box x={2} y={30} z={15} w={70} d={2} h={44} tone="edge" />
      <g>
        <Line p={[[4, 32, 55], [70, 32, 55]]} tone="lo" />
        <Line p={[[16, 32, 17], [16, 32, 55]]} tone="lo" />
        {[51, 47, 43, 39].map((z) => <Line key={z} p={[[6, 32, z], [13, 32, z]]} tone="mid" />)}
        {BARS_UI.map((h, i) => (
          <motion.g key={i} animate={{ y: hover ? [0, -2, 0] : 0 }} transition={{ duration: 0.6, delay: i * 0.05 }}>
            <Line p={[[22 + i * 8, 32, 19], [27 + i * 8, 32, 19], [27 + i * 8, 32, 19 + h * 0.75], [22 + i * 8, 32, 19 + h * 0.75]]} close tone={i === 5 ? 'accent' : 'mid'} fill={i === 5 ? tint(30) : undefined} />
          </motion.g>
        ))}
        <motion.path d={path3S([[20, 32, 46], [32, 32, 49], [44, 32, 45], [56, 32, 51], [68, 32, 50]])} fill="none" stroke="var(--hairline-edge)" strokeWidth={0.9} vectorEffect="non-scaling-stroke" initial={{ pathLength: 0 }} animate={{ pathLength: [0, 1, 1] }} transition={{ ...loop(4), times: [0, 0.5, 1] }} />
      </g>
      {/* phone */}
      <Box x={86} y={36} z={3} w={18} d={3} h={36} tone="edge" />
      {[64, 58, 54, 50].map((z, i) => <Line key={z} p={[[89, 39, z], [i === 0 ? 101 : 98 - i * 2, 39, z]]} tone={i === 0 ? 'edge' : 'mid'} />)}
      <Line p={[[89, 39, 12], [101, 39, 12], [101, 39, 20], [89, 39, 20]]} close tone="accent" fill={tint(22)} />
      {/* floating components */}
      <motion.g animate={{ y: [0, -4, 0] }} transition={loop(3.2)}>
        <Box x={118} y={4} z={30} w={40} d={26} h={1.5} tone="edge" />
        <Line p={[[123, 10, 31.5], [148, 10, 31.5]]} tone="mid" /><Line p={[[123, 15, 31.5], [140, 15, 31.5]]} tone="lo" />
        <Box x={140} y={21} z={31.5} w={14} d={6} h={1.5} tone="accent" top={tint(30)} />
      </motion.g>
      <motion.g animate={{ y: [0, -3, 0] }} transition={loop(2.6, 0.5)}>
        <Box x={122} y={40} z={14} w={26} d={9} h={2} tone="edge" />
        <Cylinder x={142} y={44.5} z={16} r={2.6} h={1} tone="edge" />
      </motion.g>
      <motion.g animate={{ y: [0, -2.5, 0] }} transition={loop(2.9, 1)}>
        <Box x={150} y={44} z={8} w={9} d={9} h={2} tone="mid" />
      </motion.g>
      {/* cursor */}
      <motion.g animate={track([[60, 32, 40], [100, 39, 30], [150, 24, 36], [140, 44, 20], [60, 32, 40]])} transition={{ ...loop(7), times: [0, 0.25, 0.5, 0.75, 1] }}>
        <path transform={`translate(${sp([60, 32, 40]).join(',')})`} d="M0 0l0 9 2.6-2.4 1.8 4 1.6-.7-1.8-3.9 3.6-.2z" fill="var(--hairline-hi)" stroke="var(--hairline-plate)" strokeWidth={0.6} />
      </motion.g>
    </F>
  )
}

/** AI-ready design system: tokens and components feed an AI chip, which
 *  turns them into new on-brand screens. Wide, to fill a big tile. */
export function DesignSystem(p: FigProps) {
  const { hover } = useIsoHover()
  return (
    <F label="Design tokens and components flow into an AI chip that produces new on-brand screens" ratio={1.55} pad={0.03} {...p}>
      <Box x={0} y={0} w={176} d={60} h={3} tone="mid" />
      {/* tokens */}
      {[0, 1, 2, 3, 4].map((i) => <Box key={i} x={6} y={5 + i * 10} z={3} w={14} d={7} h={3 + i * 1.6} tone={i === 2 ? 'accent' : 'edge'} top={i === 2 ? tint(35) : undefined} />)}
      {/* components */}
      <Box x={32} y={6} z={3} w={30} d={20} h={1.5} tone="edge" />
      <Line p={[[36, 11, 4.5], [56, 11, 4.5]]} tone="mid" /><Line p={[[36, 15, 4.5], [50, 15, 4.5]]} tone="lo" />
      <Box x={32} y={32} z={3} w={22} d={8} h={2.5} tone="edge" />
      <Line p={[[58, 32, 3], [80, 32, 3], [80, 40, 3], [58, 40, 3]]} close tone="mid" />
      <Cylinder x={70} y={14} z={3} r={4} h={2} tone="edge" />
      {[0, 1].map((i) => <Box key={i} x={36 + i * 10} y={46} z={3} w={6} d={6} h={1.5} tone="mid" />)}
      {/* links into the chip */}
      {([[20, 25, 6], [62, 16, 5], [54, 36, 5]] as V3[]).map((f, i) => <g key={i}><Line p={[f, [100, 28, 5]]} tone="lo" dash="2 3" />{pulse(f, [100, 28, 5], 2.2, i * 0.6)}</g>)}
      {/* AI chip */}
      <Box x={94} y={20} z={3} w={18} d={18} h={7} tone="edge" />
      {[0, 1, 2].map((k) => <g key={k}><Line p={[[97 + k * 6, 20, 5], [97 + k * 6, 16, 5]]} tone="mid" /><Line p={[[97 + k * 6, 38, 5], [97 + k * 6, 42, 5]]} tone="mid" /></g>)}
      <motion.g animate={{ opacity: hover ? 1 : [0.5, 1, 0.5] }} transition={loop(1.8)}><Ring c={[103, 29, 10]} r={4.5} tone="accent" fill={tint(25)} /></motion.g>
      {/* generated screens */}
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <Line p={[[112, 29, 6], [126 + i * 14, 14 + i * 12, 6]]} tone="lo" dash="2 3" />
          <motion.g animate={{ opacity: [0, 1, 1, 0], y: [6, 0, 0, 0] }} transition={{ ...loop(4.5, i * 0.7), times: [0, 0.15, 0.85, 1] }}>
            <Box x={124 + i * 14} y={12 + i * 12} z={3} w={30} d={2} h={24} tone="edge" />
            <Line p={[[127 + i * 14, 14 + i * 12, 23], [148 + i * 14, 14 + i * 12, 23]]} tone="mid" />
            <Line p={[[127 + i * 14, 14 + i * 12, 18], [140 + i * 14, 14 + i * 12, 18]]} tone="lo" />
            <Line p={[[127 + i * 14, 14 + i * 12, 8], [136 + i * 14, 14 + i * 12, 8], [136 + i * 14, 14 + i * 12, 12], [127 + i * 14, 14 + i * 12, 12]]} close tone={i === 1 ? 'accent' : 'mid'} fill={i === 1 ? tint(25) : undefined} />
          </motion.g>
        </g>
      ))}
    </F>
  )
}
const path3S = (p: V3[]) => 'M' + p.map((q) => sp(q).map((n) => n.toFixed(2)).join(' ')).join('L')

/* ============================== FACTORY (under the footer) ============================== */
/** The whole studio as one assembly line. Raw projects ride the belt
 *  through research (a scanner), strategy (the board), design (a robot
 *  arm at the Figma screen), build (the press) and come off live, stacked
 *  and shipped. Drawn wide, it fills the space behind the footer. */
const BELT: V3[] = [[2, 5, 3], [118, 5, 3], [118, -112, 3]]
export function Factory(p: FigProps) {
  const t = track(BELT)
  const bob = { y: [0, -1.2, 0] }
  return (
    <F label="An assembly line: projects pass research, strategy, design and build, and come out live" ratio={3.4} pad={0.04} {...p}>
      {/* floor */}
      <Plane x={-14} y={-14} w={150} d={40} tone="lo" />
      <Plane x={104} y={-130} w={32} d={130} tone="lo" />
      {/* belts */}
      <Box x={-2} y={0} w={126} d={10} h={3} tone="mid" />
      <Box x={113} y={-118} w={10} d={118} h={3} tone="mid" />
      {Array.from({ length: 14 }, (_, k) => <Line key={`a${k}`} p={[[k * 9, 0, 3], [k * 9, 10, 3]]} tone="lo" />)}
      {Array.from({ length: 13 }, (_, k) => <Line key={`b${k}`} p={[[113, -k * 9, 3], [123, -k * 9, 3]]} tone="lo" />)}

      {/* 1 research: a scanning arch */}
      <Box x={16} y={-2} w={3} d={3} h={22} tone="edge" /><Box x={16} y={11} w={3} d={3} h={22} tone="edge" />
      <Box x={16} y={-2} z={22} w={3} d={16} h={3} tone="edge" />
      <motion.g animate={{ opacity: [0.2, 1, 0.2] }} transition={loop(1.6)}><Line p={[[17.5, 1, 21], [17.5, 11, 21]]} tone="accent" /></motion.g>
      {/* 2 strategy: board with notes */}
      <Box x={40} y={-16} w={26} d={2} h={2} tone="mid" />
      <WallX x={40} y={-14} z={2} w={26} h={20} tone="edge" />
      {[0, 1, 2, 3, 4, 5].map((k) => <motion.g key={k} animate={{ y: [0, k % 2 ? -1 : 0, 0] }} transition={loop(2 + k * 0.3)}><WallX x={42 + (k % 3) * 8} y={-13.8} z={5 + Math.floor(k / 3) * 8} w={6} h={5} tone={k === 4 ? 'accent' : 'mid'} fill={k === 4 ? tint(30) : undefined} /></motion.g>)}

      {/* moving projects */}
      {[0, 1, 2, 3, 4, 5].map((k) => (
        <motion.g key={k} animate={t} transition={{ duration: 18, delay: -k * 3, repeat: Infinity, ease: 'linear', times: [0, 0.5, 1] }}>
          <motion.g animate={bob} transition={loop(0.7, k * 0.1)}>
            <Box x={-2} y={2} z={3} w={7} d={6} h={6} tone="edge" top={k % 3 === 1 ? tint(28) : undefined} />
          </motion.g>
        </motion.g>
      ))}

      {/* 3 design: a screen and a robot arm */}
      <Box x={84} y={-24} w={18} d={10} h={2} tone="mid" />
      <Box x={86} y={-16} z={2} w={28} d={2} h={20} tone="edge" />
      <Line p={[[90, -14, 18], [108, -14, 18]]} tone="mid" />
      <Line p={[[90, -14, 6], [96, -14, 6], [96, -14, 14], [90, -14, 14]]} close tone="accent" fill={tint(22)} />
      {[0, 1, 2].map((k) => <Line key={k} p={[[99, -14, 14 - k * 3.5], [110 - k * 2, -14, 14 - k * 3.5]]} tone="lo" />)}
      <Cylinder x={104} y={16} r={3.5} h={3} tone="edge" />
      <motion.g animate={{ rotate: [-14, 10, -14] }} transition={loop(3)} style={{ originX: `${sp([104, 16, 3])[0]}px`, originY: `${sp([104, 16, 3])[1]}px` }}>
        <Line p={[[104, 16, 3], [104, 16, 16], [100, 9, 20], [100, 6, 14]]} tone="edge" />
        <Ring c={[100, 6, 13]} r={1.5} tone="accent" />
      </motion.g>

      {/* 4 build: the press */}
      <Box x={110} y={-50} w={3} d={3} h={22} tone="edge" /><Box x={124} y={-50} w={3} d={3} h={22} tone="edge" />
      <Box x={110} y={-50} z={22} w={17} d={3} h={4} tone="edge" />
      <motion.g animate={{ y: [0, 0, 7, 0, 0] }} transition={{ ...loop(2.4), times: [0, 0.4, 0.5, 0.65, 1] }}><Box x={114} y={-52} z={14} w={9} d={7} h={6} tone="edge" /></motion.g>

      {/* 5 live: shipped and stacked, with a green light */}
      <Box x={128} y={-124} w={22} d={18} h={2} tone="mid" />
      {[[130, -122, 2], [138, -122, 2], [130, -114, 2], [134, -118, 8]].map(([x, y, z], k) => <Box key={k} x={x} y={y} z={z} w={7} d={6} h={6} tone="edge" top={k === 3 ? tint(28) : undefined} />)}
      <Box x={144} y={-110} w={2} d={2} h={18} tone="edge" />
      <motion.g animate={{ opacity: [0.4, 1, 0.4] }} transition={loop(1.2)}><Ring c={[145, -109, 21]} r={2.4} plane="x" tone="accent" fill="color-mix(in oklab, #22c55e 55%, var(--hairline-plate))" /></motion.g>
    </F>
  )
}

/* ==========================================================================
   The studio line (under the footer): one long zig-zag conveyor across the
   whole width, carrying work past six stations of the design process:
   research, strategy, brand, design, build, launch. Hairline isometric,
   plates only (no fills), lots of small things moving.
   ========================================================================== */
const ZIG: V3[] = [[-240, 240, 3], [-180, 240, 3], [-180, 180, 3], [-120, 180, 3], [-120, 120, 3], [-60, 120, 3], [-60, 60, 3], [0, 60, 3], [0, 0, 3], [60, 0, 3], [60, -60, 3], [120, -60, 3], [120, -120, 3], [180, -120, 3], [180, -180, 3], [240, -180, 3], [240, -240, 3], [300, -240, 3], [300, -300, 3], [360, -300, 3]]
function Belt({ a, b }: { a: V3; b: V3 }) {
  const alongX = a[1] === b[1]
  const len = Math.abs(alongX ? b[0] - a[0] : b[1] - a[1])
  const x0 = Math.min(a[0], b[0]), y0 = Math.min(a[1], b[1])
  return (
    <g>
      {alongX ? <Box x={x0 - 4} y={a[1] - 4} w={len + 8} d={8} h={3} tone="mid" /> : <Box x={a[0] - 4} y={y0 - 4} w={8} d={len + 8} h={3} tone="mid" />}
      {Array.from({ length: Math.floor(len / 6) }, (_, k) => alongX
        ? <Line key={k} p={[[x0 + k * 6, a[1] - 4, 3], [x0 + k * 6, a[1] + 4, 3]]} tone="lo" />
        : <Line key={k} p={[[a[0] - 4, y0 + k * 6, 3], [a[0] + 4, y0 + k * 6, 3]]} tone="lo" />)}
      {/* legs */}
      {[0, 0.5, 1].map((t) => { const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; return <Line key={t} p={[[x, y + 3, 0], [x, y + 3, -6]]} tone="lo" /> })}
    </g>
  )
}
const Tree3 = ({ x, y, h = 12, k = 0 }: { x: number; y: number; h?: number; k?: number }) => (
  <g>
    <Line p={[[x, y, 0], [x, y, h]]} tone="mid" />
    <motion.g animate={{ rotate: [-2, 2, -2] }} transition={loop(4 + k, k * 0.3)} style={{ originX: `${sp([x, y, h])[0]}px`, originY: `${sp([x, y, h])[1]}px` }}>
      <Ring c={[x, y, h + 4]} r={4.5} plane="x" tone="edge" />
      <Ring c={[x, y, h + 4]} r={4.5} plane="y" tone="mid" />
    </motion.g>
  </g>
)
const Person3 = ({ x, y, k = 0 }: { x: number; y: number; k?: number }) => (
  <motion.g animate={{ y: [0, -0.8, 0] }} transition={loop(0.6, k * 0.2)}>
    <Line p={[[x, y, 0], [x, y, 6]]} tone="edge" />
    <Ring c={[x, y, 8]} r={1.6} plane="x" tone="edge" />
    <Line p={[[x - 1.5, y, 5], [x + 1.5, y, 5]]} tone="mid" />
  </motion.g>
)

export function StudioScene(p: FigProps) {
  const t = track(ZIG)
  return (
    <F label="The Aaroh studio line: work moves past research, strategy, brand, design, build and launch" ratio={6.2} pad={0.01} {...p}>
      {/* far left: the Figma canvas: a wall of frames being laid out */}
      <Plane x={-232} y={176} w={70} d={52} tone="lo" />
      <Box x={-226} y={178} w={58} d={2} h={2} tone="mid" />
      <WallX x={-226} y={180} z={2} w={58} h={36} tone="edge" />
      {/* phone frame */}
      <Line p={[[-222, 180, 6], [-210, 180, 6], [-210, 180, 32], [-222, 180, 32]]} close tone="mid" />
      {[0, 1, 2, 3].map((k) => <motion.g key={k} animate={{ opacity: [0.3, 1, 0.3] }} transition={loop(3, k * 0.4)}><Line p={[[-220, 180, 27 - k * 5], [-212 - (k % 2) * 2, 180, 27 - k * 5]]} tone="lo" /></motion.g>)}
      {/* web frame with a hero block that resizes (auto layout) */}
      <Line p={[[-206, 180, 18], [-172, 180, 18], [-172, 180, 34], [-206, 180, 34]]} close tone="mid" />
      <motion.g animate={{ scaleX: [1, 0.7, 1] }} transition={loop(4)} style={{ originX: `${sp([-204, 180, 26])[0]}px`, originY: `${sp([-204, 180, 26])[1]}px` }}>
        <WallX x={-204} y={180} z={24} w={18} h={7} tone="accent" fill={tint(30)} />
      </motion.g>
      <Line p={[[-204, 180, 21], [-180, 180, 21]]} tone="lo" />
      {/* logo frame: the mark, drawn */}
      <Line p={[[-206, 180, 5], [-190, 180, 5], [-190, 180, 15], [-206, 180, 15]]} close tone="mid" />
      <Line p={[[-202, 180, 7], [-198, 180, 13], [-194, 180, 7]]} tone="accent" />
      {/* swatches */}
      {[0, 1, 2].map((k) => <Ring key={k} c={[-184 + k * 5, 180, 10]} r={1.8} plane="y" tone={k === 0 ? 'accent' : 'mid'} fill={k === 0 ? tint(40) : undefined} />)}
      {/* a component dragged in from the side */}
      <motion.g animate={{ x: [-12, 0, 0, -12], opacity: [0, 1, 1, 0] }} transition={{ ...loop(6), times: [0, 0.25, 0.8, 1] }}>
        <Box x={-162} y={190} z={14} w={9} d={2} h={7} tone="edge" top={tint(25)} />
      </motion.g>
      <Box x={-200} y={196} w={16} d={8} h={6} tone="mid" />
      <Person3 x={-192} y={208} k={11} /><Tree3 x={-236} y={214} h={12} k={11} /><Tree3 x={-160} y={220} h={9} k={12} />

      {/* far right: the websites go live: browser windows and client logos floating up */}
      <Plane x={310} y={-350} w={66} d={52} tone="lo" />
      {[0, 1, 2].map((k) => (
        <motion.g key={k} animate={{ y: [0, -3 - k, 0] }} transition={loop(3.6 + k * 0.5, k * 0.4)}>
          <WallX x={316 + k * 16} y={-344 + k * 14} z={4 + k * 4} w={26} h={18} tone="edge" />
          <Line p={[[316 + k * 16, -344 + k * 14, 19 + k * 4], [342 + k * 16, -344 + k * 14, 19 + k * 4]]} tone="mid" />
          {[0, 1, 2].map((d) => <Ring key={d} c={[318.5 + k * 16 + d * 2.4, -344 + k * 14, 20.5 + k * 4]} r={0.7} plane="y" tone={d === 0 ? 'accent' : 'mid'} />)}
          <WallX x={319 + k * 16} y={-344 + k * 14} z={11 + k * 4} w={11} h={5} tone="mid" fill={k === 1 ? tint(30) : undefined} />
          <Line p={[[319 + k * 16, -344 + k * 14, 8 + k * 4], [338 + k * 16, -344 + k * 14, 8 + k * 4]]} tone="lo" />
        </motion.g>
      ))}
      {[0, 1, 2, 3].map((k) => (
        <motion.g key={k} animate={{ y: [6, -14], opacity: [0, 1, 0] }} transition={{ duration: 5, delay: k * 1.25, repeat: Infinity, ease: 'easeOut' }}>
          <Box x={318 + k * 13} y={-312} z={6} w={6} d={6} h={2} tone="edge" top={k % 2 ? tint(30) : undefined} />
          <Ring c={[321 + k * 13, -309, 8]} r={1.6} tone="mid" />
        </motion.g>
      ))}
      <Person3 x={350} y={-300} k={12} /><Tree3 x={372} y={-330} h={11} k={13} /><Tree3 x={306} y={-298} h={9} k={14} />

      {/* the ground the whole line stands on */}
      <Line p={[[-20, 26, 0], [-20, -14, 0]]} tone="lo" dash />
      <Line p={[[200, -100, 0], [200, -140, 0]]} tone="lo" dash />

      {/* cable car line overhead, far back */}
      <Line p={[[-10, -40, 70], [200, -250, 70]]} tone="lo" />
      {[0, 1, 2].map((k) => (
        <motion.g key={k} animate={track([[-10, -40, 70], [200, -250, 70]])} transition={{ duration: 22, delay: -k * 7.3, repeat: Infinity, ease: 'linear' }}>
          <Line p={[[-10, -40, 70], [-10, -40, 64]]} tone="mid" />
          <Box x={-14} y={-44} z={56} w={8} d={8} h={8} tone="edge" />
          <WallX x={-13} y={-36} z={59} w={6} h={3} tone="mid" />
        </motion.g>
      ))}
      {/* sun */}
      <motion.g animate={{ rotate: 360 }} transition={{ duration: 60, repeat: Infinity, ease: 'linear' }} style={{ originX: `${sp([150, -210, 60])[0]}px`, originY: `${sp([150, -210, 60])[1]}px` }}>
        {Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return <Line key={i} p={[[150 + Math.cos(a) * 10, -210, 60 + Math.sin(a) * 10], [150 + Math.cos(a) * 13, -210, 60 + Math.sin(a) * 13]]} tone="mid" /> })}
      </motion.g>
      <Ring c={[150, -210, 60]} r={7} plane="y" tone="edge" />

      {/* 1 research: an observatory and a magnifier */}
      <Plane x={8} y={-40} w={40} d={30} tone="lo" />
      <Box x={14} y={-32} w={18} d={16} h={14} tone="edge" />
      {[0, 1].map((k) => <motion.g key={k} animate={{ opacity: [0.3, 1, 0.3] }} transition={loop(2.4, k * 0.8)}><WallX x={16 + k * 8} y={-16} z={4} w={5} h={6} tone="mid" fill={tint(30)} /></motion.g>)}
      <Cylinder x={23} y={-24} z={14} r={7} h={4} tone="edge" />
      <Line p={ring(23, -24, 18, 7, 'x').filter((q) => q[2] >= 18)} tone="edge" />
      <motion.g animate={{ rotate: [-12, 8, -12] }} transition={loop(6)} style={{ originX: `${sp([23, -24, 22])[0]}px`, originY: `${sp([23, -24, 22])[1]}px` }}>
        <Line p={[[23, -24, 22], [36, -30, 30]]} tone="accent" />
        <Ring c={[36, -30, 30]} r={1.6} plane="x" tone="accent" />
      </motion.g>
      <motion.g animate={{ y: [0, -3, 0] }} transition={loop(3.2)}>
        <Ring c={[40, -12, 16]} r={4} plane="x" tone="accent" fill={tint(20)} />
        <Line p={[[40, -9, 12.5], [40, -6, 8]]} tone="accent" />
      </motion.g>
      <Tree3 x={6} y={-6} k={0} /><Tree3 x={46} y={-36} h={10} k={1} />

      {/* 2 strategy: a board of notes and bars that grow */}
      <Plane x={26} y={-58} w={30} d={30} tone="lo" />
      <Box x={30} y={-54} w={24} d={2} h={2} tone="mid" />
      <WallX x={30} y={-52} z={2} w={24} h={20} tone="edge" />
      {[0, 1, 2, 3].map((k) => <motion.g key={k} animate={{ y: [0, k % 2 ? -1 : 0.6, 0] }} transition={loop(2.2 + k * 0.4)}><WallX x={32 + (k % 2) * 8} y={-51.8} z={12 + Math.floor(k / 2) * 6} w={6} h={4} tone={k === 1 ? 'accent' : 'mid'} fill={k === 1 ? tint(30) : undefined} /></motion.g>)}
      {[0, 1, 2].map((k) => (
        <motion.g key={k} animate={{ y: [0, -(4 + k * 3), 0] }} transition={{ ...loop(4, k * 0.3), times: [0, 0.5, 1] }}>
          <Box x={48 + k * 0} y={-48 + k * 6} w={4} d={4} h={4 + k * 3} tone={k === 2 ? 'accent' : 'edge'} top={k === 2 ? tint(30) : undefined} />
        </motion.g>
      ))}
      <Person3 x={44} y={-30} k={1} />

      {/* 3 brand: a giant pen drawing the mark, a swatch fan */}
      <Plane x={70} y={-100} w={42} d={30} tone="lo" />
      <Box x={76} y={-94} w={22} d={16} h={2} tone="mid" />
      <Line p={[[80, -86, 2], [87, -92, 2], [94, -86, 2]]} tone="accent" />
      <Line p={[[83, -88.5, 2], [91, -88.5, 2]]} tone="accent" />
      <motion.g animate={track([[80, -86, 2], [87, -92, 2], [94, -86, 2], [80, -86, 2]])} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}>
        <Line p={[[80, -86, 2], [80, -86, 6]]} tone="accent" />
        <Box x={78.5} y={-87.5} z={6} w={3} d={3} h={18} tone="edge" />
        <Line p={[[80, -86, 24], [80, -86, 28]]} tone="mid" />
      </motion.g>
      {[0, 1, 2, 3, 4].map((k) => (
        <motion.g key={k} animate={{ rotate: [k * 9 - 18, k * 9 - 6, k * 9 - 18] }} transition={loop(4, k * 0.1)} style={{ originX: `${sp([106, -78, 2])[0]}px`, originY: `${sp([106, -78, 2])[1]}px` }}>
          <WallX x={104.5} y={-78} z={2} w={3} h={16} tone={k === 2 ? 'accent' : 'edge'} fill={k === 2 ? tint(28) : undefined} />
        </motion.g>
      ))}
      <Tree3 x={72} y={-70} h={9} k={2} />

      {/* 4 design: a big screen with a layout and two cursors */}
      <Plane x={84} y={-118} w={32} d={34} tone="lo" />
      <Box x={92} y={-112} w={14} d={8} h={2} tone="mid" />
      <Line p={[[99, -108, 2], [99, -108, 8]]} tone="mid" />
      <Box x={86} y={-110} z={8} w={30} d={2} h={22} tone="edge" />
      <Line p={[[88, -108, 27], [114, -108, 27]]} tone="mid" />
      <Line p={[[89, -108, 24], [96, -108, 24], [96, -108, 12], [89, -108, 12]]} close tone="mid" />
      {[0, 1, 2].map((k) => <Line key={k} p={[[99, -108, 22 - k * 3.5], [112 - k * 2, -108, 22 - k * 3.5]]} tone="lo" />)}
      <motion.g animate={{ x: [0, 14, 4, 0], y: [0, -4, 3, 0] }} transition={loop(5)}><Line p={[[100, -108, 12], [104, -108, 10], [102, -108, 9], [100, -108, 12]]} close tone="accent" fill={tint(40)} /><Line p={[[104, -108, 10], [112, -108, 10]]} tone="accent" /></motion.g>
      <motion.g animate={{ x: [0, -10, -2, 0], y: [0, 3, -4, 0] }} transition={loop(6, 1)}><Line p={[[108, -108, 18], [112, -108, 16], [110, -108, 15], [108, -108, 18]]} close tone="edge" /></motion.g>
      <Person3 x={104} y={-96} k={2} />

      {/* 5 build: the press, two gears and a robot arm */}
      <Plane x={128} y={-160} w={44} d={34} tone="lo" />
      <Box x={130} y={-140} w={3} d={3} h={24} tone="edge" /><Box x={146} y={-140} w={3} d={3} h={24} tone="edge" />
      <Box x={130} y={-140} z={24} w={19} d={3} h={4} tone="edge" />
      <motion.g animate={{ y: [0, 0, 8, 0, 0] }} transition={{ ...loop(2.4), times: [0, 0.4, 0.5, 0.65, 1] }}><Box x={135} y={-142} z={14} w={9} d={7} h={6} tone="edge" /></motion.g>
      {[[158, -150, 22, 8, 1], [166, -150, 12, 5.5, -1]].map(([gx, gy, gz, r, dir], k) => (
        <motion.g key={k} animate={{ rotate: 360 * dir }} transition={{ duration: 6 - k * 2, repeat: Infinity, ease: 'linear' }} style={{ originX: `${sp([gx, gy, gz])[0]}px`, originY: `${sp([gx, gy, gz])[1]}px` }}>
          <Ring c={[gx, gy, gz]} r={r} plane="y" tone="edge" />
          {Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2; return <Line key={i} p={[[gx + Math.cos(a) * r, gy, gz + Math.sin(a) * r], [gx + Math.cos(a) * (r + 2), gy, gz + Math.sin(a) * (r + 2)]]} tone="edge" /> })}
          <Ring c={[gx, gy, gz]} r={r * 0.35} plane="y" tone="mid" />
        </motion.g>
      ))}
      <Cylinder x={152} y={-128} r={3} h={3} tone="edge" />
      <motion.g animate={{ rotate: [-14, 12, -14] }} transition={loop(3)} style={{ originX: `${sp([152, -128, 3])[0]}px`, originY: `${sp([152, -128, 3])[1]}px` }}>
        <Line p={[[152, -128, 3], [152, -128, 16], [148, -122, 20], [148, -120, 14]]} tone="edge" />
        <Ring c={[148, -120, 13]} r={1.5} tone="accent" />
      </motion.g>

      {/* 6 launch: a gantry and a rocket that lifts off */}
      <Plane x={182} y={-140} w={26} d={30} tone="lo" />
      <Cylinder x={194} y={-126} r={6} h={2} tone="mid" />
      {[0, 1, 2, 3].map((k) => <Line key={k} p={[[186, -120, k * 9], [186, -120, k * 9 + 9], [186, -126, k * 9 + 4.5], [186, -120, k * 9]]} tone="lo" />)}
      <Box x={185} y={-127} w={2} d={2} h={36} tone="edge" />
      <motion.g animate={{ y: [0, 0, -120, -120, 0], opacity: [1, 1, 1, 0, 0] }} transition={{ duration: 8, repeat: Infinity, ease: [0.5, 0, 0.75, 0], times: [0, 0.35, 0.8, 0.81, 1] }}>
        <Cylinder x={194} y={-126} z={2} r={3} h={16} tone="edge" />
        <Line p={[[191.5, -123.5, 18], [194, -126, 25], [196.5, -128.5, 18]]} tone="edge" />
        <Ring c={[194, -123, 12]} r={1.3} plane="x" tone="accent" />
        <motion.g animate={{ scaleY: [0.6, 1.2, 0.6] }} transition={loop(0.25)} style={{ originX: `${sp([194, -126, 2])[0]}px`, originY: `${sp([194, -126, 2])[1]}px` }}>
          <Line p={[[192.5, -124.5, 2], [194, -126, -4], [195.5, -127.5, 2]]} tone="accent" />
        </motion.g>
      </motion.g>
      <Line p={[[202, -112, 0], [202, -112, 20]]} tone="edge" />
      <motion.g animate={{ skewY: [-4, 4, -4] }} transition={loop(1.6)}><WallX x={202} y={-112} z={14} w={8} h={6} tone="accent" fill={tint(30)} /></motion.g>
      <Tree3 x={176} y={-104} k={3} /><Tree3 x={206} y={-150} h={9} k={4} />

      {/* 0 brief: a mailbox, letters flying in, a bench */}
      <Plane x={-52} y={30} w={36} d={24} tone="lo" />
      <Box x={-44} y={36} w={8} d={6} h={10} tone="edge" />
      <Line p={[[-40, 39, 0], [-40, 39, -4]]} tone="mid" />
      <motion.g animate={{ rotate: [0, -50, -50, 0] }} transition={{ ...loop(5), times: [0, 0.2, 0.7, 1] }} style={{ originX: `${sp([-36, 36, 10])[0]}px`, originY: `${sp([-36, 36, 10])[1]}px` }}>
        <Line p={[[-36, 36, 10], [-36, 36, 16]]} tone="accent" /><WallY x={-36} y={36} z={13} d={4} h={3} tone="accent" fill={tint(40)} />
      </motion.g>
      {[0, 1, 2].map((k) => (
        <motion.g key={k} animate={{ x: [0, 22, 38], y: [-18, -30, -6], opacity: [0, 1, 0] }} transition={{ duration: 4, delay: k * 1.3, repeat: Infinity, ease: 'easeInOut' }}>
          <WallX x={-44} y={36} z={22} w={6} h={4} tone="edge" />
          <Line p={[[-44, 36, 26], [-41, 36, 24], [-38, 36, 26]]} tone="mid" />
        </motion.g>
      ))}
      <Box x={-30} y={22} w={12} d={3} h={4} tone="mid" />
      <Line p={[[-30, 22, 4], [-30, 22, 8], [-18, 22, 8], [-18, 22, 4]]} tone="mid" />
      <Person3 x={-24} y={26} k={7} />
      <Tree3 x={-56} y={20} h={13} k={7} /><Tree3 x={-10} y={40} h={9} k={8} />
      {/* lamp posts along the line */}
      {[[-200, 250], [-140, 190], [-80, 130], [-20, 70], [40, 12], [100, -48], [160, -108], [220, -168], [280, -228], [340, -288]].map(([lx, ly], k) => (
        <g key={k}><Line p={[[lx, ly, 0], [lx, ly, 18], [lx + 3, ly, 20]]} tone="mid" />
          <motion.g animate={{ opacity: [0.35, 1, 0.35] }} transition={loop(3, k * 0.5)}><Ring c={[lx + 3, ly, 19]} r={1.3} plane="x" tone="accent" fill={tint(45)} /></motion.g></g>
      ))}

      {/* 7 grow: a chart that keeps rising, the shipped stack and a flag */}
      <Plane x={190} y={-224} w={46} d={36} tone="lo" />
      {[0, 1, 2, 3].map((k) => (
        <motion.g key={k} animate={{ y: [0, -(3 + k * 4), -(3 + k * 4), 0] }} transition={{ ...loop(5, k * 0.25), times: [0, 0.35, 0.8, 1] }}>
          <Box x={196 + k * 7} y={-214} w={5} d={5} h={6 + k * 5} tone={k === 3 ? 'accent' : 'edge'} top={k === 3 ? tint(35) : undefined} />
        </motion.g>
      ))}
      <motion.g animate={{ opacity: [0, 1, 1, 0] }} transition={{ ...loop(5), times: [0, 0.4, 0.8, 1] }}><Line p={[[198, -212, 14], [205, -212, 20], [212, -212, 24], [221, -212, 36]]} tone="accent" /></motion.g>
      {[[214, -196, 0], [221, -196, 0], [214, -190, 0], [217.5, -193, 6]].map(([x, y, z], k) => <Box key={k} x={x} y={y} z={z} w={6} d={5} h={6} tone="edge" top={k === 3 ? tint(28) : undefined} />)}
      <Line p={[[232, -200, 0], [232, -200, 26]]} tone="edge" />
      <motion.g animate={{ skewY: [-5, 5, -5] }} transition={loop(1.8)}><WallX x={232} y={-200} z={19} w={10} h={7} tone="accent" fill={tint(30)} /></motion.g>
      <Person3 x={226} y={-186} k={9} /><Tree3 x={192} y={-188} h={10} k={9} /><Tree3 x={238} y={-226} h={12} k={10} />

      {/* the belt itself, and the work moving along it */}
      {ZIG.slice(0, -1).map((a, i) => <Belt key={i} a={a} b={ZIG[i + 1]} />)}
      {Array.from({ length: 18 }, (_, k) => k).map((k) => (
        <motion.g key={k} animate={t} transition={{ duration: 90, delay: -k * 5, repeat: Infinity, ease: 'linear' }}>
          <motion.g animate={{ y: [0, -0.8, 0] }} transition={loop(0.7, k * 0.1)}>
            <Box x={-3} y={-3} z={3} w={6} d={6} h={5} tone="edge" top={k % 3 === 1 ? tint(30) : undefined} />
          </motion.g>
        </motion.g>
      ))}
      {/* people along the front */}
      <Person3 x={28} y={14} k={0} /><Person3 x={88} y={-44} k={3} /><Person3 x={146} y={-104} k={4} />
      <Tree3 x={62} y={16} h={10} k={5} /><Tree3 x={124} y={-44} h={11} k={6} />
    </F>
  )
}
