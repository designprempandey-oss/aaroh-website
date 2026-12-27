/* Focus given back by code. Browsers draw the focus ring whenever a script moves focus,
   even after a tap; people using the keyboard need the ring, people using a pointer do not. */
let keys = false
if (typeof window !== 'undefined') {
  window.addEventListener('keydown', () => { keys = true }, true)
  window.addEventListener('pointerdown', () => { keys = false }, true)
}
/** put focus back on `el`, with a ring only for someone on the keyboard */
export function giveBack(el: HTMLElement | null | undefined) {
  if (!el?.isConnected) return
  if (!keys) { el.dataset.quiet = ''; el.addEventListener('blur', () => { delete el.dataset.quiet }, { once: true }); window.addEventListener('keydown', () => { delete el.dataset.quiet }, { once: true, capture: true }) }
  el.focus({ preventScroll: true })
}
