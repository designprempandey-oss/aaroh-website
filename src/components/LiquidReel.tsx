import * as React from 'react'
import { asset } from '@/components/primitives'

/**
 * The work reel: two plain ticker rows (opposite directions) drawn in one
 * WebGL pass. In the middle it's a flat, sharp ticker. Toward each side
 * the picture bends like the inside of a cylinder (cards grow taller and
 * pack tighter) and slides under thick liquid glass: blurred, split into
 * a colour fringe, with a cool rim lighting the card edges.
 *
 * All the cards live in one texture atlas; the shader works out which card
 * (and which pixel of it) is under every screen pixel, so scrolling is just
 * two numbers per frame. Drag a row to throw it; hover slows it down. It
 * only draws while on screen.
 */

const VERT = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`

const FRAG = `#version 300 es
precision highp float;
uniform sampler2D atlas;
uniform vec2 res;        // canvas size, css px
uniform float dpr;
#define MAXN 24
uniform float cardH;     // card height (css px); every card is this tall, widths follow each picture
uniform float gap;
uniform float radius;
uniform vec2 off;        // scroll offset of each row (css px)
uniform vec2 cnt;        // cards in each row
uniform vec2 tot;        // each row's total width, in card heights
uniform float aw;        // atlas width, in card heights
uniform float pre[MAXN * 2];  // where each card starts in its row (card heights)
uniform float wid[MAXN * 2];  // each card's width (card heights)
uniform float glass;     // 0..1, how strong the edge glass is
out vec4 o;

float sdBox(vec2 q, vec2 b, float r){ vec2 d = abs(q) - b + r; return length(max(d, 0.)) + min(max(d.x, d.y), 0.) - r; }

// what the flat ticker shows at content point c: colour, and distance to the card edge
vec4 ticker(vec2 c, out float sd){
  float rowH = cardH + gap;
  float top = res.y * .5 - (cardH * 2. + gap) * .5;
  float ly = c.y - top;
  float row = floor(ly / rowH);
  sd = 1e3;
  if (row < 0. || row > 1.) return vec4(0.);
  float yIn = ly - row * rowH;
  bool r0 = row < .5;
  float n = r0 ? cnt.x : cnt.y;
  float strip = (r0 ? tot.x : tot.y) * cardH + n * gap;
  float sx = c.x + (r0 ? off.x : off.y);
  sx = sx - strip * floor(sx / strip);
  int base = r0 ? 0 : MAXN;
  float st = 0., w = 0., p0 = 0.;
  for (int k = 0; k < MAXN; k++) {
    if (float(k) >= n) break;
    float s0 = pre[base + k] * cardH + float(k) * gap;
    w = wid[base + k] * cardH; p0 = pre[base + k]; st = s0;
    if (sx < s0 + w + gap) break;
  }
  float xIn = sx - st;
  vec2 card = vec2(w, cardH);
  sd = sdBox(vec2(xIn, yIn) - card * .5, card * .5, radius);
  if (sd > 1.5) return vec4(0.);
  vec2 uv = vec2((p0 + clamp(xIn / w, 0., 1.) * (w / cardH)) / aw, (row + clamp(yIn / cardH, 0., 1.)) * .5);
  vec3 col = texture(atlas, uv).rgb;
  return vec4(col, 1.);
}

void main(){
  vec2 px = vec2(gl_FragCoord.x, res.y * dpr - gl_FragCoord.y) / dpr;
  float d = (px.x - res.x * .5) / (res.x * .5);
  float a = abs(d);
  float e = smoothstep(.56, 1., a) * glass;
  // cylinder bend: taller and tighter toward the sides
  float s = 1. + .2 * a * a + .26 * e * e;   // max 1.46: the canvas has room for the tallest edge cards, so nothing is cut
  float g = a + .30 * e * e;
  vec2 c = vec2(res.x * .5 + sign(d) * g * res.x * .5, res.y * .5 + (px.y - res.y * .5) / s);
  float aa = .9 * s;

  float sd;
  vec4 base = ticker(c, sd);
  float mask = 1. - smoothstep(-aa, aa, sd);
  vec3 col = base.rgb;

  if (e > .002) {
    // liquid glass: a small disc blur with the channels pulled apart outward
    float br = e * 7.;
    vec2 ch = vec2(sign(d) * e * 6., 0.);
    vec3 acc = vec3(0.); float w = 0.; float m = 0.;
    for (int k = 0; k < 7; k++) {
      float t = float(k) * 2.39996;
      vec2 o2 = k == 0 ? vec2(0.) : vec2(cos(t), sin(t)) * br * sqrt(float(k) / 6.);
      float sr, sg, sb;
      vec4 r = ticker(c + o2 + ch, sr), gg = ticker(c + o2, sg), b = ticker(c + o2 - ch, sb);
      acc += vec3(r.r, gg.g, b.b);
      m += 1. - smoothstep(-aa * 2., aa * 2., sg);
      w += 1.;
    }
    col = acc / w;
    mask = max(mask, m / w);
    // a little brighter and richer under the glass
    float l = dot(col, vec3(.299, .587, .114));
    col = mix(vec3(l), col, 1. + .35 * e) * (1. + .06 * e);
    // cool rim along the card edges, like light caught in thick glass
    float rim = exp(-pow(max(sd + 1.5, 0.) / (3. + 5. * e), 2.)) * e;
    col += vec3(.55, .7, 1.) * rim * .55;
    // soft specular band near the outer edge
    col += vec3(1.) * smoothstep(.86, .99, a) * e * .12;
  }
  o = vec4(col * mask, mask);
}`

type Size = { h: number; gap: number; r: number }
const sizeFor = (vw: number): Size => (vw < 768 ? { h: 128, gap: 10, r: 12 } : { h: 208, gap: 16, r: 16 })
const MAXN = 24

/** a shot is an id from the home set, a full path (3:2), or a path with its width/height ratio */
export type ReelShot = string | { src: string; r: number; video?: string }
const srcOf = (s: ReelShot) => (typeof s !== 'string' ? s.src : s.includes('/') ? s : asset(`images/${s}.png`))
const ratioOf = (s: ReelShot) => (typeof s === 'string' ? 1.5 : Math.max(0.5, Math.min(2.4, s.r)))

function compile(gl: WebGL2RenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!
  gl.shaderSource(s, src); gl.compileShader(s)
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader')
  return s
}

export function LiquidReel({ shots, className }: { shots: ReelShot[]; className?: string }) {
  const host = React.useRef<HTMLDivElement>(null)
  const cv = React.useRef<HTMLCanvasElement>(null)
  const [fallback, setFallback] = React.useState(false)

  React.useEffect(() => {
    /* set up once the page has painted and the browser is idle, so the reel never holds up the first screen */
    let cleanup: (() => void) | void, gone = false
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (n: number) => void }
    const run = () => { if (!gone) cleanup = setup() }
    const idle = w.requestIdleCallback ? w.requestIdleCallback(run, { timeout: 1200 }) : window.setTimeout(run, 300)
    return () => { gone = true; if (w.cancelIdleCallback) w.cancelIdleCallback(idle); else clearTimeout(idle); cleanup?.() }
  }, [shots])

  const setup = (): (() => void) | void => {
    if (!host.current || !cv.current) return
    const el = host.current, canvas = cv.current
    const gl = canvas.getContext('webgl2', { antialias: false, premultipliedAlpha: true, alpha: true, powerPreference: 'low-power' })
    if (!gl) { setFallback(true); return }
    let prog: WebGLProgram
    try {
      prog = gl.createProgram()!
      gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG))
      gl.linkProgram(prog)
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('link')
    } catch (err) { console.warn('[LiquidReel]', err); setFallback(true); return }
    gl.useProgram(prog)
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    const U = (k: string) => gl.getUniformLocation(prog, k)
    const u = { res: U('res'), dpr: U('dpr'), cardH: U('cardH'), gap: U('gap'), radius: U('radius'), off: U('off'), cnt: U('cnt'), tot: U('tot'), aw: U('aw'), pre: U('pre'), wid: U('wid'), glass: U('glass') }

    /* the atlas: two rows of cards, all one height, each as wide as its picture */
    const per = Math.min(MAXN, Math.ceil(shots.length / 2))
    const rows = [shots.slice(0, per), shots.slice(per, per * 2)]
    while (rows[1].length < per) rows[1].push(rows[0][rows[1].length % per])
    const pre = new Float32Array(MAXN * 2), wid = new Float32Array(MAXN * 2), tot = [0, 0]
    rows.forEach((r, ri) => r.forEach((sh, ci) => { pre[ri * MAXN + ci] = tot[ri]; wid[ri * MAXN + ci] = ratioOf(sh); tot[ri] += ratioOf(sh) }))
    const AW = Math.max(tot[0], tot[1])
    const max = gl.getParameter(gl.MAX_TEXTURE_SIZE) as number
    /* card height in the atlas: smaller on phones, where the reel is shorter */
    const CH = Math.min(window.innerWidth < 768 ? 200 : 320, Math.floor(max / AW))
    const reduce0 = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const atlas = document.createElement('canvas'); atlas.width = Math.ceil(CH * AW); atlas.height = CH * 2
    const actx = atlas.getContext('2d')!
    actx.fillStyle = getComputedStyle(el).getPropertyValue('--paper-2') || '#eee'; actx.fillRect(0, 0, atlas.width, atlas.height)
    const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    let dirtyTex = true, dead = false
    const imgs: HTMLImageElement[] = []
    /* loops: each plays muted and is painted into its own slot of the atlas */
    const vids: { v: HTMLVideoElement; c: HTMLCanvasElement; x: number; y: number; src: string }[] = []
    rows.forEach((r, ri) => r.forEach((id, ci) => {
      const im = new Image(); im.decoding = 'async'; im.src = srcOf(id)
      /* decode off the main thread first, then paint it into the atlas */
      im.decode().then(() => {
        if (dead) return
        const x0 = pre[ri * MAXN + ci] * CH, CW = wid[ri * MAXN + ci] * CH
        const s = Math.max(CW / im.naturalWidth, CH / im.naturalHeight)
        const w = im.naturalWidth * s, h = im.naturalHeight * s
        actx.save(); actx.beginPath(); actx.rect(x0, ri * CH, CW, CH); actx.clip()
        actx.drawImage(im, x0 + (CW - w) / 2, ri * CH + (CH - h) / 2, w, h); actx.restore()
        dirtyTex = true; wake()
      }).catch(() => {})
      imgs.push(im)
      /* loops only on bigger screens: on phones the stills keep the reel light */
      if (typeof id !== 'string' && id.video && !reduce0 && window.innerWidth >= 768) {
        const v = document.createElement('video'); v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto'
        const c = document.createElement('canvas'); c.width = Math.max(2, Math.round(wid[ri * MAXN + ci] * CH)); c.height = CH
        vids.push({ v, c, x: Math.round(pre[ri * MAXN + ci] * CH), y: ri * CH, src: id.video })
      }
    }))

    let W = 0, H = 0, dpr = 1, S = sizeFor(window.innerWidth)
    const resize = () => {
      S = sizeFor(window.innerWidth)
      dpr = Math.min(2, window.devicePixelRatio || 1)
      W = el.clientWidth; H = el.clientHeight
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr)
      gl.viewport(0, 0, canvas.width, canvas.height)
      wake()
    }

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const off = [0, 0], mom: (number | null)[] = [null, null], dir = [1, -1]
    let hover = -1, drag = -1, visible = true, raf = 0, last = performance.now(), lastV = 0, lastT = -1e9
    const frame = (now: number) => {
      raf = 0
      const dt = Math.min(0.05, (now - last) / 1000); last = now
      for (let r = 0; r < 2; r++) {
        if (drag === r) continue
        const base = reduce ? 0 : 34 * dir[r] * (hover === r ? 0.25 : 1)
        const m = mom[r]
        if (m !== null) { off[r] += m * dt; mom[r] = m * Math.exp(-dt / 0.45); if (Math.abs(mom[r]!) < Math.abs(base) + 1) mom[r] = null } else off[r] += base * dt
      }
      /* stills arrive one by one: upload the atlas at most a few times a second, not once per picture */
      if (dirtyTex && now - lastT > 300) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas); dirtyTex = false; lastT = now }
      else if (dirtyTex) wakeSoon()
      if (vids.length && now - lastV > 40) {
        lastV = now
        for (const { v, c, x, y } of vids) {
          if (v.readyState < 2 || v.paused) continue
          const cx = c.getContext('2d')!, sc = Math.max(c.width / v.videoWidth, c.height / v.videoHeight)
          const w = v.videoWidth * sc, h = v.videoHeight * sc
          cx.drawImage(v, (c.width - w) / 2, 0, w, h)
          actx.drawImage(c, x, y); gl.texSubImage2D(gl.TEXTURE_2D, 0, x, y, gl.RGBA, gl.UNSIGNED_BYTE, c)
        }
      }
      gl.uniform2f(u.res, W, H); gl.uniform1f(u.dpr, dpr); gl.uniform1f(u.cardH, S.h); gl.uniform1f(u.gap, S.gap); gl.uniform1f(u.radius, S.r)
      const st0 = tot[0] * S.h + per * S.gap, st1 = tot[1] * S.h + per * S.gap
      gl.uniform2f(u.off, ((off[0] % st0) + st0) % st0, ((off[1] % st1) + st1) % st1)
      gl.uniform2f(u.cnt, per, per); gl.uniform2f(u.tot, tot[0], tot[1]); gl.uniform1f(u.aw, AW)
      gl.uniform1fv(u.pre, pre); gl.uniform1fv(u.wid, wid); gl.uniform1f(u.glass, 1)
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      if (visible && (!reduce || mom[0] !== null || mom[1] !== null || drag >= 0)) raf = requestAnimationFrame(frame)
    }
    const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame) } }
    let soon = 0
    const wakeSoon = () => { if (!soon) soon = window.setTimeout(() => { soon = 0; wake() }, 320) }
    /* the loops start a little after the page has loaded, so they never compete with the first screen */
    let vt = 0
    const startVids = () => { vt = window.setTimeout(() => vids.forEach(({ v, src }) => { v.src = src; if (visible) v.play().catch(() => {}) }), 2500) }
    if (document.readyState === 'complete') startVids(); else window.addEventListener('load', startVids, { once: true })

    const rowAt = (y: number) => (y - el.getBoundingClientRect().top < H / 2 ? 0 : 1)
    let sx = 0, so = 0, lx = 0, lt = 0, v = 0
    const move = (e: PointerEvent) => {
      if (drag < 0) { hover = rowAt(e.clientY); return }
      const t = performance.now(); off[drag] = so - (e.clientX - sx)
      v = -((e.clientX - lx) / Math.max(1, t - lt)) * 1000; lx = e.clientX; lt = t; wake()
    }
    const up = () => { if (drag < 0) return; mom[drag] = Math.max(-2400, Math.min(2400, v)); drag = -1; el.style.cursor = ''; wake() }
    const down = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return // touch: let the page scroll; the reel just plays
      drag = rowAt(e.clientY); mom[drag] = null; sx = lx = e.clientX; so = off[drag]; lt = performance.now(); v = 0
      el.style.cursor = 'grabbing'; el.setPointerCapture(e.pointerId)
    }
    const leave = () => { hover = -1 }
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('pointerleave', leave)
    const ro = new ResizeObserver(resize); ro.observe(el)
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; vids.forEach(({ v }) => (visible && v.src ? v.play().catch(() => {}) : v.pause())); if (visible) wake() }, { rootMargin: '100px' }); io.observe(el)
    resize()
    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); clearTimeout(soon); clearTimeout(vt); window.removeEventListener('load', startVids)
      el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); el.removeEventListener('pointerleave', leave)
      dead = true; vids.forEach(({ v }) => { v.pause(); v.removeAttribute('src'); v.load() })
      gl.deleteTexture(tex); gl.deleteBuffer(buf); gl.deleteProgram(prog)
    }
  }

  if (fallback) {
    return (
      <div className={className}>
        {[0, 1].map((r) => (
          <div key={r} className="flex gap-3 overflow-x-auto py-1.5 [scrollbar-width:none]">
            {shots.slice(r * 8, r * 8 + 8).map((id, k) => <img key={k} src={srcOf(id)} alt="" loading="lazy" className="h-[128px] w-auto shrink-0 rounded-[12px] object-cover md:h-[208px]" />)}
          </div>
        ))}
      </div>
    )
  }
  return (
    <div ref={host} className={className} style={{ cursor: 'grab', touchAction: 'pan-y' }} role="img" aria-label="Recent work: websites, products and brands we designed">
      <canvas ref={cv} className="block h-full w-full" />
    </div>
  )
}
