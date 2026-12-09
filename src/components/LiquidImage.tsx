import * as React from 'react'
import { cn } from '@/lib/utils'

/**
 * An image that turns to liquid when you hover it: the surface ripples like
 * cloth, bulges toward the cursor and its colours split a little at the
 * crests. Settles back to a flat, sharp picture when the pointer leaves.
 * One small WebGL canvas, drawn only while it moves; falls back to <img>.
 */

const VERT = `attribute vec2 p; varying vec2 v; void main(){ v = p * .5 + .5; v.y = 1. - v.y; gl_Position = vec4(p, 0., 1.); }`
const FRAG = `precision highp float;
varying vec2 v;
uniform sampler2D img;
uniform vec2 res, isz, m;
uniform float t, h;
vec2 cover(vec2 uv){
  float ra = res.x / res.y, ia = isz.x / isz.y;
  vec2 s = ra > ia ? vec2(1., ia / ra) : vec2(ra / ia, 1.);
  return vec2((uv.x - .5) * s.x + .5, uv.y * s.y);   // like object-fit: cover, anchored to the top
}
void main(){
  vec2 uv = v;
  vec2 d = uv - m; d.x *= res.x / res.y;
  float r = length(d);
  float bulge = exp(-r * r * 6.) * h;
  // cloth: two slow waves crossing, strongest near the cursor
  float w1 = sin(uv.y * 9. + t * 2.2 + uv.x * 3.) , w2 = cos(uv.x * 7. - t * 1.7 + uv.y * 2.);
  vec2 off = vec2(w1, w2) * .012 * h + vec2(w2, w1) * .02 * bulge;
  off -= normalize(d + 1e-4) * bulge * .03;
  vec2 q = uv + off;
  float ca = .004 * h + .006 * bulge;
  vec3 col = vec3(texture2D(img, cover(q + vec2(ca, 0.))).r, texture2D(img, cover(q)).g, texture2D(img, cover(q - vec2(ca, 0.))).b);
  // a soft sheen along the crests
  col += (w1 * .5 + .5) * .05 * h;
  gl_FragColor = vec4(col, 1.);
}`

export function LiquidImage({ src, alt = '', active, className }: { src: string; alt?: string; active: boolean; className?: string }) {
  const host = React.useRef<HTMLDivElement>(null)
  const st = React.useRef({ on: false, wake: () => {} })
  const [gl, setGl] = React.useState(true)

  React.useEffect(() => {
    const el = host.current
    if (!el) return
    /* a fresh canvas each run, so a lost context is never reused */
    const canvas = document.createElement('canvas'); canvas.className = 'absolute inset-0 size-full'; canvas.setAttribute('aria-hidden', 'true')
    const g = canvas.getContext('webgl', { premultipliedAlpha: false, antialias: false })
    if (!g || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setGl(false); return }
    el.appendChild(canvas); setGl(true)
    const sh = (type: number, s: string) => { const o = g.createShader(type)!; g.shaderSource(o, s); g.compileShader(o); return o }
    const prog = g.createProgram()!; g.attachShader(prog, sh(g.VERTEX_SHADER, VERT)); g.attachShader(prog, sh(g.FRAGMENT_SHADER, FRAG)); g.linkProgram(prog)
    if (!g.getProgramParameter(prog, g.LINK_STATUS)) { canvas.remove(); setGl(false); return }
    g.useProgram(prog)
    const buf = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, buf); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW)
    const loc = g.getAttribLocation(prog, 'p'); g.enableVertexAttribArray(loc); g.vertexAttribPointer(loc, 2, g.FLOAT, false, 0, 0)
    const U = (k: string) => g.getUniformLocation(prog, k)
    const u = { res: U('res'), isz: U('isz'), m: U('m'), t: U('t'), h: U('h') }
    const tex = g.createTexture(); g.bindTexture(g.TEXTURE_2D, tex)
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE)
    let iw = 1, ih = 1, ready = false, raf = 0, h = 0, t = 0, last = 0
    const m = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 }
    const im = new Image(); im.crossOrigin = 'anonymous'; im.src = src
    im.onload = () => { iw = im.naturalWidth; ih = im.naturalHeight; g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, im); ready = true; size(); draw() }
    const size = () => { const d = Math.min(2, devicePixelRatio || 1); canvas.width = el.clientWidth * d; canvas.height = el.clientHeight * d; g.viewport(0, 0, canvas.width, canvas.height) }
    const draw = () => {
      if (!ready) return
      g.uniform2f(u.res, el.clientWidth, el.clientHeight); g.uniform2f(u.isz, iw, ih); g.uniform2f(u.m, m.x, m.y); g.uniform1f(u.t, t); g.uniform1f(u.h, h)
      g.drawArrays(g.TRIANGLES, 0, 3)
    }
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now; t += dt
      h += ((st.current.on ? 1 : 0) - h) * Math.min(1, dt * 4)
      m.x += (m.tx - m.x) * Math.min(1, dt * 8); m.y += (m.ty - m.y) * Math.min(1, dt * 8)
      draw()
      raf = st.current.on || h > 0.003 ? requestAnimationFrame(frame) : 0
      if (!raf) { h = 0; draw() }
    }
    st.current.wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame) } }
    const move = (e: PointerEvent) => { const r = el.getBoundingClientRect(); m.tx = (e.clientX - r.left) / r.width; m.ty = (e.clientY - r.top) / r.height }
    el.addEventListener('pointermove', move)
    const ro = new ResizeObserver(() => { size(); draw() }); ro.observe(el)
    return () => { cancelAnimationFrame(raf); ro.disconnect(); el.removeEventListener('pointermove', move); im.onload = null; g.deleteTexture(tex); g.deleteProgram(prog); g.getExtension('WEBGL_lose_context')?.loseContext(); canvas.remove() }
  }, [src])

  React.useEffect(() => { st.current.on = active; st.current.wake() }, [active])

  return (
    <div ref={host} className={cn('relative overflow-hidden', className)}>
      <img src={src} alt={alt} loading="lazy" className={cn('absolute inset-0 size-full object-cover object-top', gl && 'opacity-0')} />
    </div>
  )
}
