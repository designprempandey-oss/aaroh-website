import * as React from 'react'
import { motion, useMotionValue, useSpring } from 'motion/react'
import { Box, GrowBox, Plane, Line, Ring, Cylinder, Turn, Draw, Seen, useTick, iso, path3, ring, tint, type V3 } from '@/components/iso'
import { useCalm } from '@/lib/calm'
import { sfx } from '@/lib/sfx'
import { cn } from '@/lib/utils'

/* ==========================================================================
   The studio line, under the footer. Seven rooms in a row and one belt that
   wraps round the front of each: a letter comes in on the left, and by the
   time it leaves on the right it has been read, drawn, built, launched and
   grown. Click anywhere and another piece of work drops onto the belt.

   Every room is a 72 × 72 tile, drawn from its own back corner, so a room only
   has to know about itself. The belt runs along the two front edges.
   ========================================================================== */
const T = 72, ROOMS = 7, MID = 3
const px = (p: V3) => iso(...p)
const loop = (duration: number, delay = 0, ease: 'easeInOut' | 'linear' | 'easeOut' = 'easeInOut') => ({ duration, delay, repeat: Infinity, ease })
const W = 'white'
const thin = { fill: 'none', strokeWidth: 1, vectorEffect: 'non-scaling-stroke' as const, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
const EDGE = 'var(--hairline-edge)', MIDL = 'var(--hairline-mid)', LOW = 'var(--hairline-lo)', PLATE = 'var(--hairline-plate)'
const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const io = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)

const Floor = () => <Box x={3} y={3} z={-1.6} w={60} d={60} h={1.6} tone="mid" r={7} />
/** a tree: one round crown on a stem, moving in the same wind as the others */
const Tree = ({ x, y, s = 1, k = 0 }: { x: number; y: number; s?: number; k?: number }) => {
  const [a, b] = px([x, y, 0])
  return <Turn at={[x, y, 0]} from={-2.2} to={2.2} dur={4.6} delay={k * 0.4}><path d={`M${a} ${b}V${b - 13 * s}`} {...thin} stroke={MIDL} /><ellipse cx={a} cy={b - 15 * s} rx={6.4 * s} ry={7.6 * s} {...thin} fill={PLATE} stroke={EDGE} /><path d={`M${a + 2.4 * s} ${b - 20 * s}Q${a + 4.4 * s} ${b - 17 * s} ${a + 4 * s} ${b - 13 * s}M${a} ${b - 9 * s}V${b - 15 * s}M${a} ${b - 12 * s}L${a - 2.6 * s} ${b - 14.6 * s}`} {...thin} stroke={LOW} /></Turn>
}
const Lamp = ({ x, y, k = 0 }: { x: number; y: number; k?: number }) => { const [a, b] = px([x, y, 0]); return <g><path d={`M${a} ${b}V${b - 21}Q${a} ${b - 24} ${a - 3} ${b - 24}H${a - 6}`} {...thin} stroke={MIDL} /><motion.g animate={{ opacity: [0.45, 1, 0.45] }} transition={loop(3.4, k * 0.6)}><path d={`M${a - 3.4} ${b - 23.4}H${a - 10.6}L${a - 9} ${b - 20.6}H${a - 5}Z`} {...thin} fill={W} stroke={W} /></motion.g></g> }

/* ---------------------------------------------------------------- rooms */
/** Brief: letters fly into the box, and a call is on */
function Brief() {
  const [sx, sy] = px([27, 29, 24])
  return (
    <>
      <Floor />
      <Box x={24} y={20} w={5} d={5} h={13} tone="mid" />
      <Box x={14} y={14} z={13} w={26} d={16} h={17} r={4} top={tint(12)} />
      <Line p={[[19, 30, 24.4], [35, 30, 24.4]]} tone="edge" /><Line p={[[19, 30, 18], [28, 30, 18]]} tone="lo" />
      <Turn at={[40, 20, 19]} keys={[[0, 0], [0.24, 0], [0.32, -86], [0.8, -86], [0.9, 0], [1, 0]]} dur={4.2}><Line p={[[40, 20, 19], [40, 29, 19]]} tone="edge" /><Line p={[[40, 25, 19], [40, 29, 19], [40, 29, 23], [40, 25, 23]]} close tone="accent" fill={tint(70)} soften={0.6} /></Turn>
      {[0, 1, 2].map((k) => (
        <motion.g key={k} animate={{ x: [-74, -34, 0], y: [-22, -50, 0], rotate: [-26, 6, 0], opacity: [0, 1, 1], scale: [0.9, 1, 0.62] }} transition={{ duration: 2.4, delay: k * 1.4, repeat: Infinity, repeatDelay: 1.8, times: [0, 0.55, 1], ease: ['easeOut', 'easeIn'] }} style={{ transformBox: 'fill-box', transformOrigin: '50% 50%' }}>
          <path d={`M${sx - 7} ${sy - 9}h14v9h-14z`} {...thin} fill={PLATE} stroke={EDGE} /><path d={`M${sx - 7} ${sy - 9}l7 5.4 7-5.4`} {...thin} stroke={MIDL} />
        </motion.g>
      ))}
      <motion.g animate={{ y: [0, -3, 0] }} transition={loop(3.2)}>
        <Box x={42} y={36} z={16} w={20} d={2.6} h={14} r={1.3} tone="edge" /><Line p={[[46, 38.6, 16], [46, 38.6, 11.4], [50.4, 38.6, 16]]} tone="edge" fill={PLATE} />
        {[0, 1, 2].map((k) => <motion.g key={k} animate={{ opacity: [0.25, 1, 0.25, 0.25] }} transition={{ ...loop(1.8, k * 0.16), times: [0, 0.2, 0.42, 1] }}><Ring c={[47 + k * 5, 38.7, 23]} r={1.35} plane="y" tone="hi" fill={W} /></motion.g>)}
      </motion.g>
      <Box x={10} y={44} w={12} d={12} h={2} /><Box x={11} y={45} z={2} w={11} d={11} h={2} />
    </>
  )
}
/** Research: an observatory that keeps looking */
function Research() {
  const [cx, cy] = px([30, 28, 17]), stars: [number, number, number][] = [[-44, -30, 0], [-28, -46, 1], [-6, -40, 2], [36, -44, 3], [48, -26, 4]]
  return (
    <>
      <Floor />
      {/* what it sees */}
      <Draw d={`M${stars.slice(0, 3).map(([x, y]) => `${cx + x} ${cy + y}`).join('L')}`} tone="mid" w={1} animate={[0, 1, 1, 0]} transition={{ ...loop(7), times: [0, 0.3, 0.85, 1] }} />
      {stars.map(([x, y, k]) => <motion.path key={k} d={`M${cx + x} ${cy + y - 3}Q${cx + x} ${cy + y} ${cx + x + 3} ${cy + y}Q${cx + x} ${cy + y} ${cx + x} ${cy + y + 3}Q${cx + x} ${cy + y} ${cx + x - 3} ${cy + y}Q${cx + x} ${cy + y} ${cx + x} ${cy + y - 3}Z`} fill={W} animate={{ opacity: [0.25, 1, 0.25], scale: [0.7, 1.1, 0.7] }} transition={loop(2.6, k * 0.5)} style={{ transformBox: 'fill-box', transformOrigin: '50% 50%' }} />)}
      <Cylinder x={30} y={28} r={19} h={3} tone="mid" /><Cylinder x={30} y={28} z={3} r={16} h={14} />
      {[-9, 0, 9].map((k, i) => <motion.path key={k} d={`M${cx + k - 2} ${cy + 15.4 + (i === 1 ? 1.4 : 0)}v-5.4a2 2 0 0 1 4 0v5.4z`} {...thin} stroke={MIDL} style={{ fill: W }} animate={{ fillOpacity: [0.1, 0.75, 0.1] }} transition={loop(3, i * 0.7)} />)}
      <Turn at={[30, 28, 26]} from={-9} to={13} dur={7}>
        <g transform={`translate(${cx} ${cy - 9}) rotate(-34)`}><rect x={6} y={-5} width={25} height={10} rx={2} {...thin} fill={PLATE} stroke={EDGE} /><rect x={29} y={-6.6} width={5} height={13.2} rx={2} {...thin} fill={tint(40)} stroke={EDGE} /><path d="M20 -5V5" {...thin} stroke={MIDL} /></g>
      </Turn>
      <path d={`M${cx - 18.6} ${cy}C${cx - 18.6} ${cy - 27} ${cx + 18.6} ${cy - 27} ${cx + 18.6} ${cy}A19.6 11.3 0 0 1 ${cx - 18.6} ${cy}Z`} {...thin} fill={PLATE} stroke={EDGE} />
      <path d={`M${cx - 4} ${cy + 11}C${cx - 6} ${cy - 6} ${cx - 2} ${cy - 17} ${cx + 5} ${cy - 20}M${cx + 5} ${cy + 11}C${cx + 6} ${cy - 4} ${cx + 9} ${cy - 13} ${cx + 11} ${cy - 16}`} {...thin} stroke={MIDL} />
      {[0, 1, 2].map((k) => <Box key={k} x={46 + k * 0.8} y={46 - k * 0.6} z={k * 2.2} w={13} d={10} h={2.2} tone={k === 2 ? 'edge' : 'mid'} top={k === 2 ? tint(30) : undefined} />)}
    </>
  )
}
/** Design: the layout goes up on the wall, the pen draws the mark on the floor */
const MARK: V3[] = [[13, 53, 1.2], [26, 31, 1.2], [39, 53, 1.2], [33.6, 44, 1.2], [18.4, 44, 1.2]]
function Design() {
  const t = MARK.map((p) => px(p)), [ox, oy] = t[0]
  const len = t.slice(1).map((q, i) => Math.hypot(q[0] - t[i][0], q[1] - t[i][1])), sum = len.reduce((a, b) => a + b, 0), END = 0.6
  const times = [0, ...len.map((_, i) => (len.slice(0, i + 1).reduce((a, b) => a + b, 0) / sum) * END), 0.7, 0.93, 1]
  const spots = [[12, 38, 26, 7], [12, 14, 16, 18], [33, 15, 14, 5.4]]
  const box = (i: number, k: 0 | 1 | 2 | 3) => { const [x, z, w, h] = spots[i]; return px(([[x, 10.6, z + h], [x + w, 10.6, z + h], [x + w, 10.6, z], [x, 10.6, z]] as V3[])[k]) }
  const poly = (i: number) => `M${[0, 1, 2, 3].map((k) => box(i, k as 0).map((n) => n.toFixed(2)).join(' ')).join('L')}Z`
  return (
    <>
      <Floor />
      <Box x={24} y={6} w={14} d={8} h={1.6} tone="mid" /><Box x={8} y={8} z={4} w={46} d={2.6} h={46} r={1.3} />
      <Line p={[[8.6, 10.6, 45.4], [53.4, 10.6, 45.4]]} tone="lo" />{[0, 1, 2].map((k) => <Ring key={k} c={[11 + k * 2.6, 10.6, 47.6]} r={0.8} plane="y" tone="mid" />)}
      <Line p={[[14, 10.6, 42.4], [36, 10.6, 42.4]]} tone="hi" /><Line p={[[14, 10.6, 39.8], [30, 10.6, 39.8]]} tone="hi" />
      <Line p={[[12, 10.6, 14], [28, 10.6, 14], [28, 10.6, 32], [12, 10.6, 32]]} close soften={1.6} tone="mid" /><Line p={[[13, 10.6, 16], [18, 10.6, 24], [21, 10.6, 20], [24, 10.6, 26], [27.4, 10.6, 18]]} tone="mid" />
      {[30, 27.4, 24.8].map((z, k) => <Line key={z} p={[[33, 10.6, z], [48 - k * 3, 10.6, z]]} tone="mid" />)}<Line p={[[33, 10.6, 15], [47, 10.6, 15], [47, 10.6, 20.4], [33, 10.6, 20.4]]} close soften={1.6} tone="accent" fill={tint(80)} />
      {/* one selection, visiting each part */}
      <motion.path initial={{ d: poly(0) }} animate={{ d: [poly(0), poly(0), poly(1), poly(1), poly(2), poly(2), poly(0)] }} transition={{ ...loop(7.2), times: [0, 0.24, 0.33, 0.57, 0.66, 0.9, 1] }} {...thin} stroke={W} strokeWidth={1.6} />
      <motion.g animate={{ x: [box(0, 2)[0], box(0, 2)[0], box(1, 2)[0], box(1, 2)[0], box(2, 2)[0], box(2, 2)[0], box(0, 2)[0]], y: [box(0, 2)[1], box(0, 2)[1], box(1, 2)[1], box(1, 2)[1], box(2, 2)[1], box(2, 2)[1], box(0, 2)[1]] }} transition={{ ...loop(7.2, 0.05), times: [0, 0.24, 0.33, 0.57, 0.66, 0.9, 1] }}><path d="M0 0L2.7 7.8L4.1 4.9L7.2 4.1Z" fill={W} stroke={PLATE} strokeWidth={0.6} strokeLinejoin="round" /></motion.g>
      {/* the sheet and the pen */}
      <Box x={8} y={27} w={36} d={31} h={1.2} r={3} />
      <motion.g animate={{ opacity: [1, 1, 0, 0] }} transition={{ ...loop(5), times: [0, 0.91, 0.97, 1] }}><Draw d={path3(MARK)} w={2.4} animate={[0, ...times.slice(1, 5).map((v) => v / END), 1]} transition={{ ...loop(5, 0, 'linear'), times: [...times.slice(0, 5), 1] }} /></motion.g>
      <motion.g animate={{ x: [...t.map(([x]) => x - ox), t[4][0] - ox + 10, t[4][0] - ox + 10, 0], y: [...t.map(([, y]) => y - oy), t[4][1] - oy - 14, t[4][1] - oy - 14, 0] }} transition={{ ...loop(5), times, ease: ['linear', 'linear', 'linear', 'linear', 'easeOut', 'linear', 'easeInOut'] }}>
        <g transform={`translate(${ox} ${oy}) rotate(30)`}><path d="M0 0L-3.2 -8.4V-39Q-3.2 -42 0 -42T3.2 -39V-8.4Z" {...thin} fill={PLATE} stroke={EDGE} /><path d="M-3.2 -8.4H3.2M-3.2 -35H3.2" {...thin} stroke={MIDL} /><path d="M0 0L-1.3 -3.4H1.3ZM-3.2 -35V-39Q-3.2 -42 0 -42T3.2 -39V-35Z" fill={W} /></g>
      </motion.g>
      {[0, 1, 2].map((k) => <Cylinder key={k} x={53} y={28 + k * 11} r={3.6} h={5 + k * 1.4} top={tint(30 + k * 28)} />)}
    </>
  )
}
/** Build: a crane picks blocks from one side and stacks them on the other */
const gearPath = (cx: number, cy: number, cz: number, r: number, n: number, a: number) => path3(Array.from({ length: n }, (_, i) => { const s = (Math.PI * 2) / n, t = a + i * s; return ([[r, 0], [r + 2.2, 0.16], [r + 2.2, 0.42], [r, 0.58]] as const).map(([q, o]) => [cx + Math.cos(t + o * s) * q, cy, cz + Math.sin(t + o * s) * q] as V3) }).flat(), true)
function Gear({ c, r, n, speed, a = 0 }: { c: V3; r: number; n: number; speed: number; a?: number }) {
  const f = React.useRef<SVGPathElement>(null), b = React.useRef<SVGPathElement>(null)
  useTick((t) => { const an = a + (t / 1000) * speed; f.current?.setAttribute('d', gearPath(c[0], c[1], c[2], r, n, an)); b.current?.setAttribute('d', gearPath(c[0], c[1] - 2.4, c[2], r, n, an)) })
  return <g><path ref={b} {...thin} fill={PLATE} stroke={MIDL} /><path ref={f} {...thin} fill={PLATE} stroke={EDGE} /><Ring c={c} r={r * 0.42} plane="y" tone="mid" /></g>
}
function Build() {
  const trolley = React.useRef<SVGGElement>(null), cable = React.useRef<SVGPathElement>(null), load = React.useRef<SVGGElement>(null), stack = React.useRef<(SVGGElement | null)[]>([])
  useTick((t) => {
    /* three loads, then the finished piece slides away and the next one starts */
    const L = 3.1, q = (t / 1000) % (L * 3 + 1.8), k = Math.min(2, Math.floor(q / L)), u = cl((q - k * L) / L), busy = q < L * 3
    const seg = (a: number, b: number) => io(cl((u - a) / (b - a)))
    const x = busy ? 15 + 31 * (seg(0.3, 0.55) - seg(0.8, 1)) : 15, top = 30, floor = 9, put = 9 + k * 9
    const z = !busy ? top : u < 0.42 ? floor + (top - floor) * (1 - seg(0.02, 0.1) + seg(0.16, 0.3)) : top - (top - put) * (seg(0.56, 0.68) - seg(0.72, 0.8))
    const on = busy && u > 0.13 && u < 0.7, [dx, dy] = px([x - 15, 0, 0])
    trolley.current?.setAttribute('transform', `translate(${dx.toFixed(2)} ${dy.toFixed(2)})`)
    const [a, b] = px([19.5, 21, 39]), [, e] = px([19.5, 21, z]); cable.current?.setAttribute('d', `M${a} ${b}V${e.toFixed(2)}M${a - 3.4} ${(e + 2.6).toFixed(2)}L${a} ${e.toFixed(2)}L${a + 3.4} ${(e + 2.6).toFixed(2)}`)
    load.current?.setAttribute('transform', `translate(0 ${(-(z - floor)).toFixed(2)})`); load.current?.setAttribute('opacity', on ? '1' : '0')
    stack.current.forEach((g, i) => { const there = busy ? i < k || (i === k && u >= 0.7) : true, w = busy ? 0 : cl((q - L * 3 - 0.5) / 1.1), [mx, my] = px([0, io(w) * 30, 0]); g?.setAttribute('opacity', there ? String(1 - cl((w - 0.6) / 0.4)) : '0'); g?.setAttribute('transform', `translate(${mx.toFixed(2)} ${my.toFixed(2)})`) })
  })
  return (
    <>
      <Floor />
      <Box x={5} y={19} w={4} d={4} h={42} /><Box x={58} y={19} w={4} d={4} h={42} />
      {[0, 1, 2].map((k) => <Line key={k} p={[[5, 23, 6 + k * 12], [9, 23, 12 + k * 12]]} tone="lo" />)}{[0, 1, 2].map((k) => <Line key={k} p={[[58, 23, 6 + k * 12], [62, 23, 12 + k * 12]]} tone="lo" />)}
      <Box x={2} y={18.4} z={42} w={63} d={5.2} h={5} r={1.6} top={tint(14)} />
      {[0, 1, 2].map((k) => <g key={k} ref={(e) => { stack.current[k] = e }} opacity={0}><Box x={45} y={16} z={k * 9} w={11} d={11} h={9} top={k === 2 ? tint(60) : undefined} side={k === 2 ? tint(16) : undefined} /></g>)}
      <Box x={14} y={16} w={11} d={11} h={9} tone="mid" />
      <g ref={trolley}><Box x={15} y={17.4} z={38.6} w={9} d={7.4} h={3.4} /><path ref={cable} {...thin} stroke={EDGE} /><g ref={load}><Box x={14} y={16} w={11} d={11} h={9} top={tint(26)} /></g></g>
      {/* the works: two gears that mesh and drive the belt */}
      <Box x={9} y={40} w={34} d={13} h={15} r={3} />
      <Gear c={[19, 53.4, 8]} r={6} n={10} speed={0.9} /><Gear c={[33.4, 53.4, 7.4]} r={4.2} n={7} speed={-1.286} a={0.2} />
      <Cylinder x={52} y={48} r={5} h={12} top={tint(30)} /><motion.g animate={{ y: [0, -12], opacity: [0, 0.9, 0], scale: [0.6, 1.5] }} transition={loop(2.6, 0, 'easeOut')} style={{ transformBox: 'fill-box', transformOrigin: '50% 50%' }}><Ring c={[52, 48, 15]} r={2.6} tone="mid" fill="none" /></motion.g>
    </>
  )
}
/** Launch: count down, go, and the next one is already on the pad */
function Launch() {
  const [x, y] = px([34, 34, 4]), TT = 8, times = [0, 0.3, 0.36, 0.6, 0.72, 0.721, 0.86, 1]
  return (
    <>
      <Floor />
      <Box x={9} y={14} w={7} d={7} h={54} r={1.4} />{[0, 1, 2, 3, 4].map((k) => <Line key={k} p={[[10, 21, 4 + k * 10], [15.4, 21, 12 + k * 10], [15.4, 21, 4 + k * 10], [10, 21, 12 + k * 10]]} tone="lo" />)}
      <motion.g animate={{ opacity: [1, 0.2, 1] }} transition={loop(1.2)}><Ring c={[12.5, 17.5, 56.4]} r={1.5} tone="hi" fill={W} /></motion.g>
      <Cylinder x={34} y={34} r={19} h={2} tone="mid" /><Cylinder x={34} y={34} z={2} r={12} h={2} />
      <Turn at={[16, 19, 34]} keys={[[0, 0], [0.24, 0], [0.31, -58], [0.8, -58], [0.92, 0], [1, 0]]} dur={TT}><path d={`M${px([16, 19, 34]).join(' ')}L${x - 7} ${y - 22}`} {...thin} stroke={EDGE} strokeWidth={2.4} /></Turn>
      {[[-1, 3.4], [1, 3], [-1.9, 2.6], [1.8, 3.2], [-0.4, 4], [0.7, 2.4], [-2.6, 1.8], [2.6, 2]].map(([d, r], k) => <motion.circle key={k} cx={x} cy={y + 3 + (k % 3)} r={r} {...thin} fill={PLATE} stroke={EDGE} animate={{ x: [0, 0, d * 9, d * 12, d * 12.6], y: [0, 0, 1, -1.6, -2.4], scale: [0, 0, 1.3, 1, 0] }} transition={{ ...loop(TT), times: [0, 0.3 + k * 0.007, 0.4 + k * 0.004, 0.5, 0.56 + k * 0.004], ease: 'easeOut' }} style={{ transformBox: 'fill-box', transformOrigin: '50% 50%' }} />)}
      <motion.g animate={{ y: [0, 0, 1.6, -230, -230, 9, 0, 0], opacity: [1, 1, 1, 1, 0, 0, 1, 1] }} transition={{ ...loop(TT), times, ease: ['linear', 'easeOut', [0.6, 0, 0.9, 0.4], 'linear', 'linear', 'easeOut', 'linear'] }}>
        <g transform={`translate(${x} ${y - 5})`}>
          <motion.path d="M-3.8 3C-4.6 9 -1.6 12 0 17C1.6 12 4.6 9 3.8 3Z" fill={W} animate={{ opacity: [0, 0, 1, 1, 0, 0] }} transition={{ ...loop(TT), times: [0, 0.29, 0.31, 0.6, 0.62, 1] }} />
          <path d="M-7.6 -11C-13 -6 -13.6 1 -13 6L-6.6 0ZM7.6 -11C13 -6 13.6 1 13 6L6.6 0Z" {...thin} fill={tint(34)} stroke={EDGE} />
          <path d="M-6.8 0C-9.6 -14 -8 -32 0 -43C8 -32 9.6 -14 6.8 0Z" {...thin} fill={PLATE} stroke={EDGE} /><path d="M-6 -30.6C-2.4 -28.4 2.4 -28.4 6 -30.6M-7.4 -6C-3 -4 3 -4 7.4 -6M0 -6V4" {...thin} stroke={MIDL} />
          <circle cy={-20} r={3.6} {...thin} fill={tint(60)} stroke={EDGE} /><path d="M-4.6 0V3H4.6V0" {...thin} fill={PLATE} stroke={EDGE} />
        </g>
      </motion.g>
      <Box x={46} y={50} w={13} d={8} h={8} top={tint(20)} /><Line p={[[49, 58, 5.4], [53, 58, 5.4]]} tone="hi" /><motion.g animate={{ opacity: [0.2, 1, 0.2] }} transition={loop(0.9)}><Ring c={[56, 58, 5.4]} r={0.9} plane="y" tone="hi" fill={W} /></motion.g>
    </>
  )
}
/** Grow: bars that keep climbing, and a flag on the highest */
function Grow() {
  const N = [10, 17, 25, 34, 45], h = (k: number) => (t: number) => { const q = (((t - k * 0.16) % 6.4) + 6.4) % 6.4, u = q < 1.5 ? io(q / 1.5) : q > 5.4 ? 1 - io((q - 5.4) / 1) : 1; return N[k] * (0.34 + 0.66 * u) + Math.sin(t * 1.6 + k) * 0.4 }
  return (
    <>
      <Floor />
      {N.map((_, k) => <GrowBox key={k} x={6 + k * 11.4} y={16} w={9} d={9} r={2} h={h(k)} tone="edge" top={k === 4 ? tint(80) : tint(8 + k * 10)} side={k === 4 ? tint(20) : undefined}>
        {k === 4 && <><Line p={[[56, 20.5, 0], [56, 20.5, 19]]} tone="edge" /><Turn at={[56, 20.5, 16]} from={-4} to={5} dur={2.2}><Line p={[[56, 20.5, 19], [56, 7.5, 15.4], [56, 20.5, 11.8]]} close tone="hi" fill={W} /></Turn></>}
      </GrowBox>)}
      <Box x={8} y={38} w={30} d={20} h={1.2} r={3} /><Line p={[[11.4, 41, 1.3], [11.4, 55, 1.3], [35, 55, 1.3]]} tone="mid" /><Draw d={path3([[13, 52.6, 1.3], [18, 50.4, 1.3], [22, 51, 1.3], [27, 46, 1.3], [30, 46.6, 1.3], [35, 41, 1.3]])} w={2.2} animate={[0, 1, 1]} transition={{ ...loop(6.4), times: [0, 0.4, 1] }} />
      {[0, 1, 2, 3].map((k) => <motion.g key={k} animate={{ y: [-12, 0, 0], opacity: [0, 1, 1] }} transition={{ ...loop(6.4, k * 0.3), times: [0, 0.07, 1], ease: 'easeIn' }}><Cylinder x={51} y={46} z={k * 2.4} r={5.4} h={2.4} top={tint(k === 3 ? 70 : 20)} /></motion.g>)}
    </>
  )
}
/** Live: the world, turning, with your page on it */
function Live() {
  const [x, y] = px([30, 28, 34]), R = 19, m = React.useRef<(SVGEllipseElement | null)[]>([])
  useTick((t) => m.current.forEach((e, k) => { const a = (t / 1000) * 0.5 + (k * Math.PI) / 5; e?.setAttribute('rx', Math.abs(Math.cos(a) * R).toFixed(2)) }))
  return (
    <>
      <Floor />
      <Cylinder x={30} y={28} r={9} h={3} /><path d={`M${x} ${y + R}V${y + 32}`} {...thin} stroke={EDGE} strokeWidth={2.4} />
      <circle cx={x} cy={y} r={R} {...thin} fill={PLATE} stroke={EDGE} />{[0, 1, 2, 3, 4].map((k) => <ellipse key={k} ref={(e) => { m.current[k] = e }} cx={x} cy={y} rx={R} ry={R} {...thin} stroke={MIDL} />)}
      {[-10, 0, 10].map((d) => <path key={d} d={`M${x - Math.sqrt(R * R - d * d)} ${y + d}H${x + Math.sqrt(R * R - d * d)}`} {...thin} stroke={LOW} />)}
      <Turn at={[30, 28, 34]} from={-24} to={18} dur={9}><ellipse cx={x} cy={y} rx={R + 9} ry={7} transform={`rotate(-18 ${x} ${y})`} {...thin} stroke={MIDL} strokeDasharray="2 4" /></Turn>
      {[0, 1].map((k) => <motion.g key={k} animate={{ y: [0, -3, 0] }} transition={loop(3.4 + k, k * 0.7)}><Box x={34 + k * 9} y={40 + k * 12} z={4 + k * 3} w={24} d={2} h={17} r={1} top={k ? tint(30) : undefined} /><Line p={[[34.5 + k * 9, 42 + k * 12, 17.4 + k * 3], [57.5 + k * 9, 42 + k * 12, 17.4 + k * 3]]} tone="lo" /><Line p={[[37 + k * 9, 42 + k * 12, 13.6 + k * 3], [50 + k * 9, 42 + k * 12, 13.6 + k * 3]]} tone="hi" /><Line p={[[37 + k * 9, 42 + k * 12, 7 + k * 3], [45 + k * 9, 42 + k * 12, 7 + k * 3], [45 + k * 9, 42 + k * 12, 10.6 + k * 3], [37 + k * 9, 42 + k * 12, 10.6 + k * 3]]} close soften={1} tone="mid" fill={k ? tint(60) : undefined} /></motion.g>)}
    </>
  )
}
const SET = [Brief, Research, Design, Build, Launch, Grow, Live]

/* ----------------------------------------------------------------- the belt */
const SEG = T, LEN = ROOMS * SEG * 2, origin = (k: number): [number, number] => [(k - MID) * T, -(k - MID) * T]
/** where something is after travelling s along the belt */
const along = (s: number): [number, number] => { const k = Math.floor(s / (SEG * 2)), l = s - k * SEG * 2, [x, y] = origin(k); return l < SEG ? iso(x + l, y + T) : iso(x + T, y + T - (l - SEG)) }
const LOOKS = 5, GATES = [1, 2, 3, 4], look = (s: number) => GATES.filter((g) => s > g * SEG * 2 + SEG / 2).length
const Belt = React.memo(function Belt() {
  return <>{Array.from({ length: ROOMS }, (_, k) => { const [x, y] = origin(k), [a, b] = iso(x, y); return (
    <g key={k} transform={`translate(${a} ${b})`}>
      {[14, 40, 62].map((q) => <g key={q}><Line p={[[q, T + 3, 0], [q, T + 3, -7]]} tone="lo" /><Line p={[[T + 3, q, 0], [T + 3, q, -7]]} tone="lo" /></g>)}
      <Box x={T - 5} y={-5} w={10} d={T} h={3} r={1} /><Box x={-5} y={T - 5} w={T + 10} d={10} h={3} r={1} />
      {Array.from({ length: 11 }, (_, i) => <Line key={i} p={[[i * 6 + 1, T - 5, 3], [i * 6 + 1, T + 5, 3]]} tone="lo" />)}{Array.from({ length: 11 }, (_, i) => <Line key={i} p={[[T - 5, i * 6 - 1, 3], [T + 5, i * 6 - 1, 3]]} tone="lo" />)}
    </g>
  ) })}</>
})
/** the five things a piece of work is, on its way */
const Defs = ({ id }: { id: string }) => (
  <defs>
    <g id={`${id}0`}><Box x={-6} y={-4.4} z={3} w={12} d={8.8} h={1.4} r={1} /><Line p={[[-5.4, -3.8, 4.4], [0, 1.2, 4.4], [5.4, -3.8, 4.4]]} tone="mid" /></g>
    <g id={`${id}1`}><Box x={-5} y={-5} z={3} w={10} d={10} h={1.4} tone="mid" /><Box x={-4.4} y={-5.4} z={4.4} w={10} d={10} h={1.4} /><Line p={[[-2, -2.6, 5.8], [3.4, -2.6, 5.8]]} tone="hi" /><Line p={[[-2, 0.4, 5.8], [1.6, 0.4, 5.8]]} tone="mid" /></g>
    <g id={`${id}2`}><Box x={-6} y={-1.4} z={3} w={12} d={2.8} h={13} r={1} /><Line p={[[-4, 1.4, 13], [2.6, 1.4, 13]]} tone="hi" /><Line p={[[-4, 1.4, 5], [4, 1.4, 5], [4, 1.4, 10.4], [-4, 1.4, 10.4]]} close soften={0.8} tone="mid" /></g>
    <g id={`${id}3`}><Box x={-5} y={-5} z={3} w={10} d={10} h={9} /><Line p={[[-3, 5, 9], [2, 5, 9]]} tone="mid" /></g>
    <g id={`${id}4`}><Box x={-5} y={-5} z={3} w={10} d={10} h={9} top={tint(82)} side={tint(22)} /></g>
  </defs>
)
type Item = { s: number; h: number; v: number; k: number; mine: boolean; el: SVGUseElement | null; id: number }
const COUNT = 26
let nid = 0

/** the people at work: each has a spot, and wanders round it */
const TEAM: { n: string; w: number; room: number; at: V3[]; d: number }[] = [
  { n: 'Prem', w: 19, room: 1, at: [[52, 20, 30], [40, 54, 6], [58, 40, 22], [52, 20, 30]], d: 12 },
  { n: 'Senior Designer', w: 46, room: 2, at: [[48, 12, 18], [30, 12, 30], [40, 14, 42], [48, 12, 18]], d: 11 },
  { n: 'Senior Developer', w: 50, room: 3, at: [[54, 30, 20], [36, 34, 22], [60, 44, 12], [54, 30, 20]], d: 13 },
  { n: 'Brand Designer', w: 45, room: 5, at: [[40, 46, 8], [22, 40, 26], [48, 34, 30], [40, 46, 8]], d: 14 },
]

export function StudioScene({ className, live = true }: { className?: string; live?: boolean }) {
  const svg = React.useRef<SVGSVGElement>(null), id = React.useId().replace(/:/g, ''), calm = useCalm()
  const cam = useMotionValue(0), x = useSpring(cam, { stiffness: 60, damping: 18 }), far = useSpring(cam, { stiffness: 40, damping: 18 })
  const [items, setItems] = React.useState<Item[]>(() => Array.from({ length: COUNT }, (_, k) => ({ s: (k * LEN) / COUNT, h: 0, v: 0, k: -1, mine: false, el: null, id: nid++ })))
  const list = React.useRef(items); list.current = items
  const speed = React.useRef({ now: 9, want: 9 }), beams = React.useRef<(SVGPathElement | null)[]>([]), hit = React.useRef<number[]>(GATES.map(() => 0))
  const vb = { x: -(ROOMS / 2) * 2 * T * 0.866, y: -64, w: ROOMS * 2 * T * 0.866, h: 150 }
  const drop = (e: React.PointerEvent) => {
    const m = svg.current!.getScreenCTM()!, X = (e.clientX - m.e) / m.a, Y = (e.clientY - m.f) / m.d
    let s = 0, best = 1e9; for (let q = 0; q < LEN; q += 4) { const [a, b] = along(q), d = Math.hypot(a - X, (b - Y) * 0.5); if (d < best) { best = d; s = q } }
    sfx('drop'); setItems((v) => { const mine = v.filter((i) => i.mine), old = mine.length > 7 ? mine[0] : null; return [...v.filter((i) => i !== old), { s, h: Math.max(26, along(s)[1] - Y), v: 0, k: -1, mine: true, el: null, id: nid++ }] })
  }
  return (
    <Seen value={{ seen: live }}>
      <motion.svg ref={svg} style={{ x }} viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`} preserveAspectRatio="xMidYMax slice" className={cn('block cursor-pointer overflow-visible touch-pan-y', className)}
        onPointerMove={(e) => { if (e.pointerType === 'mouse' && !calm) cam.set((0.5 - e.clientX / window.innerWidth) * 70); speed.current.want = 24 }} onPointerLeave={() => { cam.set(0); speed.current.want = 9 }} onPointerDown={drop}>
        <Defs id={id} />
        <rect x={vb.x} y={vb.y - 60} width={vb.w} height={vb.h + 60} fill="transparent" />
        <Cable far={far} />
        {SET.map((R, k) => <Room key={k} k={k}><R /></Room>)}
        <Belt />
        {GATES.map((g, i) => <Gate key={g} g={g} back />)}
        {items.map((it) => <use key={it.id} ref={(e) => { it.el = e }} />)}
        {GATES.map((g, i) => <Gate key={g} g={g} beam={(e) => { beams.current[i] = e }} />)}
        <Runner list={list} id={id} speed={speed} beams={beams} hit={hit} />
        {/* the front of the street */}
        {Array.from({ length: ROOMS + 1 }, (_, k) => { const [a, b] = iso(...origin(k)); return <g key={k} transform={`translate(${a} ${b})`}><Tree x={17} y={93} k={k} s={0.92} />{k % 2 ? <Tree x={8} y={103} k={k + 3} s={0.68} /> : <Lamp x={8} y={102} k={k} />}</g> })}
        {TEAM.map((m, i) => { const [ox, oy] = iso(...origin(m.room)), p = m.at.map((q) => px(q)); return (
          <motion.g key={m.n} initial={{ x: ox + p[0][0], y: oy + p[0][1] }} animate={{ x: p.map((q) => ox + q[0]), y: p.map((q) => oy + q[1]) }} transition={{ ...loop(m.d, i * 0.7), times: [0, 0.35, 0.7, 1] }} style={{ pointerEvents: 'none' }}>
            <path d="M0 0L3.5 10.2L5.3 6.4L9.4 5.3Z" fill={W} stroke={PLATE} strokeWidth={0.8} strokeLinejoin="round" /><rect x={7} y={8.4} width={m.w} height={9.4} rx={4.7} fill={W} /><text x={7 + m.w / 2} y={14.8} textAnchor="middle" fontSize={5.4} fontWeight={600} letterSpacing={-0.05} fill="#b83a00">{m.n}</text>
          </motion.g>
        ) })}
      </motion.svg>
    </Seen>
  )
}
/** moves the work along, changes it at each gate, and lights the gate as it does */
function Runner({ list, id, speed, beams, hit }: { list: React.RefObject<Item[]>; id: string; speed: React.RefObject<{ now: number; want: number }>; beams: React.RefObject<(SVGPathElement | null)[]>; hit: React.RefObject<number[]> }) {
  const last = React.useRef(0)
  useTick((t) => {
    const dt = last.current ? Math.min(0.05, (t - last.current) / 1000) : 0; last.current = t
    const v = speed.current; v.now += (v.want - v.now) * Math.min(1, dt * 3)
    for (const it of list.current) {
      it.s = (it.s + v.now * dt) % LEN
      if (it.h > 0 || it.v) { it.v += 420 * dt; it.h -= it.v * dt; if (it.h <= 0) { it.h = 0; if (it.v > 60) { if (it.v > 120) sfx('land', { gain: Math.min(1, it.v / 220) }); it.v = -it.v * 0.34 } else it.v = 0 } }
      const k = look(it.s); if (k !== it.k) { if (it.k >= 0 && k > it.k) hit.current[k - 1] = 1; it.k = k; it.el?.setAttribute('href', `#${id}${k}`) }
      const [x, y] = along(it.s); it.el?.setAttribute('transform', `translate(${x.toFixed(2)} ${(y - it.h).toFixed(2)})`)
    }
    hit.current.forEach((h, i) => { hit.current[i] = Math.max(0, h - dt * 1.6); beams.current[i]?.setAttribute('fill-opacity', (0.12 + h * 0.88).toFixed(2)) })
  })
  return null
}
/** an arch over the belt; the work is one thing before it and the next thing after */
const Gate = React.memo(function Gate({ g, back, beam }: { g: number; back?: boolean; beam?: (e: SVGPathElement | null) => void }) {
  const [x, y] = origin(g), [a, b] = iso(x, y), m = SEG / 2
  if (back) return <g transform={`translate(${a} ${b})`}><Box x={m - 2} y={T - 10} z={-1.6} w={4} d={3} h={26} /></g>
  return (
    <g transform={`translate(${a} ${b})`}>
      <path ref={beam} d={path3([[m, T - 7, 23], [m, T + 7, 23], [m, T + 7, 3], [m, T - 7, 3]], true)} fill={W} fillOpacity={0.12} style={{ mixBlendMode: 'normal' }} />
      <Box x={m - 2} y={T + 7} z={-1.6} w={4} d={3} h={26} /><Box x={m - 3} y={T - 11} z={24} w={6} d={22} h={5} r={1.6} top={tint(46)} />
    </g>
  )
})
/** a room comes up a little when you point at it */
function Room({ k, children }: { k: number; children: React.ReactNode }) {
  const [a, b] = iso(...origin(k))
  return <g transform={`translate(${a} ${b})`}><motion.g whileHover={{ y: -5 }} transition={{ type: 'spring', visualDuration: 0.35, bounce: 0.25 }}>{children}</motion.g></g>
}
/** overhead, what was learned rides back to the start */
function Cable({ far }: { far: ReturnType<typeof useSpring> }) {
  const Y = -52, A = -470, B = 470
  return (
    <motion.g style={{ x: far }}>
      <path d={`M${A} ${Y}H${B}`} {...thin} stroke={LOW} />
      {[0, 1, 2, 3, 4].map((k) => (
        <motion.g key={k} initial={{ x: B }} animate={{ x: [B, A] }} transition={{ duration: 60, delay: -k * 12, repeat: Infinity, ease: 'linear' }}>
          <Turn xy={[0, Y]} from={-3.4} to={3.4} dur={3.4} delay={k * 0.3}><path d={`M-4 ${Y}H4M0 ${Y}V${Y + 7}M-9 ${Y + 7}H9`} {...thin} stroke={MIDL} /><rect x={-9} y={Y + 7} width={18} height={12} rx={3.4} {...thin} fill={PLATE} stroke={EDGE} /><path d={`M-9 ${Y + 12.4}H9`} {...thin} stroke={LOW} />{[-5, 0, 5].map((q) => <rect key={q} x={q - 1.6} y={Y + 8.8} width={3.2} height={2.4} rx={0.7} fill={W} fillOpacity={0.7} />)}</Turn>
        </motion.g>
      ))}
    </motion.g>
  )
}
