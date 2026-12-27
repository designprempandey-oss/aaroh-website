/* Loops, painted.

   With two or more <video>s playing, Chrome takes the page for a video call and holds all of
   it at 30 frames a second: every drag, hover and scroll gets rougher. So the loops here play
   out of sight and are painted onto a canvas, and the page keeps the screen's own rate.
   One clock paints them all, and only when a video has a new picture. */

const on = new Set<Film>()
let raf = 0
const tick = () => { raf = on.size ? requestAnimationFrame(tick) : 0; on.forEach((f) => f.paint()) }

export class Film {
  private v: HTMLVideoElement | null = null
  private x: CanvasRenderingContext2D | null = null
  private fresh = false
  private shown = false
  private last = -1
  private wants = false
  /** @param say it started or stopped @param first its first picture is up */
  constructor(private c: HTMLCanvasElement, private src: string, private say: (playing: boolean) => void = () => {}, private first: () => void = () => {}) {}
  /** nothing is downloaded before the first play */
  play() {
    if (this.wants) return
    if (!this.v) {
      const v = (this.v = document.createElement('video')); v.muted = v.loop = v.playsInline = true; v.preload = 'auto'; v.src = this.src
      const next = () => { this.fresh = true; if (this.v === v) v.requestVideoFrameCallback(next) }
      if ('requestVideoFrameCallback' in v) v.requestVideoFrameCallback(next)
    }
    this.wants = true; on.add(this); if (!raf) raf = requestAnimationFrame(tick)
    const v = this.v
    v.play().then(() => { if (this.wants) this.say(true); else v.pause() }, () => {})
  }
  pause() { if (!this.wants) return; this.wants = false; on.delete(this); this.v?.pause(); this.say(false) }
  /** let go of the video and its decoder */
  end() { this.wants = false; on.delete(this); const v = this.v; this.v = null; if (v) { v.pause(); v.removeAttribute('src'); v.load() } }
  paint() {
    const v = this.v, c = this.c
    if (!v || v.readyState < 2) return
    /* browsers without the frame signal: the clock moved by about one picture */
    if (!('requestVideoFrameCallback' in v)) this.fresh = Math.abs((v as HTMLVideoElement).currentTime - this.last) > 0.03
    if (!this.fresh && this.shown) return
    if (!this.x) {
      /* no more pixels than the screen can show */
      const k = Math.min(1, (Math.max(c.clientWidth, (c.clientHeight * v.videoWidth) / v.videoHeight) * Math.min(2, devicePixelRatio)) / v.videoWidth || 1)
      c.width = Math.round(v.videoWidth * k); c.height = Math.round(v.videoHeight * k)
      this.x = c.getContext('2d', { alpha: false })
    }
    this.x?.drawImage(v, 0, 0, c.width, c.height); this.fresh = false; this.last = v.currentTime
    if (!this.shown) { this.shown = true; this.first() }
  }
}
