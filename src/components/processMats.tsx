import * as React from 'react'
import { motion } from 'motion/react'
import { Mat, MatteDefs, MAT, type MatTone } from '@/components/Mat'

/* "How working with us looks": one matte cutting-mat scene per step, each in
   its own colour. Shapes are cut from matte paper (soft shadow, no shine),
   with construction lines, labels and crop marks drawn in the mat's ink.
   Every scene is drawn on a 600×360 board laid over the mat. */

const P = 'url(#m-paper)', SH = 'url(#m)'
const loop = (duration: number, delay = 0) => ({ duration, delay, repeat: Infinity, ease: 'easeInOut' as const })

function Board({ tone, children, label }: { tone: MatTone; children: (ink: string) => React.ReactNode; label: string }) {
  const ink = MAT[tone].ink
  return (
    <Mat tone={tone} unit={12} arcs="tr" className="absolute inset-0 rounded-[inherit]">
      <svg viewBox="-42 -26 684 412" className="absolute inset-0 size-full overflow-visible" role="img" aria-label={label} style={{ fontFamily: 'var(--font-sans)' }}>
        <MatteDefs id="m" />
        {children(ink)}
      </svg>
    </Mat>
  )
}
const T = ({ x, y, ink, children, size = 9, anchor = 'start', o = 0.9, w = 500 }: { x: number; y: number; ink: string; children: React.ReactNode; size?: number; anchor?: 'start' | 'middle' | 'end'; o?: number; w?: number }) =>
  <text x={x} y={y} fontSize={size} fill={ink} fillOpacity={o} textAnchor={anchor} fontWeight={w} letterSpacing=".06em">{children}</text>
/** a text line drawn as a soft bar (copy on paper) */
const Line = ({ x, y, w, c = '#cfc5ba', h = 5 }: { x: number; y: number; w: number; c?: string; h?: number }) => <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={c} />
const Crop = ({ x, y, w, h, ink }: { x: number; y: number; w: number; h: number; ink: string }) => (
  <g stroke={ink} strokeWidth={1.4} fill="none" strokeOpacity={0.95}>
    <path d={`M${x} ${y + 10}V${y}H${x + 10}M${x + w - 10} ${y}H${x + w}V${y + 10}M${x} ${y + h - 10}V${y + h}H${x + 10}M${x + w - 10} ${y + h}H${x + w}V${y + h - 10}`} />
  </g>
)
const Dim = ({ x1, y1, x2, y2, ink, label }: { x1: number; y1: number; x2: number; y2: number; ink: string; label: string }) => {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, vert = x1 === x2
  return (
    <g stroke={ink} strokeOpacity={0.75}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} />
      {vert ? <><line x1={x1 - 4} y1={y1} x2={x1 + 4} y2={y1} /><line x1={x2 - 4} y1={y2} x2={x2 + 4} y2={y2} /></> : <><line x1={x1} y1={y1 - 4} x2={x1} y2={y1 + 4} /><line x1={x2} y1={y2 - 4} x2={x2} y2={y2 + 4} /></>}
      <text x={vert ? mx + 7 : mx} y={vert ? my + 3 : my - 6} fontSize={8} fill={ink} stroke="none" textAnchor={vert ? 'start' : 'middle'}>{label}</text>
    </g>
  )
}
/** a person: head and shoulders cut from paper */
const Person = ({ x, y, s = 1, c = P }: { x: number; y: number; s?: number; c?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} filter={SH}>
    <circle cx="0" cy="-14" r="9" fill={c} />
    <path d="M-17 12a17 15 0 0 1 34 0Z" fill={c} />
  </g>
)

/* 01 · Discover: research spread on the mat, a magnifier sweeping the notes */
export function DiscoverMat() {
  return (
    <Board tone="blue" label="Discover: interviews, a site audit and rival research laid out on a blue mat, a magnifier moving over them">
      {(ink) => <>
        {/* interview cards, fanned */}
        <g filter={SH}>
          <g transform="rotate(-9 150 190)"><rect x="70" y="110" width="150" height="104" rx="8" fill="#E7DED3" /></g>
          <g transform="rotate(-3 150 190)"><rect x="74" y="116" width="150" height="104" rx="8" fill="#F0E8DF" /></g>
          <rect x="80" y="122" width="150" height="104" rx="8" fill={P} />
        </g>
        <g>
          <Person x={108} y={152} s={0.7} c="#0B3D91" />
          <Line x={126} y={138} w={80} c="#1e3f7a" /><Line x={126} y={150} w={60} />
          <Line x={96} y={176} w={118} /><Line x={96} y={187} w={104} /><Line x={96} y={198} w={112} /><Line x={96} y={209} w={70} c="#FF7A33" />
        </g>
        <T x={80} y={104} ink={ink}>INTERVIEWS · 06</T>
        {/* the audit sheet: their current site, annotated */}
        <g filter={SH}><rect x="262" y="70" width="150" height="196" rx="8" fill={P} /></g>
        <rect x="274" y="82" width="126" height="10" rx="3" fill="#d9cfc4" />
        <rect x="274" y="100" width="126" height="52" rx="4" fill="#c9d6ec" />
        <Line x={274} y={162} w={96} c="#1e3f7a" /><Line x={274} y={173} w={110} /><Line x={274} y={184} w={84} />
        <rect x="274" y="198" width="38" height="30" rx="4" fill="#e3dad0" /><rect x="318" y="198" width="38" height="30" rx="4" fill="#e3dad0" /><rect x="362" y="198" width="38" height="30" rx="4" fill="#e3dad0" />
        <Line x={274} y={240} w={60} c="#FF7A33" />
        {/* red-pen marks on the audit */}
        <g stroke="#FF5600" strokeWidth={2} fill="none" strokeLinecap="round">
          <circle cx="337" cy="126" r="34" strokeDasharray="4 4" />
          <path d="M404 170l10-6M404 182l12 0" />
        </g>
        <T x={262} y={62} ink={ink}>SITE AUDIT</T>
        <Dim x1={262} y1={282} x2={412} y2={282} ink={ink} label="150" />
        {/* buyers and rivals */}
        <g>
          <Person x={468} y={112} s={1} />
          <Person x={510} y={124} s={0.85} />
          <Person x={548} y={110} s={0.95} />
          <T x={452} y={150} ink={ink}>BUYERS</T>
          <g filter={SH}>
            <rect x="452" y="186" width="44" height="44" rx="6" fill="#16367a" />
            <rect x="504" y="186" width="44" height="44" rx="22" fill="#E7DED3" />
            <path d="M556 230l22-44 22 44Z" fill="#16367a" />
          </g>
          <text x="474" y="213" fontSize="12" fill="#A8D0FF" textAnchor="middle" fontWeight="600">A</text>
          <text x="526" y="213" fontSize="12" fill="#0B3D91" textAnchor="middle" fontWeight="600">B</text>
          <text x="578" y="222" fontSize="11" fill="#A8D0FF" textAnchor="middle" fontWeight="600">C</text>
          <T x={452} y={250} ink={ink}>RIVALS</T>
        </g>
        {/* threads between findings */}
        <g stroke={ink} strokeOpacity={0.6} strokeDasharray="2 4" fill="none">
          <path d="M230 160C246 160 250 130 262 128" /><path d="M412 120C430 118 440 112 452 112" /><path d="M412 210C430 210 440 208 452 208" />
        </g>
        {[[230, 160], [262, 128], [412, 120], [452, 112], [412, 210], [452, 208]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2.5} fill={ink} />)}
        {/* the magnifier, sweeping */}
        <motion.g animate={{ x: [0, 150, 290, 0], y: [0, -30, 20, 0] }} transition={loop(9)}>
          <g filter={SH}>
            <path d="M188 268l34 34" stroke="#10285c" strokeWidth={12} strokeLinecap="round" />
            <circle cx="166" cy="246" r="32" fill="none" stroke={P} strokeWidth={11} />
          </g>
          <circle cx="166" cy="246" r="26" fill="#ffffff" fillOpacity={0.14} />
          <path d="M150 232a20 20 0 0 1 14 -8" stroke="#fff" strokeOpacity={0.7} strokeWidth={2} fill="none" strokeLinecap="round" />
        </motion.g>
        <Crop x={60} y={92} w={180} h={150} ink={ink} />
      </>}
    </Board>
  )
}

/* 02 · Define: a positioning map. Rivals cluster in the generic corner; you move to the open one */
export function DefineMat() {
  return (
    <Board tone="violet" label="Define: a positioning map where rivals cluster in one corner and your brand moves into open space, beside the one-line message">
      {(ink) => <>
        {/* axes with ruler ticks */}
        <g stroke={ink} strokeOpacity={0.85}>
          <line x1="60" y1="190" x2="380" y2="190" /><line x1="220" y1="40" x2="220" y2="330" />
          {Array.from({ length: 17 }, (_, i) => <line key={'x' + i} x1={60 + i * 20} y1={186} x2={60 + i * 20} y2={194} strokeOpacity={i % 4 ? 0.45 : 0.9} />)}
          {Array.from({ length: 15 }, (_, i) => <line key={'y' + i} x1={216} y1={50 + i * 20} x2={224} y2={50 + i * 20} strokeOpacity={i % 4 ? 0.45 : 0.9} />)}
        </g>
        <path d="M376 186l6 4-6 4M216 44l4-6 4 6" stroke={ink} fill="none" />
        <T x={384} y={182} ink={ink} anchor="end">DISTINCT</T>
        <T x={64} y={182} ink={ink}>GENERIC</T>
        <T x={228} y={48} ink={ink}>PREMIUM</T>
        <T x={228} y={326} ink={ink}>BUDGET</T>
        {/* the crowded corner */}
        <g filter={SH}>
          {[[118, 236, 16], [150, 252, 13], [104, 270, 11], [140, 222, 10], [170, 232, 9], [128, 290, 9]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={i % 2 ? '#E3D9CF' : '#2a1873'} />)}
        </g>
        <ellipse cx="138" cy="254" rx="62" ry="50" fill="none" stroke={ink} strokeOpacity={0.6} strokeDasharray="3 5" />
        <T x={84} y={322} ink={ink}>EVERYONE ELSE</T>
        {/* the open space, and the move */}
        <rect x="262" y="66" width="104" height="84" rx="6" fill={ink} fillOpacity={0.08} stroke={ink} strokeOpacity={0.5} strokeDasharray="4 4" />
        <T x={268} y={162} ink={ink}>OPEN SPACE</T>
        <path d="M176 222C210 170 250 140 300 112" stroke="#FF8A3D" strokeWidth={2} fill="none" strokeDasharray="5 5" />
        <motion.g animate={{ x: [-150, 0, 0, -150], y: [118, 0, 0, 118], opacity: [0, 1, 1, 0] }} transition={{ duration: 7, times: [0, 0.35, 0.85, 1], repeat: Infinity, ease: [0.22, 1, 0.36, 1] }}>
          <motion.circle cx="312" cy="106" r="22" fill="none" stroke="#FF8A3D" strokeWidth={1.5} animate={{ r: [16, 30], opacity: [0.9, 0] }} transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }} />
          <g filter={SH}><rect x="294" y="88" width="36" height="36" rx="8" fill="#FF5600" /></g>
          <text x="312" y="111" fontSize="11" fontWeight="700" fill="#fff" textAnchor="middle">YOU</text>
        </motion.g>
        {/* the message: one line, one promise */}
        <g filter={SH}>
          <g transform="rotate(4 500 150)"><rect x="420" y="70" width="150" height="176" rx="8" fill="#E7DED3" /></g>
          <rect x="414" y="64" width="150" height="176" rx="8" fill={P} />
        </g>
        <text x="428" y="88" fontSize="8" fill="#3A2396" letterSpacing=".08em" fontWeight="600">POSITIONING</text>
        <Line x={428} y={100} w={118} c="#3A2396" h={8} /><Line x={428} y={114} w={92} c="#3A2396" h={8} />
        <Line x={428} y={134} w={120} /><Line x={428} y={145} w={104} /><Line x={428} y={156} w={112} />
        <text x="428" y="182" fontSize="8" fill="#3A2396" letterSpacing=".08em" fontWeight="600">DIRECTIONS</text>
        {['#FF5600', '#2a1873', '#E3D9CF'].map((c, i) => <rect key={c} x={428 + i * 42} y={192} width={34} height={34} rx={6} fill={c} stroke="#d4c9bd" />)}
        <path d="M434 209l5 5 9-10" stroke="#fff" strokeWidth={2.4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <T x={414} y={56} ink={ink}>MESSAGE · 1 LINE</T>
        <Dim x1={590} y1={64} x2={590} y2={240} ink={ink} label="A4" />
      </>}
    </Board>
  )
}

/* 03 · Design: an artboard assembling itself, with the type, colour and grid behind it */
export function DesignMat() {
  const blocks = [
    { x: 196, y: 70, w: 208, h: 14, c: '#d9cfc4' },
    { x: 214, y: 100, w: 172, h: 12, c: '#0C6B43' },
    { x: 236, y: 118, w: 128, h: 12, c: '#0C6B43' },
    { x: 252, y: 140, w: 96, h: 18, c: '#FF5600', r: 9 },
    { x: 196, y: 172, w: 208, h: 70, c: '#cfe3d7' },
    { x: 196, y: 252, w: 64, h: 46, c: '#e6ddd2' },
    { x: 268, y: 252, w: 64, h: 46, c: '#e6ddd2' },
    { x: 340, y: 252, w: 64, h: 46, c: '#e6ddd2' },
  ]
  return (
    <Board tone="green" label="Design: a page artboard building itself block by block, beside a type specimen, colour swatches and a compass on a green mat">
      {(ink) => <>
        {/* golden-section construction behind the artboard */}
        <g stroke={ink} strokeOpacity={0.5} fill="none" strokeDasharray="3 5">
          <rect x="176" y="52" width="248" height="264" />
          <path d="M176 316A248 248 0 0 1 424 68" /><path d="M424 316A152 152 0 0 1 272 164" />
          <line x1="176" y1="52" x2="424" y2="316" /><line x1="424" y1="52" x2="176" y2="316" />
        </g>
        <g filter={SH}><rect x="184" y="58" width="232" height="252" rx="10" fill={P} /></g>
        {blocks.map((b, i) => (
          <motion.rect key={i} x={b.x} y={b.y} width={b.w} height={b.h} rx={b.r ?? 4} fill={b.c}
            animate={{ opacity: [0, 1, 1, 0], y: [8, 0, 0, 0] }} transition={{ duration: 7, times: [0, 0.12, 0.9, 1], delay: i * 0.18, repeat: Infinity, ease: 'easeOut' }} />
        ))}
        <circle cx="226" cy="207" r="16" fill="#0C6B43" opacity={0.5} /><path d="M196 242l52-34 40 22 46-30 70 42Z" fill="#0C6B43" opacity={0.35} />
        <Crop x={176} y={52} w={248} h={264} ink={ink} />
        <T x={176} y={44} ink={ink}>HOME · DESKTOP</T>
        <Dim x1={176} y1={334} x2={424} y2={334} ink={ink} label="1440" />
        {/* type specimen */}
        <g filter={SH}><rect x="46" y="70" width="104" height="120" rx="8" fill={P} /></g>
        <text x="58" y="130" fontSize="46" fontWeight="600" fill="#0C6B43" letterSpacing="-0.04em">Aa</text>
        <Line x={58} y={146} w={78} c="#0C6B43" /><Line x={58} y={158} w={62} /><Line x={58} y={170} w={70} />
        <T x={46} y={62} ink={ink}>TYPE · 48/56</T>
        {/* colour chips */}
        <g filter={SH}>
          {['#FF5600', '#0C6B43', '#151515', '#F6F1EB'].map((c, i) => <motion.circle key={c} cx={64 + i * 26} cy={232} r={11} fill={c} animate={{ y: [0, -4, 0] }} transition={loop(2.4, i * 0.25)} />)}
        </g>
        <T x={46} y={262} ink={ink}>PALETTE · 04</T>
        {/* a compass, drawing an arc */}
        <motion.g style={{ originX: '508px', originY: '96px' }} animate={{ rotate: [-12, 10, -12] }} transition={loop(5)}>
          <g filter={SH}>
            <path d="M508 96L478 236" stroke="#1d1d1d" strokeWidth={7} strokeLinecap="round" />
            <path d="M508 96L548 232" stroke="#d9cfc4" strokeWidth={7} strokeLinecap="round" />
            <circle cx="508" cy="92" r="11" fill="#FF5600" />
          </g>
        </motion.g>
        <path d="M466 254A70 70 0 0 0 562 250" stroke={ink} strokeWidth={1.5} fill="none" strokeDasharray="2 4" />
        <T x={470} y={280} ink={ink}>R 72 · GRID 12</T>
        {/* a review sticky */}
        <g filter={SH} transform="rotate(5 520 320)"><rect x="474" y="292" width="92" height="46" rx="4" fill="#FFD66B" /></g>
        <text x="484" y="310" fontSize="8" fill="#5a4300" fontWeight="600" transform="rotate(5 520 320)">ROUND 1 OF 2</text>
        <Line x={484} y={318} w={60} c="#cfa833" />
      </>}
    </Board>
  )
}

/* 04 · Ship: a paper rocket lifting off its pad, with the launch checklist */
export function ShipMat() {
  const checks = ['QA on every device', 'Analytics live', 'SEO & meta', 'Launch assets']
  return (
    <Board tone="orange" label="Ship: a paper rocket lifting off a launch pad beside a checklist of QA, analytics, SEO and launch assets, on an orange mat">
      {(ink) => <>
        {/* flight path */}
        <path d="M250 300C250 220 300 120 470 54" stroke={ink} strokeOpacity={0.7} fill="none" strokeDasharray="3 6" />
        {[0.15, 0.4, 0.65, 0.9].map((t, i) => { const x = 250 + (470 - 250) * t, y = 300 - (300 - 54) * Math.pow(t, 0.8); return <circle key={i} cx={x} cy={y} r={2.5} fill={ink} /> })}
        <T x={470} y={46} ink={ink} anchor="end">ORBIT · LIVE</T>
        {/* pad */}
        <g filter={SH}>
          <rect x="190" y="304" width="120" height="14" rx="4" fill="#1b1b1b" />
          <rect x="214" y="286" width="12" height="20" fill="#1b1b1b" /><rect x="274" y="286" width="12" height="20" fill="#1b1b1b" />
        </g>
        {/* the rocket */}
        <motion.g animate={{ y: [0, -14, 0] }} transition={loop(3.2)}>
          <motion.path d="M236 262c0 22 14 38 14 38s14-16 14-38Z" fill="#FFD66B" animate={{ scaleY: [1, 1.35, 0.9, 1.2, 1] }} style={{ originX: '250px', originY: '262px' }} transition={{ duration: 0.6, repeat: Infinity }} />
          <path d="M242 262c0 12 8 22 8 22s8-10 8-22Z" fill="#fff4d6" />
          <g filter={SH}>
            <path d="M226 230l-18 34h20Z" fill="#1b1b1b" /><path d="M274 230l18 34h-20Z" fill="#1b1b1b" />
            <path d="M250 112c22 22 30 58 30 92v58h-60v-58c0-34 8-70 30-92Z" fill={P} />
            <rect x="244" y="236" width="12" height="30" rx="3" fill="#1b1b1b" />
          </g>
          <circle cx="250" cy="176" r="15" fill="#0B3D91" stroke="#E7DED3" strokeWidth={5} />
          <path d="M243 170a9 9 0 0 1 8 -5" stroke="#fff" strokeOpacity={0.6} strokeWidth={2} fill="none" strokeLinecap="round" />
          <path d="M226 210h48" stroke="#d9cfc4" strokeWidth={2} />
          <text x="250" y="227" fontSize="9" fontWeight="700" fill="#FF5600" textAnchor="middle" letterSpacing=".1em">AAROH</text>
        </motion.g>
        <Dim x1={326} y1={112} x2={326} y2={262} ink={ink} label="v1.0" />
        {/* smoke puffs */}
        {[0, 1, 2].map((i) => <motion.circle key={i} cx={232 + i * 18} cy={312} r={10} fill="#F6F1EB" animate={{ opacity: [0, 0.8, 0], scale: [0.6, 1.4, 1.8], x: [0, (i - 1) * 16] }} transition={{ duration: 2.4, delay: i * 0.5, repeat: Infinity }} />)}
        {/* the launch checklist */}
        <g filter={SH}><rect x="398" y="128" width="164" height="168" rx="8" fill={P} /></g>
        <text x="412" y="150" fontSize="8" fill="#FF5600" letterSpacing=".08em" fontWeight="700">LAUNCH CHECKLIST</text>
        {checks.map((c, i) => (
          <g key={c} transform={`translate(412 ${166 + i * 30})`}>
            <rect width="16" height="16" rx="4" fill="#F2E9DF" stroke="#d4c9bd" />
            <motion.path d="M4 8l3 3 6-7" stroke="#FF5600" strokeWidth={2.2} fill="none" strokeLinecap="round" strokeLinejoin="round"
              animate={{ pathLength: [0, 1, 1, 0] }} transition={{ duration: 6, times: [0.1 + i * 0.12, 0.2 + i * 0.12, 0.92, 1], repeat: Infinity }} />
            <text x="24" y="12" fontSize="10" fill="#2a2a2a">{c}</text>
          </g>
        ))}
        <T x={398} y={120} ink={ink}>QA · DEVICES 06</T>
        <Crop x={388} y={118} w={184} h={188} ink={ink} />
        {/* devices tested */}
        <g filter={SH}>
          <rect x="56" y="150" width="96" height="64" rx="6" fill="#1b1b1b" /><rect x="62" y="156" width="84" height="50" rx="3" fill="#F6F1EB" />
          <rect x="88" y="214" width="32" height="6" fill="#1b1b1b" />
          <rect x="124" y="196" width="30" height="52" rx="6" fill="#1b1b1b" /><rect x="128" y="202" width="22" height="40" rx="3" fill="#F6F1EB" />
        </g>
        <Line x={70} y={166} w={52} c="#FF5600" /><Line x={70} y={178} w={64} /><Line x={132} y={210} w={14} c="#FF5600" />
        <T x={56} y={142} ink={ink}>DESKTOP · MOBILE</T>
      </>}
    </Board>
  )
}

/* 05 · Grow: before and after, side by side, with the numbers that matter rising */
export function GrowMat() {
  const before = [38, 52, 44, 58], after = [62, 88, 104, 132]
  return (
    <Board tone="teal" label="Grow: a before and after chart, bars rising after launch, with a 30-day review card on a teal mat">
      {(ink) => <>
        {/* chart frame */}
        <g stroke={ink} strokeOpacity={0.8}>
          <line x1="70" y1="290" x2="440" y2="290" /><line x1="70" y1="290" x2="70" y2="70" />
          {Array.from({ length: 12 }, (_, i) => <line key={i} x1={66} y1={290 - i * 20} x2={74} y2={290 - i * 20} strokeOpacity={i % 5 ? 0.45 : 0.9} />)}
        </g>
        <line x1="254" y1="64" x2="254" y2="300" stroke={ink} strokeDasharray="4 4" strokeOpacity={0.8} />
        <T x={260} y={76} ink={ink}>LAUNCH</T>
        <T x={92} y={310} ink={ink}>BEFORE</T>
        <T x={276} y={310} ink={ink}>AFTER · 30 DAYS</T>
        {/* bars */}
        <g filter={SH}>
          {before.map((h, i) => <rect key={'b' + i} x={92 + i * 38} y={290 - h} width={26} height={h} rx={4} fill="#E3D9CF" />)}
          {after.map((h, i) => (
            <motion.rect key={'a' + i} x={276 + i * 40} width={28} rx={4} fill={i === 3 ? '#FF5600' : P}
              animate={{ height: [0, h, h, 0], y: [290, 290 - h, 290 - h, 290] }} transition={{ duration: 6, times: [0, 0.25, 0.9, 1], delay: i * 0.15, repeat: Infinity, ease: [0.22, 1, 0.36, 1] }} />
          ))}
        </g>
        {/* the trend, rising */}
        <motion.path d="M105 246L143 232L181 240L219 226L290 222L330 196L370 180L410 150" stroke="#FFD66B" strokeWidth={2.5} fill="none" strokeLinecap="round" strokeLinejoin="round"
          animate={{ pathLength: [0, 1, 1, 0] }} transition={{ duration: 6, times: [0, 0.45, 0.9, 1], repeat: Infinity }} />
        {[[105, 246], [181, 240], [290, 222], [370, 180], [410, 150]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3.5} fill="#FFD66B" stroke="#0A5A66" strokeWidth={1.5} />)}
        <g filter={SH}><path d="M418 132l20 -10 -4 22Z" fill="#FFD66B" /></g>
        <Crop x={60} y={58} w={392} h={262} ink={ink} />
        {/* review card */}
        <g filter={SH}><rect x="474" y="96" width="98" height="132" rx="8" fill={P} /></g>
        <text x="486" y="116" fontSize="8" fill="#0A5A66" letterSpacing=".08em" fontWeight="700">RESULTS REVIEW</text>
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(486 ${130 + i * 28})`}>
            <circle cx="6" cy="6" r="6" fill={i === 2 ? '#FF5600' : '#0A5A66'} />
            <Line x={18} y={2} w={52 - i * 8} c="#9fb9bd" /><Line x={18} y={10} w={36} />
          </g>
        ))}
        <rect x="486" y="208" width="70" height="10" rx="5" fill="#0A5A66" opacity={0.2} /><motion.rect x="486" y="208" height="10" rx="5" fill="#0A5A66" animate={{ width: [0, 70, 70, 0] }} transition={{ duration: 6, times: [0.2, 0.6, 0.9, 1], repeat: Infinity }} />
        <T x={474} y={88} ink={ink}>DAY 30</T>
        <Dim x1={474} y1={246} x2={572} y2={246} ink={ink} label="what changed" />
      </>}
    </Board>
  )
}

export const MAT_SCENES = [DiscoverMat, DefineMat, DesignMat, ShipMat, GrowMat]
