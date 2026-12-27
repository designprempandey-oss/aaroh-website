import * as React from 'react'
import { motion } from 'motion/react'
import { Iso, Box, Plane, WallX, WallY, Line, Ring, Cylinder, Ball, Turn, Draw, Lift, hops, iso, ax, path3, ring, tint, useClock, useIsoHover, type V3 } from '@/components/iso'

/* Hairline figures drawn for Aaroh. Every one moves on its own and answers the
   pointer (or its card's hover). What they share is in iso.tsx: one contour
   round each object, quieter lines inside it, soft corners, one colour. */

const loop = (duration: number, delay = 0, ease: 'easeInOut' | 'linear' = 'easeInOut') => ({ duration, delay, repeat: Infinity, ease })
const depth = <T extends { x: number; y: number }>(a: T[]) => [...a].sort((p, q) => p.x + p.y - (q.x + q.y))
const sp = (p: V3) => iso(p[0], p[1], p[2])
/** screen-space keyframes through world points, relative to the first */
function track(points: V3[]) {
  const [x0, y0] = sp(points[0])
  return { x: points.map((p) => sp(p)[0] - x0), y: points.map((p) => sp(p)[1] - y0) }
}
type FigProps = { className?: string; hover?: boolean; accent?: string }
const F = ({ label, ratio, pad, unit, children, ...p }: FigProps & { label: string; ratio?: number; pad?: number; unit?: number; children: React.ReactNode }) => <Iso label={label} ratio={ratio} pad={pad} unit={unit} {...p}>{children}</Iso>
/** the problem figures all share one frame and one scale, so a block is the same size on every card */
const P = ({ label, children, ...p }: FigProps & { label: string; children: React.ReactNode }) => <F label={label} ratio={16 / 11} unit={138} pad={0.05} {...p}>{children}</F>
/** a spring for parts that answer the pointer */
const answer = { type: 'spring' as const, visualDuration: 0.4, bounce: 0.22 }

/* ============================== PROBLEMS ============================== */
const GRID = depth([0, 1, 2].flatMap((c) => [0, 1].map((r) => ({ x: c * 30, y: r * 30 }))))

export function P01(p: FigProps) {
  return (
    <P label="Six identical blocks: you look like everyone else" {...p}>
      <Plane x={-8} y={-8} w={86} d={56} tone="lo" />
      <motion.g animate={{ y: [0, -4, 0] }} transition={loop(3)}>
        {GRID.map((g) => <Box key={`${g.x}${g.y}`} x={g.x} y={g.y} w={18} d={18} h={14} />)}
      </motion.g>
    </P>
  )
}
export function S01(p: FigProps) {
  const { hover } = useIsoHover()
  return (
    <P label="One block stands up from the grid in colour: a brand only you can own" {...p}>
      <Plane x={-8} y={-8} w={86} d={56} tone="lo" />
      {GRID.map((g) => g.x === 30 && g.y === 30
        ? <motion.g key="me" animate={{ y: hover ? -12 : [0, -7, 0] }} transition={hover ? answer : loop(3)}><Box x={g.x} y={g.y} w={18} d={18} h={26} tone="accent" top={tint(34)} side={tint(9)} /></motion.g>
        : <Lift key={`${g.x}${g.y}`} by={4}><Box x={g.x} y={g.y} w={18} d={18} h={14} /></Lift>)}
    </P>
  )
}

const CROOKED: [number, number][] = [[0, 0], [7, -5], [-6, 5], [9, 3], [-4, -7]]
export function P02(p: FigProps) {
  return (
    <P label="Five crooked slabs of text: a confusing story" {...p}>
      {CROOKED.map(([dx, dy], i) => (
        <motion.g key={i} animate={{ x: [0, i % 2 ? 2.5 : -2.5, 0] }} transition={loop(2.6 + i * 0.4)}>
          <Box x={dx} y={dy} z={i * 6} w={56} d={40} h={3} tone={i === 4 ? 'edge' : 'mid'} r={4} />
          {i === 4 && [[8, 8, 40], [8, 16, 22], [8, 24, 46], [8, 32, 14]].map(([x, y, l], k) => <Line key={k} p={[[dx + x, dy + y, 27.2], [dx + x + l, dy + y, 27.2]]} tone="mid" dash={k % 2 ? '2 3' : undefined} />)}
        </motion.g>
      ))}
    </P>
  )
}
export function S02(p: FigProps) {
  const { hover } = useIsoHover()
  const T = 5
  return (
    <P label="Three aligned slabs with one clear headline" {...p}>
      {[0, 1, 2].map((i) => (
        <motion.g key={i} animate={{ y: hover ? -i * 4 : 0 }} transition={answer}>
          <Box x={0} y={0} z={i * 8} w={56} d={40} h={4} tone={i === 2 ? 'accent' : 'edge'} top={i === 2 ? tint(12) : undefined} r={4} />
          {i === 2 && <>
            <motion.g animate={{ opacity: [1, 1, 0, 0] }} transition={{ ...loop(T), times: [0, 0.9, 0.96, 1] }}>
              <Draw d={path3([[9, 11, 20], [45, 11, 20]])} w={2.6} animate={[0, 1, 1]} transition={{ ...loop(T), times: [0, 0.22, 1] }} />
              {[[9, 20, 30], [9, 28, 21]].map(([x, y, l], k) => <Draw key={k} d={path3([[x, y, 20], [x + l, y, 20]])} tone="mid" w={1} animate={[0, 0, 1, 1]} transition={{ ...loop(T), times: [0, 0.18 + k * 0.07, 0.36 + k * 0.07, 1] }} />)}
            </motion.g>
          </>}
        </motion.g>
      ))}
    </P>
  )
}

export function P03(p: FigProps) {
  return (
    <P label="A tiny block on a big plinth, inside the outline of where you should be" {...p}>
      <Box x={0} y={0} w={70} d={60} h={4} r={5} />
      <Box x={22} y={17} z={4} w={26} d={26} h={50} tone="mid" dash top="transparent" side="transparent" />
      <motion.g animate={{ y: [0, -2.4, 0] }} transition={loop(2.4)}><Box x={30} y={25} z={4} w={10} d={10} h={8} tone="hi" /></motion.g>
    </P>
  )
}
const BARS = [12, 22, 34, 50]
export function S03(p: FigProps) {
  const { hover } = useIsoHover()
  return (
    <P label="Bars step up to a tall one in colour: you look like the leader" {...p}>
      <Plane x={-6} y={-6} w={84} d={26} tone="lo" />
      {BARS.map((h, i) => (
        <motion.g key={i} initial={false} animate={{ y: hover ? -(i === 3 ? 7 : i * 1.2) : 0 }} transition={{ ...answer, delay: hover ? i * 0.04 : 0 }}>
          <Box x={i * 19} y={0} w={14} d={14} h={h} tone={i === 3 ? 'accent' : 'edge'} top={i === 3 ? tint(34) : undefined} side={i === 3 ? tint(9) : undefined} />
        </motion.g>
      ))}
      <motion.g animate={{ y: [0, -5, 0], opacity: [0.35, 1, 0.35] }} transition={loop(2.4)}>
        <Line p={[[64, 7, 62], [64, 7, 73]]} tone="accent" /><Line p={[[61, 7, 69.4], [64, 7, 73], [67, 7, 69.4]]} tone="accent" />
      </motion.g>
    </P>
  )
}

const TILES = [0, 1, 2, 3, 4, 5]
const TOP = 9.5
export function P04(p: FigProps) {
  const h = hops([[7, 7, TOP], [24, 7, TOP], [41, 7, TOP], [58, 7, TOP]], 9), n = h.x.length
  /* the last hop has nothing under it */
  const x = [...h.x.slice(0, -1), h.x[n - 2] + 1], y = [...h.y.slice(0, -1), h.y[n - 2] + 30]
  return (
    <P label="A path of tiles with a gap; the ball falls through" {...p}>
      {TILES.map((i) => i !== 3 && <Box key={i} x={i * 17} y={0} w={14} d={14} h={3} />)}
      <Plane x={51} y={0} z={0} w={14} d={14} tone="mid" dash fill="transparent" />
      <motion.g animate={{ x, y, opacity: [...Array(n - 1).fill(1), 0] }} transition={{ duration: 4.2, repeat: Infinity, repeatDelay: 0.5, times: h.times, ease: [...h.ease.slice(0, -1), 'easeIn'] }}><Ball c={[7, 7, TOP]} r={4.6} tone="hi" /></motion.g>
    </P>
  )
}
export function S04(p: FigProps) {
  const h = hops(TILES.map((i) => [7 + i * 17, 7, TOP] as V3), 9, 0.25)
  return (
    <P label="A full path to a goal with a flag; the ball arrives" {...p}>
      {TILES.map((i) => <Lift key={i} by={3}><Box x={i * 17} y={0} w={14} d={14} h={3} tone={i === 5 ? 'accent' : 'edge'} top={i === 5 ? tint(34) : undefined} /></Lift>)}
      <Line p={[[92, 3, 3], [92, 3, 34]]} tone="edge" />
      <Turn at={[92, 3, 29]} from={-3} to={4} dur={2.4}><Line p={[[92, 3, 34], [92, -10, 29], [92, 3, 24]]} tone="accent" close fill={tint(44)} /></Turn>
      <motion.g animate={{ x: h.x, y: h.y }} transition={{ duration: 3.8, repeat: Infinity, repeatDelay: 1, times: h.times, ease: h.ease }}><Ball c={[7, 7, TOP]} r={4.6} tone="accent" fill={tint(24)} /></motion.g>
    </P>
  )
}

const CAL = depth([0, 1, 2, 3, 4].flatMap((c) => [0, 1, 2].map((r) => ({ x: c * 17, y: r * 17 }))))
export function P05(p: FigProps) {
  return (
    <P label="A calendar where days go missing and the typing dots stop" {...p}>
      {CAL.map((t, i) => <Plane key={i} x={t.x} y={t.y} w={13} d={13} tone={i % 4 === 1 ? 'mid' : 'edge'} dash={i % 4 === 1} fill={i % 4 === 1 ? 'transparent' : undefined} />)}
      <motion.g animate={{ y: [0, -3, 0] }} transition={loop(3)}>
        <Box x={34} y={-14} z={23} w={32} d={4} h={17} r={2} />
        {[0, 1, 2].map((k) => <motion.g key={k} animate={{ opacity: [0.2, 1, 0.2, 0.2] }} transition={{ ...loop(3, k * 0.18), times: [0, 0.15, 0.32, 1] }}><Ring c={[42.5 + k * 7.5, -9.9, 31.5]} r={1.7} plane="y" tone="hi" /></motion.g>)}
      </motion.g>
    </P>
  )
}
export function S05(p: FigProps) {
  return (
    <P label="A calendar where every other day lights up: an update every 48 hours" {...p}>
      {CAL.map((t, i) => (
        <g key={i}>
          <Plane x={t.x} y={t.y} w={13} d={13} tone="mid" />
          {i % 2 === 0 && <motion.g animate={{ opacity: [0, 1, 1, 0], y: [3, 0, 0, 3] }} transition={{ ...loop(4.4, i * 0.11), times: [0, 0.12, 0.8, 1] }}><Lift by={4}><Box x={t.x + 2} y={t.y + 2} w={9} d={9} h={4} tone="accent" top={tint(38)} side={tint(9)} /></Lift></motion.g>}
        </g>
      ))}
    </P>
  )
}

export function P06(p: FigProps) {
  return (
    <P label="A tall senior pillar fades out and a small junior one takes over" {...p}>
      <Plane x={-14} y={-14} w={100} d={40} tone="mid" />
      <Line p={[[0, 6, 0], [70, 6, 0]]} tone="mid" dash="3 3" />
      <motion.g animate={{ opacity: [1, 1, 0.22, 0.22, 1] }} transition={{ ...loop(5), times: [0, 0.3, 0.42, 0.88, 1] }}><Cylinder x={0} y={6} r={8} h={38} /></motion.g>
      <motion.g animate={{ opacity: [0.16, 0.16, 1, 1, 0.16], y: [2, 2, 0, 0, 2] }} transition={{ ...loop(5), times: [0, 0.3, 0.42, 0.88, 1] }}><Cylinder x={70} y={6} r={4} h={12} tone="hi" /></motion.g>
    </P>
  )
}
export function S06(p: FigProps) {
  const h = hops([[10, 10, 2], [42, 10, 2], [74, 10, 2], [42, 10, 2], [10, 10, 2]], 9, 0.8)
  return (
    <P label="One pillar in colour visits every stage: the person you meet does the work" {...p}>
      <Line p={[[10, 10, 0], [74, 10, 0]]} tone="accent" />
      {[0, 32, 64].map((x) => <Box key={x} x={x} y={0} w={20} d={20} h={2} />)}
      <motion.g animate={{ x: h.x, y: h.y }} transition={{ duration: 6.4, repeat: Infinity, times: h.times, ease: h.ease }}><Cylinder x={10} y={10} z={2} r={6} h={24} tone="accent" top={tint(38)} side={tint(9)} /></motion.g>
    </P>
  )
}

const SHEETS = [0, 1, 2, 3, 4]
const NOTES: [number, number, number][] = [[6, 4, 0], [30, 2, 1], [18, 20, 2], [36, 22, 3]]
export function P07(p: FigProps) {
  return (
    <P label="A stack of revisions, v1 to v5, buried under sticky-note opinions" {...p}>
      <Box x={-6} y={-6} w={66} d={48} h={3} tone="mid" r={5} />
      {SHEETS.map((i) => (
        <motion.g key={i} animate={{ x: [0, (i % 2 ? 2 : -2), 0], y: [0, -1, 0] }} transition={loop(3 + i * 0.3, i * 0.2)}>
          <g transform={`translate(${(i - 2) * 2.5},${-i * 2.2})`}>
            <Box x={4} y={2} z={3} w={44} d={32} h={0.8} tone={i === 4 ? 'edge' : 'mid'} r={3} />
            {i === 4 && [8, 14, 20].map((yy) => <Line key={yy} p={[[10, yy, 3.8], [34, yy, 3.8]]} tone="lo" />)}
          </g>
        </motion.g>
      ))}
      {NOTES.map(([x, y, k]) => (
        <motion.g key={k} initial={{ y: -14, opacity: 0 }} animate={{ y: [-14, 0, 0, -14], opacity: [0, 1, 1, 0] }} transition={{ ...loop(5.2, k * 0.5), times: [0, 0.16, 0.84, 1] }}>
          <g transform="translate(0,-11)"><Box x={x} y={y} z={4} w={12} d={12} h={0.6} r={2} />
            <Line p={[[x + 3, y + 4.4, 4.7], [x + 9, y + 4.4, 4.7]]} tone="mid" /><Line p={[[x + 3, y + 7.6, 4.7], [x + 7, y + 7.6, 4.7]]} tone="mid" /></g>
        </motion.g>
      ))}
      {/* round and round it goes */}
      <path d={path3(ring(27, 18, 28, 32, 'z', 60), true)} fill="none" stroke="var(--hairline-mid)" strokeWidth="var(--hairline-stroke, 1)" strokeDasharray="3 5" vectorEffect="non-scaling-stroke" className="hair-walk" />
    </P>
  )
}
export function S07(p: FigProps) {
  const { hover } = useIsoHover()
  const T = 4.4, land = { ...loop(T), times: [0, 0.12, 0.2, 0.9, 1] }
  return (
    <P label="One page, one reasoned decision, approved" {...p}>
      <Box x={-6} y={-6} w={66} d={48} h={3} tone="mid" r={5} />
      <Box x={4} y={2} z={3} w={44} d={32} h={0.8} r={3} />
      {[8, 13, 18].map((yy, i) => <Line key={yy} p={[[10, yy, 3.8], [i === 2 ? 26 : 38, yy, 3.8]]} tone="mid" />)}
      <Line p={[[10, 24, 3.8], [22, 24, 3.8], [22, 30, 3.8], [10, 30, 3.8]]} close tone="mid" soften={1.4} />
      <motion.g animate={{ y: hover ? -4 : 0 }} transition={answer}>
        <motion.g animate={{ y: [-16, 0, 0, 0, -16], opacity: [0, 1, 1, 1, 0] }} transition={{ ...land, ease: ['easeIn', 'linear', 'linear', 'easeOut'] }}>
          <Cylinder x={38} y={26} z={3.8} r={6.6} h={2.4} tone="accent" top={tint(24)} side={tint(9)} />
          <Draw d={path3([[34.6, 26, 6.3], [37.2, 28.8, 6.3], [41.8, 23.2, 6.3]])} w={2.2} animate={[0, 0, 1, 1]} transition={{ ...loop(T), times: [0, 0.16, 0.3, 1] }} />
        </motion.g>
      </motion.g>
    </P>
  )
}

const BLOCKS: [number, number][] = [[8, 10], [28, 10], [48, 10]]
const GAP = 38
export function P08(p: FigProps) {
  return (
    <P label="A neat design on top, and below it the same blocks fallen apart in production" {...p}>
      <Box x={0} y={0} w={70} d={40} h={2} r={4} />
      {[[6, 18], [31, 4], [52, 20]].map(([x, y], i) => <motion.g key={i} animate={{ x: [0, i === 1 ? 2.4 : -2, 0], y: [0, i === 1 ? -1 : 0, 0] }} transition={loop(2.2 + i * 0.4)}><Box x={x} y={y} z={2} w={14} d={14} h={i === 2 ? 3 : 6} /></motion.g>)}
      <g transform={`translate(0,${-GAP})`}>
        <Box x={0} y={0} w={70} d={40} h={2} r={4} />
        {BLOCKS.map(([x, y], i) => <Box key={i} x={x} y={y} z={2} w={14} d={14} h={6} />)}
      </g>
    </P>
  )
}
export function S08(p: FigProps) {
  return (
    <P label="Design and production line up block for block" {...p}>
      <Box x={0} y={0} w={70} d={40} h={2} r={4} />
      {BLOCKS.map(([x, y], i) => <Box key={i} x={x} y={y} z={2} w={14} d={14} h={6} />)}
      {BLOCKS.map(([x, y], i) => (
        <g key={`v${i}`}>
          <Line p={[[x + 7, y + 7, 8], [x + 7, y + 7, GAP + 2]]} tone="accent" dash="2 3" />
          <motion.g animate={{ y: [0, GAP - 6], opacity: [0, 1, 1, 0] }} transition={{ ...loop(1.8, i * 0.3, 'linear'), times: [0, 0.15, 0.85, 1] }}><circle r={1.7} fill="var(--accent, var(--orange))" cx={sp([x + 7, y + 7, GAP + 2])[0]} cy={sp([x + 7, y + 7, GAP + 2])[1]} /></motion.g>
        </g>
      ))}
      <g transform={`translate(0,${-GAP})`}>
        <Box x={0} y={0} w={70} d={40} h={2} tone="accent" top={tint(11)} r={4} />
        {BLOCKS.map(([x, y], i) => <Lift key={i} by={4}><Box x={x} y={y} z={2} w={14} d={14} h={6} tone="accent" top={tint(34)} side={tint(9)} /></Lift>)}
      </g>
    </P>
  )
}

export const PROBLEM_FIGS: Record<string, [React.ComponentType<FigProps>, React.ComponentType<FigProps>]> = {
  '01': [P01, S01], '02': [P02, S02], '03': [P03, S03], '04': [P04, S04], '05': [P05, S05], '06': [P06, S06], '07': [P07, S07], '08': [P08, S08],
}

/* ============================== PRICING ============================== */
const SKETCH: V3[] = [[10, 34, 2.6], [26, 6, 2.6], [42, 34, 2.6], [36, 23, 2.6], [16, 23, 2.6]]
/** Aakar (form): pencil sketching a mark on a sheet of paper. */
export function Aakar(p: FigProps) {
  const lens = SKETCH.slice(1).map((q, i) => Math.hypot(...[0, 1].map((k) => sp(q)[k] - sp(SKETCH[i])[k]) as [number, number]))
  const total = lens.reduce((a, b) => a + b, 0), END = 0.62
  const times = [0, ...lens.map((_, i) => lens.slice(0, i + 1).reduce((a, b) => a + b, 0) / total * END), 0.7, 0.94, 1]
  const t = track([...SKETCH, [16, 23, 14], [16, 23, 14], SKETCH[0]])
  const [x0, y0] = sp(SKETCH[0])
  return (
    <F label="A pencil sketching a mark on sheets of paper" ratio={16 / 9} {...p}>
      <Box x={6} y={-6} w={56} d={44} h={1} tone="mid" r={4} />
      <Box x={0} y={0} w={56} d={44} h={1.5} r={4} />
      <Ring c={[26, 22, 1.6]} r={16} tone="mid" dash />
      <motion.g animate={{ opacity: [1, 1, 0, 0] }} transition={{ ...loop(5), times: [0, 0.92, 0.98, 1] }}><Draw d={path3(SKETCH)} w={2} animate={[0, ...times.slice(1, 5).map((v) => v / END), 1]} transition={{ ...loop(5, 0, 'linear'), times: [...times.slice(0, 5), 1] }} /></motion.g>
      <motion.g animate={{ x: t.x, y: t.y }} transition={{ ...loop(5), times, ease: ['linear', 'linear', 'linear', 'linear', 'easeOut', 'linear', 'easeInOut'] }}>
        <g transform={`translate(${x0} ${y0}) rotate(34)`}>
          <path d="M0 0L-2.8 -7.5V-35Q-2.8 -38 0 -38T2.8 -35V-7.5Z" fill="var(--hairline-plate)" stroke="var(--hairline-hi)" strokeWidth="var(--hairline-stroke, 1)" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          <path d="M-2.8 -7.5H2.8M-2.8 -32H2.8" stroke="var(--hairline-mid)" strokeWidth="var(--hairline-stroke, 1)" vectorEffect="non-scaling-stroke" />
          <path d="M0 0L-1 -2.7H1Z" fill="var(--accent)" /><path d="M-2.8 -32V-35Q-2.8 -38 0 -38T2.8 -35V-32Z" fill="var(--accent)" />
        </g>
      </motion.g>
    </F>
  )
}

/** Arambh (beginning): the ribbon is cut and the site opens. */
export function Arambh(p: FigProps) {
  const A: V3 = [10, 46, 17], B: V3 = [72, 46, 17], M: V3 = [41, 46, 17], [mx, my] = sp(M)
  const T = 5.2, k = { ...loop(T), times: [0, 0.3, 0.38, 0.9, 1] }
  const cut = (sign: number): [number, number][] => [[0, 0], [0.33, 0], [0.42, 34 * sign], [0.47, 27 * sign], [0.9, 27 * sign], [1, 0]]
  return (
    <F label="A new site stands behind a ribbon; it is cut and the site lights up" ratio={16 / 9} {...p}>
      <Box x={0} y={0} w={82} d={54} h={3} r={5} />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <Box x={22} y={6} z={3 + i * 9} w={40} d={26} h={7} r={3.4} />
          <motion.g animate={{ opacity: [0, 0, 1, 1, 0] }} transition={{ ...k, delay: i * 0.09 }}><Box x={22} y={6} z={3 + i * 9} w={40} d={26} h={7} tone="accent" top={i === 2 ? tint(30) : undefined} side={tint(9)} r={3.4} /></motion.g>
        </g>
      ))}
      <Line p={[[28, 12, 28.2], [48, 12, 28.2]]} tone="mid" /><Line p={[[28, 18, 28.2], [40, 18, 28.2]]} tone="mid" />
      <Cylinder x={10} y={46} z={3} r={2.2} h={17} /><Cylinder x={72} y={46} z={3} r={2.2} h={17} />
      {/* the two halves hang from their posts once they're cut */}
      <Turn at={A} keys={cut(1)} dur={T}><path d={path3([A, M])} stroke="var(--accent)" strokeWidth={2.2} strokeLinecap="round" /></Turn>
      <Turn at={B} keys={cut(-1)} dur={T}><path d={path3([M, B])} stroke="var(--accent)" strokeWidth={2.2} strokeLinecap="round" /></Turn>
      <motion.g animate={{ x: [-22, -2, 0, -22, -22], y: [16, 2, 0, 16, 16], opacity: [0, 1, 1, 0, 0] }} transition={{ ...loop(T), times: [0, 0.24, 0.36, 0.5, 1] }}>
        <g transform={`translate(${mx} ${my})`} fill="none" stroke="var(--hairline-hi)" strokeWidth="var(--hairline-stroke, 1)" strokeLinecap="round">
          <path d="M1 -1L-10 8M1 3L-8 -5" vectorEffect="non-scaling-stroke" /><circle cx={-12.4} cy={9.6} r={2.9} vectorEffect="non-scaling-stroke" /><circle cx={-10.4} cy={-6.6} r={2.9} vectorEffect="non-scaling-stroke" />
        </g>
      </motion.g>
    </F>
  )
}

/** Shilpa (craft): a product dashboard and its phone app; a component snaps into place. */
export function Shilpa(p: FigProps) {
  return (
    <F label="A dashboard and a phone app; a component drops into its slot" ratio={16 / 9} {...p}>
      <Box x={0} y={0} w={84} d={60} h={3} r={5} />
      <Plane x={3} y={3} z={3.1} w={14} d={54} tone="lo" />
      {[0, 1, 2, 3].map((k) => <Line key={k} p={[[6, 9 + k * 8, 3.2], [13, 9 + k * 8, 3.2]]} tone={k === 1 ? 'accent' : 'mid'} />)}
      <Plane x={60} y={6} z={3.1} w={20} d={14} tone="accent" dash />
      <Plane x={22} y={6} z={3.1} w={32} d={14} tone="mid" />
      {[0, 1, 2, 3, 4].map((k) => <motion.g key={k} animate={{ y: [0, -(k + 1) * 1.6, 0] }} transition={loop(3.2, k * 0.14)}><Lift by={5}><Box x={24 + k * 7} y={36} z={3} w={5} d={5} h={4 + k * 3} tone={k === 4 ? 'accent' : 'edge'} top={k === 4 ? tint(34) : undefined} side={k === 4 ? tint(9) : undefined} /></Lift></motion.g>)}
      <Box x={60} y={30} z={3} w={20} d={24} h={1.5} />
      <motion.g animate={{ y: [-20, -20, 0, 0, -20], opacity: [0, 1, 1, 1, 0] }} transition={{ ...loop(4.4), times: [0, 0.18, 0.4, 0.88, 1], ease: ['easeOut', 'easeIn', 'linear', 'easeInOut'] }}>
        <Box x={60} y={6} z={3} w={20} d={14} h={3} tone="accent" top={tint(38)} side={tint(11)} />
      </motion.g>
      <Box x={96} y={8} w={20} d={40} h={3} r={3.6} />
      {[0, 1, 2].map((k) => <Lift key={k} by={3}><Box x={99} y={13 + k * 10} z={3} w={14} d={7.4} h={1} tone={k === 0 ? 'accent' : 'mid'} top={k === 0 ? tint(24) : undefined} r={1.6} /></Lift>)}
    </F>
  )
}

/** Sarathi (design partner): an always-on design engine. Requests drop
 *  into the inbox, a turntable keeps brand, site, product and deck work
 *  turning around a 48-hour hub, and finished pieces ride the belt out.
 *  Hover and the whole engine runs faster. */
export function Sarathi(p: FigProps) {
  return <F label="An always-on design engine: requests drop into an inbox, a turntable keeps brand, site, product and deck work turning around a hub, and finished work rides out on a belt" ratio={16 / 9} {...p}><Engine /></F>
}
function Engine() {
  const { hover } = useIsoHover()
  const a = useClock(hover ? 1.4 : 0.6)
  const CX = 30, CY = 20, R = 15
  /* the four kinds of work riding the turntable, drawn back to front */
  const work = [0, 1, 2, 3].map((k) => { const t = a + (k * Math.PI) / 2; return { k, x: CX + Math.cos(t) * R, y: CY + Math.sin(t) * R } }).sort((p, q) => p.x + p.y - (q.x + q.y))
  const piece = (k: number, x: number, y: number) => {
    const z = 4
    if (k === 0) return <g key={k}><Box x={x - 2.2} y={y - 1} z={z} w={4.4} d={2} h={10} /><Line p={[[x - 1.3, y + 1, z + 2.4], [x + 1.3, y + 1, z + 2.4], [x + 1.3, y + 1, z + 5], [x - 1.3, y + 1, z + 5]]} close tone="accent" fill={tint(28)} /></g>
    if (k === 1) return <g key={k}><Box x={x - 5} y={y - 1} z={z} w={10} d={2} h={8} /><Line p={[[x - 4.4, y + 1, z + 6]  , [x + 4.4, y + 1, z + 6]]} tone="mid" /><Line p={[[x - 3.4, y + 1, z + 1.6], [x + 0.2, y + 1, z + 1.6], [x + 0.2, y + 1, z + 4], [x - 3.4, y + 1, z + 4]]} close tone="accent" fill={tint(30)} /></g>
    if (k === 2) return <Box key={k} x={x - 3.4} y={y - 3.4} z={z} w={6.8} d={6.8} h={6.8} tone="accent" top={tint(36)} side={tint(11)} />
    return <g key={k}><Box x={x - 5} y={y - 0.8} z={z} w={10} d={1.6} h={6.6} />{[0, 1, 2].map((i) => <Line key={i} p={[[x - 3.6 + i * 2.6, y + 0.8, z + 1.4], [x - 3.6 + i * 2.6, y + 0.8, z + 2.8 + i * 1.1]]} tone={i === 2 ? 'accent' : 'mid'} />)}</g>
  }
  const belt = (k: number) => ((a * 9 + k * 14) % 42)
  return (
    <>
      {/* inbox tray, with requests dropping in */}
      <Box x={-17} y={3} w={16} d={14} h={3} />
      {[0, 1].map((k) => (
        <motion.g key={k} animate={{ y: [-12, 0, 0, 0], opacity: [0, 1, 1, 0] }} transition={{ ...loop(3.4, k * 1.7), times: [0, 0.22, 0.7, 1], ease: 'easeOut' }}>
          <Plane x={-14} y={6} z={3.2} w={10} d={8} tone={k ? 'edge' : 'accent'} fill={k ? undefined : tint(22)} />
        </motion.g>
      ))}
      <Line p={[[0, 10, 0], [CX - R - 6, CY - 4, 0]]} tone="mid" dash="2 3" />
      {/* the turntable */}
      <Cylinder x={CX} y={CY} r={R + 6} h={2.6} />
      {Array.from({ length: 16 }, (_, i) => { const t = a + (i * Math.PI) / 8; return <Line key={i} p={[[CX + Math.cos(t) * (R + 3.6), CY + Math.sin(t) * (R + 3.6), 2.7], [CX + Math.cos(t) * (R + 5), CY + Math.sin(t) * (R + 5), 2.7]]} tone="mid" /> })}
      <Line p={ring(CX, CY, 2.7, R, 'z', 48)} close tone="mid" dash="1.5 3" />
      {/* pieces behind the hub, the hub, then pieces in front */}
      {work.filter((w) => w.x + w.y < CX + CY).map((w) => piece(w.k, w.x, w.y))}
      <Cylinder x={CX} y={CY} z={2.6} r={3.6} h={14} /><Cylinder x={CX} y={CY} z={16.6} r={6.8} h={2} top={tint(20)} />
      <Line p={[[CX, CY, 18.7], [CX + Math.cos(a * 3) * 4.6, CY + Math.sin(a * 3) * 4.6, 18.7]]} tone="edge" />
      <Line p={[[CX, CY, 18.7], [CX + Math.cos(a * 0.25) * 3.2, CY + Math.sin(a * 0.25) * 3.2, 18.7]]} tone="accent" />
      {work.filter((w) => w.x + w.y >= CX + CY).map((w) => piece(w.k, w.x, w.y))}
      {/* finished work rides off to the right */}
      <Line p={[[CX + R + 6, CY + 7, 0], [53, 34, 0]]} tone="mid" dash="2 3" />
      <Box x={52} y={29} w={36} d={10} h={2} />
      {[0, 1, 2].map((k) => { const x = 53 + belt(k); return x < 83 ? <Box key={k} x={x} y={31.5} z={2} w={5} d={5} h={4} tone={k === 0 ? 'accent' : 'edge'} top={k === 0 ? tint(34) : undefined} /> : null })}
      {[0, 1, 2].map((k) => <Box key={k} x={90} y={29.5} z={k * 3} w={9} d={9} h={3} tone={k === 2 ? 'accent' : 'edge'} top={k === 2 ? tint(28) : undefined} />)}
    </>
  )
}

/* ============================== SERVICES (wide) ============================== */
const pulse = (from: V3, to: V3, dur: number, delay = 0) => {
  const [x0, y0] = sp(from), [x1, y1] = sp(to)
  return <motion.circle r={1.5} fill="var(--accent, var(--orange))" cx={x0} cy={y0} animate={{ x: [0, x1 - x0], y: [0, y1 - y0], opacity: [0, 1, 1, 0] }} transition={{ ...loop(dur, delay, 'linear'), times: [0, 0.1, 0.9, 1] }} />
}
const BARS_UI = [10, 18, 14, 26, 20, 32]

/** Product UI/UX: a desktop dashboard, a phone and floating components,
 *  with a cursor working across them. Drawn wide to fill a big tile. */
export function ProductUI(p: FigProps) {
  return <F label="A desktop dashboard, a phone app and floating UI components being designed" ratio={1.55} pad={0.03} {...p}><ProductParts /></F>
}
function ProductParts() {
  const { hover } = useIsoHover()
  const float = (k: number) => ({ y: hover ? -7 - k * 1.5 : 0 })
  return (
    <>
      <Box x={0} y={0} w={170} d={60} h={3} r={7} />
      {/* monitor */}
      <Box x={22} y={26} z={3} w={26} d={12} h={1.5} r={3} />
      <Box x={31} y={29} z={4.5} w={8} d={3} h={11} />
      <Box x={2} y={30} z={15} w={70} d={2.4} h={44} r={1.2} />
      <g>
        <Line p={[[3, 32.4, 54], [71, 32.4, 54]]} tone="lo" /><Line p={[[16, 32.4, 16], [16, 32.4, 54]]} tone="lo" />
        {[0, 1, 2].map((i) => <Ring key={i} c={[5.6 + i * 3, 32.4, 56.6]} r={0.8} plane="y" tone="mid" />)}
        {[49, 45, 41, 37].map((z, i) => <Line key={z} p={[[6, 32.4, z], [i % 2 ? 11 : 13, 32.4, z]]} tone={i === 1 ? 'accent' : 'mid'} />)}
        {BARS_UI.map((h, i) => (
          <motion.g key={i} style={{ originY: 1 }} animate={{ scaleY: hover ? [1, 1.16, 1] : 1 }} transition={{ duration: 0.7, delay: i * 0.05, ease: 'easeInOut' }}>
            <Line p={[[22 + i * 8, 32.4, 19], [27 + i * 8, 32.4, 19], [27 + i * 8, 32.4, 19 + h * 0.7], [22 + i * 8, 32.4, 19 + h * 0.7]]} close soften={1} tone={i === 5 ? 'accent' : 'mid'} fill={i === 5 ? tint(34) : undefined} />
          </motion.g>
        ))}
        <Draw d={path3([[20, 32.4, 45], [32, 32.4, 48], [44, 32.4, 44.5], [56, 32.4, 50], [68, 32.4, 49]])} tone="edge" w={1.2} animate={[0, 1, 1]} transition={{ ...loop(6), times: [0, 0.4, 1] }} />
      </g>
      {/* phone, with its app on it */}
      <Box x={86} y={36} z={3} w={19} d={3} h={38} r={1.4} />
      <Line p={[[93, 39, 38.4], [98, 39, 38.4]]} tone="mid" />
      {[33, 29.4, 26].map((z, i) => <Line key={z} p={[[89, 39, z], [i === 0 ? 101 : 98 - i * 3, 39, z]]} tone={i === 0 ? 'edge' : 'mid'} />)}
      <Line p={[[89, 39, 13], [102, 39, 13], [102, 39, 22], [89, 39, 22]]} close soften={1.4} tone="accent" fill={tint(26)} />
      <Line p={[[89, 39, 6.4], [102, 39, 6.4], [102, 39, 10], [89, 39, 10]]} close soften={1.4} tone="mid" />
      {/* floating components: they come off the desk to meet you */}
      <motion.g animate={float(2)} transition={answer}><motion.g animate={{ y: [0, -4, 0] }} transition={loop(4)}>
        <Box x={118} y={4} z={30} w={40} d={26} h={1.5} r={4} />
        <Line p={[[123, 10, 31.5], [148, 10, 31.5]]} tone="mid" /><Line p={[[123, 15, 31.5], [140, 15, 31.5]]} tone="lo" />
        <Box x={139} y={20} z={31.5} w={15} d={6.6} h={1.5} tone="accent" top={tint(34)} r={3} />
      </motion.g></motion.g>
      <motion.g animate={float(1)} transition={{ ...answer, delay: 0.04 }}><motion.g animate={{ y: [0, -3, 0] }} transition={loop(3.4, 0.5)}>
        <Box x={122} y={39} z={14} w={26} d={11} h={2} r={5} />
        <motion.g animate={{ x: [0, ax(-13).x, ax(-13).x, 0], y: [0, ax(-13).y, ax(-13).y, 0] }} transition={{ ...loop(5), times: [0, 0.12, 0.6, 0.72] }}><Cylinder x={142} y={44.5} z={16} r={3.4} h={1} top={tint(20)} /></motion.g>
      </motion.g></motion.g>
      <motion.g animate={float(0)} transition={{ ...answer, delay: 0.08 }}><motion.g animate={{ y: [0, -2.5, 0] }} transition={loop(3.8, 1)}><Box x={152} y={43} z={8} w={10} d={10} h={2} /></motion.g></motion.g>
      {/* cursor */}
      <motion.g animate={track([[60, 32, 40], [100, 39, 26], [150, 24, 36], [140, 44, 20], [60, 32, 40]])} transition={{ ...loop(9), times: [0, 0.25, 0.5, 0.75, 1] }}>
        <path transform={`translate(${sp([60, 32, 40]).join(',')})`} d="M0 0L3.4 10.2L5.1 6.4L9 5.2Z" fill="var(--hairline-hi)" stroke="var(--hairline-plate)" strokeWidth={0.7} strokeLinejoin="round" />
      </motion.g>
    </>
  )
}

/** AI-ready design system: tokens and components feed an AI chip, which
 *  turns them into new on-brand screens. Wide, to fill a big tile. */
export function DesignSystem(p: FigProps) {
  return <F label="Design tokens and components flow into an AI chip that produces new on-brand screens" ratio={1.55} pad={0.03} {...p}><SystemParts /></F>
}
function SystemParts() {
  const { hover } = useIsoHover()
  return (
    <>
      <Box x={0} y={0} w={176} d={60} h={3} r={7} />
      {/* tokens */}
      {[0, 1, 2, 3, 4].map((i) => <Lift key={i} by={5}><motion.g animate={{ y: hover ? [0, -5, 0] : 0 }} transition={{ duration: 0.6, delay: i * 0.07 }}><Box x={6} y={5 + i * 10} z={3} w={14} d={7} h={3 + i * 1.6} tone={i === 2 ? 'accent' : 'edge'} top={i === 2 ? tint(38) : undefined} side={i === 2 ? tint(11) : undefined} /></motion.g></Lift>)}
      {/* components */}
      <Lift by={4}><Box x={32} y={6} z={3} w={30} d={20} h={1.5} r={3} /><Line p={[[36, 11, 4.5], [56, 11, 4.5]]} tone="mid" /><Line p={[[36, 15, 4.5], [50, 15, 4.5]]} tone="lo" /></Lift>
      <Lift by={4}><Box x={32} y={32} z={3} w={22} d={8} h={2.5} r={3.4} /></Lift>
      <Plane x={58} y={32} z={3.05} w={22} d={8} tone="mid" />
      <Lift by={4}><Cylinder x={70} y={14} z={3} r={4} h={2} /></Lift>
      {[0, 1].map((i) => <Lift key={i} by={4}><Box x={36 + i * 10} y={46} z={3} w={6.4} d={6.4} h={1.6} /></Lift>)}
      {/* links into the chip */}
      {([[20, 25, 5], [62, 16, 4], [54, 36, 5]] as V3[]).map((f, i) => <g key={i}><Line p={[f, [94, 28, 5]]} tone="mid" dash="2 3" />{pulse(f, [94, 28, 5], hover ? 1.3 : 2.4, i * 0.6)}</g>)}
      {/* AI chip */}
      {[0, 1, 2].map((k) => <Line key={k} p={[[97 + k * 6, 20, 4], [97 + k * 6, 15, 4]]} tone="mid" />)}
      <Box x={94} y={20} z={3} w={18} d={18} h={7} r={3.4} />
      {[0, 1, 2].map((k) => <Line key={k} p={[[97 + k * 6, 38, 4], [97 + k * 6, 43, 4]]} tone="mid" />)}
      <motion.g animate={{ opacity: hover ? 1 : [0.55, 1, 0.55] }} transition={hover ? { duration: 0.2 } : loop(2.4)}><Ring c={[103, 29, 10]} r={4.8} tone="accent" fill={tint(34)} /></motion.g>
      {/* generated screens */}
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <Line p={[[112, 29, 4], [124 + i * 14, 14 + i * 12, 4]]} tone="mid" dash="2 3" />
          <motion.g animate={{ opacity: [0, 1, 1, 0], y: [7, 0, 0, 0] }} transition={{ ...loop(5.6, i * 0.7), times: [0, 0.12, 0.88, 1], ease: 'easeOut' }}><Lift by={4}>
            <Box x={124 + i * 14} y={12 + i * 12} z={3} w={30} d={2} h={24} r={1} />
            <Line p={[[125 + i * 14, 14 + i * 12, 23.6], [153 + i * 14, 14 + i * 12, 23.6]]} tone="lo" />
            <Line p={[[128 + i * 14, 14 + i * 12, 19], [147 + i * 14, 14 + i * 12, 19]]} tone="mid" /><Line p={[[128 + i * 14, 14 + i * 12, 15.6], [140 + i * 14, 14 + i * 12, 15.6]]} tone="lo" />
            <Line p={[[128 + i * 14, 14 + i * 12, 7], [138 + i * 14, 14 + i * 12, 7], [138 + i * 14, 14 + i * 12, 11.4], [128 + i * 14, 14 + i * 12, 11.4]]} close soften={1.2} tone={i === 1 ? 'accent' : 'mid'} fill={i === 1 ? tint(30) : undefined} />
          </Lift></motion.g>
        </g>
      ))}
    </>
  )
}
