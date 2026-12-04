/* The studio line: a wide, busy scene that lives under the page.
   Six stations of the design process stand along a railway: Research,
   Strategy, Brand, Design, Build and Launch. A freight train carries the
   work through them, cable cars cross overhead, the sky keeps moving.
   Drawn in white line on brand orange; all motion is CSS/SMIL so it
   costs nothing when the scene is off screen. */

const W = 2400, H = 560, GROUND = 468

const CSS = `
.sl *{vector-effect:non-scaling-stroke}
.sl .s{fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.sl .t{fill:none;stroke:#fff;stroke-width:1.3;stroke-linecap:round;stroke-linejoin:round;opacity:.75}
.sl .f1{fill:#ff7a35}.sl .f2{fill:#e84d00}.sl .f3{fill:#ff9455}.sl .fc{fill:#fff4ea}.sl .fw{fill:#fff}
.sl .lbl{font:600 13px var(--font-sans);fill:#ff5600;letter-spacing:-.01em}
.sl .cap{font:500 11px var(--font-sans);fill:#fff;opacity:.85}
.sl .spin{transform-box:fill-box;transform-origin:center;animation:sl-spin 7s linear infinite}
.sl .spin-r{transform-box:fill-box;transform-origin:center;animation:sl-spin 5s linear infinite reverse}
.sl .spin-f{transform-box:fill-box;transform-origin:center;animation:sl-spin 1.1s linear infinite}
.sl .bob{animation:sl-bob 3.4s ease-in-out infinite}
.sl .sway{transform-box:fill-box;transform-origin:50% 100%;animation:sl-sway 4s ease-in-out infinite}
.sl .rock{transform-box:fill-box;transform-origin:10% 90%;animation:sl-rock 6s ease-in-out infinite}
.sl .blink{animation:sl-blink 2.2s steps(1) infinite}
.sl .bar{transform-box:fill-box;transform-origin:50% 100%;animation:sl-grow 5s cubic-bezier(.6,0,.3,1) infinite}
.sl .draw{stroke-dasharray:600;animation:sl-draw 6s ease-in-out infinite}
.sl .puff{transform-box:fill-box;transform-origin:center;animation:sl-puff 3.6s ease-out infinite}
.sl .train{animation:sl-train 30s linear infinite}
.sl .cloud{animation:sl-cloud linear infinite}
.sl .walk{animation:sl-walk linear infinite}
.sl .rocket{animation:sl-rocket 9s cubic-bezier(.5,0,.75,0) infinite}
.sl .flame{transform-box:fill-box;transform-origin:50% 0;animation:sl-flame .18s ease-in-out infinite alternate}
.sl .arm{transform-box:fill-box;transform-origin:10% 90%;animation:sl-arm 4s ease-in-out infinite}
.sl .c1{animation:sl-c1 7s ease-in-out infinite}.sl .c2{animation:sl-c2 8s ease-in-out infinite}
.sl .slide{animation:sl-slide 6s ease-in-out infinite}
.sl .sweep{transform-box:fill-box;transform-origin:50% 100%;animation:sl-sweep 5s ease-in-out infinite}
@keyframes sl-spin{to{transform:rotate(360deg)}}
@keyframes sl-bob{50%{transform:translateY(-7px)}}
@keyframes sl-sway{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg)}}
@keyframes sl-rock{0%,100%{transform:rotate(-8deg)}50%{transform:rotate(10deg)}}
@keyframes sl-blink{0%,60%{opacity:1}61%,100%{opacity:.25}}
@keyframes sl-grow{0%,8%{transform:scaleY(.15)}45%,85%{transform:scaleY(1)}100%{transform:scaleY(.15)}}
@keyframes sl-draw{0%{stroke-dashoffset:600}45%,80%{stroke-dashoffset:0}100%{stroke-dashoffset:-600}}
@keyframes sl-puff{0%{transform:translate(0,0) scale(.4);opacity:0}15%{opacity:.9}100%{transform:translate(18px,-90px) scale(1.6);opacity:0}}
@keyframes sl-train{from{transform:translateX(-1100px)}to{transform:translateX(${W + 100}px)}}
@keyframes sl-cloud{from{transform:translateX(-400px)}to{transform:translateX(${W + 200}px)}}
@keyframes sl-walk{from{transform:translateX(0)}to{transform:translateX(${W}px)}}
@keyframes sl-rocket{0%,35%{transform:translateY(0);opacity:1}80%{transform:translateY(-520px);opacity:1}81%,92%{transform:translateY(-520px);opacity:0}93%{transform:translateY(0);opacity:0}100%{transform:translateY(0);opacity:1}}
@keyframes sl-flame{from{transform:scaleY(.7)}to{transform:scaleY(1.25)}}
@keyframes sl-arm{0%,100%{transform:rotate(-18deg)}50%{transform:rotate(22deg)}}
@keyframes sl-c1{0%,100%{transform:translate(0,0)}30%{transform:translate(120px,40px)}60%{transform:translate(60px,90px)}}
@keyframes sl-c2{0%,100%{transform:translate(0,0)}35%{transform:translate(-110px,60px)}70%{transform:translate(-40px,-10px)}}
@keyframes sl-slide{0%,15%{transform:translateX(0)}45%,70%{transform:translateX(70px)}100%{transform:translateX(0)}}
@keyframes sl-sweep{0%,100%{transform:rotate(-25deg)}50%{transform:rotate(25deg)}}
@media (prefers-reduced-motion: reduce){.sl *{animation:none!important}}
`

/** A pill-shaped station sign. */
function Sign({ x, y, n, label }: { x: number; y: number; n: string; label: string }) {
  const w = 34 + label.length * 7.6
  return (
    <g transform={`translate(${x} ${y})`}>
      <path className="fw" d={`M${w / 2 - 6} 25l6 7 6-7z`} />
      <rect className="fw" width={w} height={26} rx={13} />
      <text className="lbl" x={12} y={17.5}><tspan opacity={0.55}>{n}</tspan> {label}</text>
    </g>
  )
}
const Tree = ({ x, s = 1, d = 0 }: { x: number; s?: number; d?: number }) => (
  <g transform={`translate(${x} ${GROUND}) scale(${s})`}>
    <g className="sway" style={{ animationDelay: `${d}s` }}>
      <line className="s" x1={0} y1={0} x2={0} y2={-26} />
      <circle className="f1 s" cx={0} cy={-38} r={15} />
      <path className="t" d="M-6 -42a8 8 0 0 1 8 -6" />
    </g>
  </g>
)
const Cloud = ({ y, s, dur, delay }: { y: number; s: number; dur: number; delay: number }) => (
  <g className="cloud" style={{ animationDuration: `${dur}s`, animationDelay: `${-delay}s` }}>
    <path className="fc" transform={`translate(0 ${y}) scale(${s})`} opacity={0.9} d="M0 30c0-12 10-20 22-18 4-12 16-18 28-14 8-10 26-10 34 2 14-2 24 8 22 22-1 6-6 8-10 8H8c-5 0-8-2-8-0z" />
  </g>
)
const Person = ({ y = GROUND, dur, delay, flip }: { y?: number; dur: number; delay: number; flip?: boolean }) => (
  <g className="walk" style={{ animationDuration: `${dur}s`, animationDelay: `${-delay}s`, animationDirection: flip ? 'reverse' : 'normal' }}>
    <g transform={`translate(0 ${y})`}>
      <circle className="fw" cx={0} cy={-27} r={4.5} />
      <path className="s" d="M0 -22v11M0 -11l-4 11M0 -11l4 11M-5 -18l5 2 5 -2" />
    </g>
  </g>
)

/* ---------- 01 Research: an observatory with a telescope and a pin board ---------- */
function Research({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <rect className="f2 s" x={20} y={300} width={170} height={GROUND - 300} />
      <path className="f1 s" d="M20 300a85 85 0 0 1 170 0z" />
      <path className="t" d="M105 215v85M62 228l12 72M148 228l-12 72" />
      {/* telescope */}
      <g className="rock" style={{ transformOrigin: '105px 250px' }}>
        <rect className="fc s" x={98} y={196} width={74} height={18} rx={6} transform="rotate(-28 105 250)" />
        <rect className="fw s" x={166} y={192} width={14} height={26} rx={3} transform="rotate(-28 105 250)" />
      </g>
      {[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => (
        <rect key={`${r}${c}`} className={(r + c) % 3 === 0 ? 'fw blink' : 'f1'} style={{ animationDelay: `${(r * 4 + c) * 0.35}s` }} x={36 + c * 38} y={320 + r * 40} width={22} height={24} rx={3} />
      )))}
      <rect className="fc s" x={88} y={GROUND - 44} width={34} height={44} rx={3} />
      {/* pin board of findings */}
      <g transform="translate(205 330)">
        <rect className="fc s" width={110} height={86} rx={4} />
        {[[10, 10, 'fw'], [42, 14, 'f3'], [74, 8, 'fw'], [16, 46, 'f3'], [52, 48, 'fw']].map(([a, b, c], i) => (
          <g key={i} className="bob" style={{ animationDelay: `${i * 0.5}s` }}>
            <rect className={`${c} s`} x={a as number} y={b as number} width={26} height={24} rx={2} />
            <circle className="fw" cx={(a as number) + 13} cy={(b as number) + 2} r={2.5} />
          </g>
        ))}
        <path className="t" d="M23 22L55 26L87 20M29 58L65 60" strokeDasharray="3 4" />
        <line className="s" x1={20} y1={86} x2={12} y2={GROUND - 330} /><line className="s" x1={90} y1={86} x2={98} y2={GROUND - 330} />
      </g>
      {/* magnifier floating over it all */}
      <g className="bob" style={{ animationDuration: '4.2s' }}>
        <circle className="fc s" cx={290} cy={262} r={24} strokeWidth={3} />
        <path className="t" d="M278 254a14 14 0 0 1 14 -8" />
        <line className="s" x1={307} y1={279} x2={326} y2={298} strokeWidth={6} />
      </g>
      <Sign x={28} y={150} n="01" label="Research" />
    </g>
  )
}

/* ---------- 02 Strategy: a billboard of growing bars and a drawn trend ---------- */
function Strategy({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <rect className="f1 s" x={20} y={330} width={250} height={GROUND - 330} />
      {[0, 1, 2, 3, 4, 5].map((c) => <rect key={c} className={c % 2 ? 'f2' : 'fw blink'} style={{ animationDelay: `${c * 0.4}s` }} x={36 + c * 39} y={350} width={24} height={30} rx={3} />)}
      {[0, 1, 2, 3, 4, 5].map((c) => <rect key={c} className="f2" x={36 + c * 39} y={398} width={24} height={30} rx={3} />)}
      <line className="s" x1={60} y1={330} x2={60} y2={300} /><line className="s" x1={230} y1={330} x2={230} y2={300} />
      {/* billboard */}
      <g transform="translate(10 160)">
        <rect className="fc s" width={270} height={140} rx={8} />
        <path className="t" d="M20 120H250" />
        {[46, 70, 58, 92, 80, 108].map((h, i) => (
          <rect key={i} className={i === 5 ? 'fw s bar' : 'f3 bar'} style={{ animationDelay: `${i * 0.15}s` }} x={26 + i * 30} y={120 - h} width={18} height={h} rx={3} />
        ))}
        <path className="s draw" d="M200 100C215 92 220 70 232 64S248 34 256 22" strokeWidth={2.5} />
        <circle className="fw s" cx={256} cy={22} r={5} />
        <text className="cap" x={20} y={24} style={{ fill: '#ff5600', opacity: 1 }}>Positioning</text>
      </g>
      {/* a little 2x2 map on the side */}
      <g transform="translate(290 370)">
        <rect className="fc s" width={80} height={80} rx={4} />
        <path className="t" d="M40 8v64M8 40h64" />
        <circle className="f3" cx={22} cy={56} r={5} /><circle className="f3" cx={30} cy={26} r={5} /><circle className="f3" cx={56} cy={52} r={5} />
        <g className="slide" style={{ animationDuration: '7s' }}><circle className="fw s" cx={0} cy={18} r={7} transform="translate(-6 0)" /></g>
      </g>
      <Sign x={40} y={110} n="02" label="Strategy" />
    </g>
  )
}

/* ---------- 03 Brand: a tall atelier, a giant nib drawing the mark ---------- */
function Brand({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <path className="f2 s" d="M30 470V250l90-60 90 60v220z" />
      <circle className="fc s" cx={120} cy={250} r={26} />
      <path className="draw" d="M106 262l14-26 14 26M112 252h16" fill="none" stroke="#ff5600" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" style={{ strokeDasharray: 120 }} />
      {[0, 1].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} className={(r + c) % 2 ? 'fw blink' : 'f1'} style={{ animationDelay: `${(r + c) * 0.6}s` }} x={50 + c * 50} y={300 + r * 56} width={30} height={38} rx={14} />))}
      <rect className="fc s" x={102} y={GROUND - 50} width={36} height={50} rx={18} />
      {/* swatch fan */}
      <g transform="translate(250 380)">
        {['fw', 'fc', 'f3', 'f1', 'f2'].map((c, i) => (
          <g key={c} className="sweep" style={{ animationDelay: `${i * 0.12}s` }}>
            <rect className={`${c} s`} x={-10} y={-80} width={20} height={80} rx={4} transform={`rotate(${-36 + i * 18})`} />
          </g>
        ))}
        <circle className="fw s" cx={0} cy={0} r={6} />
        <line className="s" x1={0} y1={6} x2={0} y2={GROUND - 380} />
      </g>
      {/* the nib, drawing */}
      <g className="bob" style={{ animationDuration: '2.8s' }}>
        <g transform="translate(190 150) rotate(30)">
          <path className="fw s" d="M0 0l16 0 4 40-12 22-12-22z" />
          <circle className="f2" cx={8} cy={34} r={3} />
          <line className="s" x1={8} y1={37} x2={8} y2={60} />
          <rect className="fc s" x={-2} y={-46} width={20} height={46} rx={3} />
        </g>
      </g>
      <path className="s draw" d="M150 205c20 -30 40 -30 60 0s40 30 60 0" strokeWidth={2.5} />
      <Sign x={20} y={120} n="03" label="Brand" />
    </g>
  )
}

/* ---------- 04 Design: a huge browser on a scaffold, two cursors at work ---------- */
function Design({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      {/* scaffold */}
      <path className="t" d="M30 470V170M380 470V170M30 230L380 300M30 300L380 230M30 380L380 440M30 440L380 380" />
      {/* the window */}
      <g transform="translate(14 130)">
        <rect className="fc s" width={384} height={250} rx={12} />
        <path className="s" d="M0 30H384" />
        {[16, 32, 48].map((cx) => <circle key={cx} className="f3" cx={cx} cy={15} r={5} />)}
        <rect className="fw s" x={120} y={8} width={150} height={14} rx={7} />
        {/* layers panel */}
        <rect className="f3" x={10} y={42} width={72} height={196} rx={6} opacity={0.5} />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => <rect key={i} className={i === 2 ? 'fw' : 'f1'} x={16} y={52 + i * 24} width={i === 2 ? 60 : 48 - (i % 3) * 8} height={10} rx={3} />)}
        {/* canvas */}
        <rect className="fw s" x={96} y={42} width={278} height={196} rx={8} />
        <rect className="f3" x={112} y={58} width={130} height={16} rx={4} />
        <rect className="f1" x={112} y={82} width={180} height={10} rx={3} opacity={0.6} />
        <rect className="f1" x={112} y={98} width={150} height={10} rx={3} opacity={0.6} />
        <g className="slide"><rect fill="#ff5600" x={112} y={122} width={84} height={26} rx={13} /><text x={126} y={140} style={{ font: '600 11px var(--font-sans)', fill: '#fff' }}>Book a call</text></g>
        <rect className="fc s" x={112} y={164} width={74} height={58} rx={6} /><rect className="fc s" x={196} y={164} width={74} height={58} rx={6} /><rect className="fc s" x={280} y={164} width={80} height={58} rx={6} />
        <rect fill="none" stroke="#2f80ff" strokeWidth={1.6} strokeDasharray="4 3" x={108} y={118} width={92} height={34} rx={4} className="slide" />
      </g>
      {/* cursors */}
      <g className="c1">
        <g transform="translate(250 230)">
          <path d="M0 0l0 18 5-5 4 9 3-1-4-9 7 0z" fill="#2f80ff" stroke="#fff" strokeWidth={1.4} />
          <rect x={12} y={18} width={86} height={18} rx={9} fill="#2f80ff" /><text x={20} y={31} style={{ font: '600 10.5px var(--font-sans)', fill: '#fff' }}>Sr Designers</text>
        </g>
      </g>
      <g className="c2">
        <g transform="translate(300 300)">
          <path d="M0 0l0 18 5-5 4 9 3-1-4-9 7 0z" fill="#16a34a" stroke="#fff" strokeWidth={1.4} />
          <rect x={12} y={18} width={44} height={18} rx={9} fill="#16a34a" /><text x={20} y={31} style={{ font: '600 10.5px var(--font-sans)', fill: '#fff' }}>Prem</text>
        </g>
      </g>
      {/* a worker on the scaffold */}
      <g transform="translate(60 410)" className="bob"><circle className="fw" cx={0} cy={-27} r={5} /><path className="s" d="M0 -22v12M0 -10l-5 10M0 -10l5 10M0 -18l12 -8" /></g>
      <Sign x={150} y={70} n="04" label="Design" />
    </g>
  )
}

/* ---------- 05 Build: a sawtooth factory, gears, a robot arm, smoke ---------- */
function Build({ x }: { x: number }) {
  const gear = (cx: number, cy: number, r: number, cls: string) => (
    <g className={cls}>
      <circle className="fc s" cx={cx} cy={cy} r={r} />
      {Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2; return <rect key={i} className="fc s" x={cx - 4} y={cy - r - 7} width={8} height={9} rx={1.5} transform={`rotate(${(a * 180) / Math.PI} ${cx} ${cy})`} /> })}
      <circle className="f2 s" cx={cx} cy={cy} r={r * 0.35} />
    </g>
  )
  return (
    <g transform={`translate(${x} 0)`}>
      {/* chimneys + smoke */}
      {[60, 110].map((cx, i) => (
        <g key={cx}>
          <rect className="f2 s" x={cx} y={250} width={26} height={90} />
          {[0, 1, 2].map((k) => <circle key={k} className="fc puff" style={{ animationDelay: `${i * 0.8 + k * 1.2}s` }} cx={cx + 13} cy={242} r={12} />)}
        </g>
      ))}
      <path className="f1 s" d="M20 470V340l60-40v40l60-40v40l60-40v40l60-40v170z" />
      {[0, 1, 2, 3].map((i) => <path key={i} className="fc" d={`M${24 + i * 60} 336l52 -34v14l-52 34z`} opacity={0.5} />)}
      {[0, 1, 2, 3, 4].map((c) => <rect key={c} className={c % 2 ? 'fw blink' : 'f2'} style={{ animationDelay: `${c * 0.3}s` }} x={36 + c * 46} y={380} width={28} height={30} rx={3} />)}
      <rect className="fc s" x={120} y={GROUND - 46} width={60} height={46} rx={3} />
      <path className="t" d="M120 432h60M120 444h60M120 456h60" />
      {gear(300, 300, 34, 'spin')}
      {gear(350, 352, 24, 'spin-r')}
      {/* robot arm over a conveyor */}
      <g transform="translate(310 440)">
        <rect className="f2 s" x={-60} y={0} width={140} height={14} rx={7} />
        {[-45, -15, 15, 45, 70].map((cx) => <circle key={cx} className="fw spin-f" cx={cx} cy={7} r={4} />)}
        <rect className="fw s" x={-30} y={-16} width={22} height={16} rx={2} />
        <rect className="fc s" x={20} y={-16} width={22} height={16} rx={2} />
      </g>
      <g transform="translate(250 440)">
        <rect className="fw s" x={-14} y={-12} width={28} height={12} rx={3} />
        <g className="arm"><path className="s" d="M0 -12L-10 -70L40 -92" strokeWidth={7} /><circle className="fw s" cx={-10} cy={-70} r={6} /><path className="s" d="M40 -92l12 -4M40 -92l10 8" strokeWidth={3} /></g>
      </g>
      <Sign x={30} y={190} n="05" label="Build" />
    </g>
  )
}

/* ---------- 06 Launch: a gantry and a rocket that goes up every few seconds ---------- */
function Launch({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <path className="t" d="M40 470V180h40v290M40 210l40 30M80 210l-40 30M40 270l40 30M80 270l-40 30M40 330l40 30M80 330l-40 30M40 390l40 30M80 390l-40 30" />
      <rect className="fw s" x={34} y={172} width={52} height={10} rx={3} />
      <rect className="blink fw" x={56} y={160} width={8} height={8} rx={4} />
      <path className="s" d="M80 300h44" />
      <rect className="f2 s" x={100} y={450} width={120} height={18} rx={4} />
      {/* the rocket */}
      <g className="rocket">
        <g transform="translate(160 260)">
          <path className="fw s" d="M0 0c18 18 22 60 18 150h-36c-4-90 0-132 18-150z" />
          <circle className="f1 s" cx={0} cy={56} r={9} />
          <path className="f2 s" d="M-18 120l-16 34h16zM18 120l16 34h-16z" />
          <path className="t" d="M-17 96h34" style={{ stroke: '#ff5600', opacity: 1 }} />
          <text x={-11} y={130} style={{ font: '700 10px var(--font-sans)', fill: '#ff5600' }}>AA</text>
          <g className="flame"><path d="M-12 152c4 22 8 30 12 40 4-10 8-18 12-40z" fill="#fff4ea" /><path d="M-6 152c2 14 4 18 6 26 2-8 4-12 6-26z" fill="#ffd27a" /></g>
        </g>
      </g>
      {[0, 1, 2, 3].map((k) => <circle key={k} className="fc puff" style={{ animationDelay: `${k * 0.9}s`, animationDuration: '3s' }} cx={140 + k * 14} cy={448} r={14} />)}
      {/* live flag */}
      <g transform="translate(250 330)">
        <line className="s" x1={0} y1={0} x2={0} y2={GROUND - 330} />
        <g className="sway" style={{ transformOrigin: '0 0' }}><path className="fw" d="M0 0h54l-10 12 10 12H0z" /><text x={8} y={16} style={{ font: '700 10px var(--font-sans)', fill: '#ff5600' }}>LIVE</text></g>
      </g>
      {[[300, 120], [230, 80], [330, 200], [120, 90]].map(([sx, sy], i) => (
        <path key={i} className="fw blink" style={{ animationDelay: `${i * 0.5}s` }} d={`M${sx} ${sy - 8}l2 6 6 2-6 2-2 6-2-6-6-2 6-2z`} />
      ))}
      <Sign x={110} y={110} n="06" label="Launch" />
    </g>
  )
}

/* ---------- the freight train that carries the work ---------- */
function Train() {
  const wagon = (x: number, cargo: React.ReactNode) => (
    <g transform={`translate(${x} 0)`}>
      <rect className="fc s" x={0} y={-46} width={120} height={36} rx={5} />
      <rect className="f2 s" x={-2} y={-12} width={124} height={8} rx={3} />
      {cargo}
      {[22, 98].map((cx) => <g key={cx} className="spin-f"><circle className="fw s" cx={cx} cy={0} r={9} /><path className="t" d={`M${cx - 9} 0h18M${cx} -9v18`} style={{ stroke: '#ff5600' }} /></g>)}
      <line className="s" x1={-14} y1={-20} x2={0} y2={-20} />
    </g>
  )
  return (
    <g className="train">
      <g transform="translate(0 502)">
        {wagon(0, <g><rect className="fw s" x={14} y={-78} width={40} height={32} rx={4} /><text x={22} y={-56} style={{ font: '700 14px var(--font-serif)', fontStyle: 'italic', fill: '#ff5600' }}>Aa</text><rect className="f3 s" x={62} y={-70} width={44} height={24} rx={4} /></g>)}
        {wagon(140, <g>{['#fff', '#2f80ff', '#16a34a', '#a855f7', '#e11d48'].map((c, i) => <circle key={c} cx={20 + i * 20} cy={-60} r={9} fill={c} stroke="#fff" strokeWidth={1.5} />)}</g>)}
        {wagon(280, <g><rect className="fw s" x={12} y={-90} width={96} height={44} rx={5} /><path className="s" d="M12 -80h96" style={{ stroke: '#ff5600' }} /><rect className="f3" x={20} y={-74} width={40} height={6} rx={2} /><rect className="f3" x={20} y={-64} width={60} height={6} rx={2} /></g>)}
        {wagon(420, <g><path transform="translate(40 -88) scale(1.1)" d="M18 0L36 36H26L18 20L10 36H0z" fill="#fff" stroke="#fff" strokeWidth={1} /><circle className="fw" cx={90} cy={-62} r={10} /></g>)}
        {wagon(560, <g>{[0, 1, 2].map((i) => <g key={i}><rect className="fw s" x={12 + i * 34} y={-78} width={28} height={30} rx={3} /><path d={`M${18 + i * 34} -63l5 5 9-10`} fill="none" stroke="#16a34a" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" /></g>)}</g>)}
        {/* locomotive */}
        <g transform="translate(700 0)">
          <path className="fw s" d="M0 -10V-70h70l30 20v40z" />
          <rect className="f1 s" x={10} y={-62} width={34} height={26} rx={4} />
          <rect className="f2 s" x={56} y={-96} width={18} height={30} rx={3} />
          {[0, 1, 2].map((k) => <circle key={k} className="fc puff" style={{ animationDelay: `${k * 0.6}s`, animationDuration: '2s' }} cx={65} cy={-104} r={9} />)}
          <path className="f2 s" d="M100 -10l16 10H96z" />
          <text x={8} y={-18} style={{ font: '700 11px var(--font-sans)', fill: '#ff5600' }}>AAROH EXPRESS</text>
          {[22, 58, 88].map((cx) => <g key={cx} className="spin-f"><circle className="fc s" cx={cx} cy={0} r={11} /><path className="t" d={`M${cx - 11} 0h22M${cx} -11v22`} style={{ stroke: '#ff5600' }} /></g>)}
          <circle className="fw blink" cx={100} cy={-46} r={5} />
        </g>
      </g>
    </g>
  )
}

export function StudioLine({ className }: { className?: string }) {
  const cable = `M0 70 Q ${W / 2} 150 ${W} 70`
  return (
    <svg className={'sl ' + (className ?? '')} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax meet" role="img" aria-label="The Aaroh studio line: research, strategy, brand, design, build and launch, with a train carrying the work through">
      <style>{CSS}</style>
      {/* sky: sun, clouds, birds */}
      <g transform="translate(2160 90)">
        <g className="spin" style={{ animationDuration: '40s' }}>{Array.from({ length: 16 }, (_, i) => <line key={i} className="t" x1={0} y1={-58} x2={0} y2={-74} transform={`rotate(${i * 22.5})`} />)}</g>
        <circle className="fc" r={44} opacity={0.95} />
      </g>
      <Cloud y={40} s={1.2} dur={140} delay={0} /><Cloud y={110} s={0.8} dur={110} delay={40} /><Cloud y={60} s={1} dur={170} delay={95} /><Cloud y={160} s={0.6} dur={90} delay={20} /><Cloud y={20} s={0.9} dur={150} delay={120} />
      {[[300, 180], [340, 160], [1100, 120], [1130, 140], [1900, 200]].map(([bx, by], i) => (
        <g key={i} className="cloud" style={{ animationDuration: `${60 + i * 7}s`, animationDelay: `${-i * 13}s` }}><path className="s" d={`M${bx - 300} ${by}q6 -6 12 0q6 -6 12 0`} /></g>
      ))}
      {/* cable car line overhead */}
      <path id="sl-cable" className="t" d={cable} />
      <path className="t" d={`M0 78 Q ${W / 2} 158 ${W} 78`} opacity={0.4} />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <g>
            <line className="s" x1={0} y1={0} x2={0} y2={18} />
            <rect className="fw s" x={-20} y={18} width={40} height={30} rx={8} />
            <rect className="f1" x={-14} y={24} width={12} height={10} rx={2} /><rect className="f1" x={2} y={24} width={12} height={10} rx={2} />
            <animateMotion dur="38s" repeatCount="indefinite" begin={`${-i * 9.5}s`}><mpath href="#sl-cable" /></animateMotion>
          </g>
        </g>
      ))}
      {/* far hills */}
      <path className="f1" d={`M0 ${GROUND} C 200 400 380 420 560 430 S 900 380 1160 420 S 1600 390 1800 425 S 2200 400 ${W} 420 V ${GROUND} Z`} opacity={0.7} />

      <Research x={40} />
      <Strategy x={430} />
      <Brand x={830} />
      <Design x={1150} />
      <Build x={1610} />
      <Launch x={2020} />

      {/* ground, trees, people */}
      <line className="s" x1={0} y1={GROUND} x2={W} y2={GROUND} />
      {[[400, 1, 0], [800, 0.8, 1], [1120, 1.1, 2], [1580, 0.9, 0.5], [1990, 1, 1.5], [2380, 0.85, 0.8], [20, 0.9, 1.2]].map(([tx, s, d]) => <Tree key={tx} x={tx} s={s} d={d} />)}
      <Person dur={80} delay={0} /><Person dur={95} delay={30} flip /><Person dur={70} delay={50} /><Person dur={110} delay={80} flip />

      {/* the railway */}
      <rect className="f2" x={0} y={GROUND + 2} width={W} height={H - GROUND} />
      <line x1={0} y1={512} x2={W} y2={512} stroke="#fff" strokeWidth={2} />
      <line x1={0} y1={520} x2={W} y2={520} stroke="#fff" strokeWidth={12} strokeDasharray="4 22" opacity={0.45} />
      <Train />
      <line x1={0} y1={511} x2={W} y2={511} stroke="#fff" strokeWidth={2.5} />
    </svg>
  )
}
