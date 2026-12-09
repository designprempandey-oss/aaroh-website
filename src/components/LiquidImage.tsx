import * as React from 'react'
import { cn } from '@/lib/utils'

/**
 * A picture or a looping video that turns to liquid when you hover it: the
 * surface ripples like cloth and swells toward the cursor, then settles back
 * flat. `strength` scales the ripple; `parallax` lets the picture drift a
 * little toward the cursor. One small WebGL canvas; a video keeps drawing
 * while it is on screen, a still only while it moves. Falls back to the
 * plain element without WebGL or with reduced motion.
 */

const VERT = `attribute vec2 p; varying vec2 v; void main(){ v = p * .5 + .5; v.y = 1. - v.y; gl_Position = vec4(p, 0., 1.); }`
const FRAG = `precision mediump float;
varying vec2 v;
uniform sampler2D img;
uniform vec2 res, isz, m, px;
uniform float t, h, k, z;
vec2 cover(vec2 uv){
  float ra = res.x / res.y, ia = isz.x / isz.y;
  vec2 s = ra > ia ? vec2(1., ia / ra) : vec2(ra / ia, 1.);
  uv = (uv - .5) / z + .5 + px;
  return vec2((uv.x - .5) * s.x + .5, clamp(uv.y, 0., 1.) * s.y);   // object-fit: cover, anchored to the top
}
void main(){
  vec2 uv = v;
  vec2 d = uv - m; d.x *= res.x / res.y;
  float r = length(d);
  float bulge = exp(-r * r * 7.) * h;
  float w1 = sin(uv.y * 8. + t * 4.2 + uv.x * 2.5), w2 = cos(uv.x * 6. - t * 3.4 + uv.y * 2.);
  vec2 off = (vec2(w1, w2) * .009 * h + vec2(w2, w1) * .016 * bulge - normalize(d + 1e-4) * bulge * .022) * k;
  gl_FragColor = vec4(texture2D(img, cover(uv + off)).rgb, 1.);
}`

type Props = { src: string; video?: string; /** sample this already-playing video instead of loading one */ from?: () => HTMLVideoElement | null; alt?: string; active: boolean; className?: string; strength?: number; parallax?: number }

export function LiquidImage({ src, video, from, alt = '', active, className, strength = 1, parallax = 0 }: Props) {
  const host = React.useRef<HTMLDivElement>(null)
  const st = React.useRef({ on: false, wake: () => {} })
  const [gl, setGl] = React.useState(true)
  const opts = React.useRef({ strength, parallax }); opts.current = { strength, parallax }

  React.useEffect(() => {
    /* nothing (no WebGL, no video) is set up until the frame comes near the screen */
    const el = host.current
    if (!el) return
    let cleanup: (() => void) | void
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { near.disconnect(); cleanup = setup() } }, { rootMargin: '300px' })
    near.observe(el)
    return () => { near.disconnect(); cleanup?.() }
  }, [src, video])

  const setup = (): (() => void) | void => {
    const el = host.current
    if (!el) return
    /* a fresh canvas each run, so a lost context is never reused */
    const canvas = document.createElement('canvas')
    canvas.className = 'absolute inset-0 size-full opacity-0 transition-opacity duration-300'; canvas.setAttribute('aria-hidden', 'true')
    const g = canvas.getContext('webgl', { premultipliedAlpha: false, antialias: false, powerPreference: 'low-power' })
    if (!g || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setGl(false); return }
    const sh = (type: number, s: string) => { const o = g.createShader(type)!; g.shaderSource(o, s); g.compileShader(o); return o }
    const prog = g.createProgram()!; g.attachShader(prog, sh(g.VERTEX_SHADER, VERT)); g.attachShader(prog, sh(g.FRAGMENT_SHADER, FRAG)); g.linkProgram(prog)
    if (!g.getProgramParameter(prog, g.LINK_STATUS)) { setGl(false); return }
    el.appendChild(canvas); setGl(true)
    g.useProgram(prog)
    const buf = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, buf); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW)
    const loc = g.getAttribLocation(prog, 'p'); g.enableVertexAttribArray(loc); g.vertexAttribPointer(loc, 2, g.FLOAT, false, 0, 0)
    const U = (n: string) => g.getUniformLocation(prog, n)
    const u = { res: U('res'), isz: U('isz'), m: U('m'), px: U('px'), t: U('t'), h: U('h'), k: U('k'), z: U('z') }
    const tex = g.createTexture(); g.bindTexture(g.TEXTURE_2D, tex)
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE)

    let iw = 1, ih = 1, ready = false, raf = 0, h = 0, t = 0, last = 0, seen = false, shown = false
    const m = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 }
    let vid: HTMLVideoElement | null = from?.() ?? null
    const own = !vid && !!video
    if (own) { vid = document.createElement('video'); vid.muted = true; vid.loop = true; vid.playsInline = true; vid.preload = 'auto'; vid.src = video! }
    const upload = (s: TexImageSource, w: number, hh: number) => { iw = w; ih = hh; g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, s); ready = true }
    const im = new Image(); im.crossOrigin = 'anonymous'; im.src = src
    im.onload = () => { if (!vid || vid.readyState < 2) { upload(im, im.naturalWidth, im.naturalHeight); size(); draw() } }

    const size = () => { const d = Math.min(1.5, devicePixelRatio || 1); canvas.width = Math.max(1, el.clientWidth * d); canvas.height = Math.max(1, el.clientHeight * d); g.viewport(0, 0, canvas.width, canvas.height) }
    const draw = () => {
      if (!ready) return
      const { strength: k, parallax: p } = opts.current
      g.uniform2f(u.res, el.clientWidth, el.clientHeight); g.uniform2f(u.isz, iw, ih); g.uniform2f(u.m, m.x, m.y); g.uniform1f(u.t, t); g.uniform1f(u.h, h)
      g.uniform1f(u.k, k); g.uniform1f(u.z, 1 + p * 2); g.uniform2f(u.px, (m.x - 0.5) * p * h, (m.y - 0.5) * p * h)
      g.drawArrays(g.TRIANGLES, 0, 3)
      if (!shown) { shown = true; canvas.style.opacity = '1' }
    }
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now; t += dt
      h += ((st.current.on ? 1 : 0) - h) * Math.min(1, dt * 9)
      m.x += (m.tx - m.x) * Math.min(1, dt * 14); m.y += (m.ty - m.y) * Math.min(1, dt * 14)
      if (vid && vid.readyState >= 2 && !vid.paused) upload(vid, vid.videoWidth, vid.videoHeight)
      draw()
      raf = (vid && (seen || !own)) || st.current.on || h > 0.003 ? requestAnimationFrame(frame) : 0
      if (!raf) { h = 0; draw() }
    }
    const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame) } }
    st.current.wake = wake
    const move = (e: PointerEvent) => { const r = el.getBoundingClientRect(); m.tx = (e.clientX - r.left) / r.width; m.ty = (e.clientY - r.top) / r.height }
    el.addEventListener('pointermove', move)
    const ro = new ResizeObserver(() => { size(); draw() }); ro.observe(el)
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting
      if (vid && own) { if (seen) { vid.play().catch(() => {}); wake() } else vid.pause() }
    }, { rootMargin: '80px' })
    io.observe(el)
    if (st.current.on) wake()
    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); el.removeEventListener('pointermove', move); im.onload = null
      if (vid && own) { vid.pause(); vid.removeAttribute('src'); vid.load() }
      g.deleteTexture(tex); g.deleteProgram(prog); g.getExtension('WEBGL_lose_context')?.loseContext(); canvas.remove()
    }
  }

  React.useEffect(() => { st.current.on = active; st.current.wake() }, [active])

  return (
    <div ref={host} className={cn('relative overflow-hidden', className)}>
      {!gl && video
        ? <video src={video} poster={src} muted loop autoPlay playsInline aria-label={alt} className="absolute inset-0 size-full object-cover object-top" />
        : <img src={src} alt={alt} loading="lazy" draggable={false} className="absolute inset-0 size-full object-cover object-top" />}
    </div>
  )
}
