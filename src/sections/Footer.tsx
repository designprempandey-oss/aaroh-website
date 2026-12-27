import * as React from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { HugeiconsIcon } from '@hugeicons/react'
import { VolumeHighIcon, VolumeOffIcon, PlayCircle02Icon, PauseCircleIcon, Copy01Icon, Tick02Icon } from '@hugeicons/core-free-icons'
import { footer } from '@/content'
import { Logo } from '@/components/primitives'
import { BackToTop } from '@/components/Stairs'
import type { Icon } from '@/components/kit'
import { useCalm, setCalm } from '@/lib/calm'
import { isMuted, setMuted, onMute, sfx } from '@/lib/sfx'
import { iconOn, iconOff, iconSwap } from '@/lib/motion'
import { goHome } from '@/lib/mark-turn'
import { href } from '@/lib/route'

const EMAIL = footer.email
const MOD = /Mac|iP/.test(navigator.platform) ? '⌘' : 'Ctrl'

/** the address, one press from the clipboard; it's still a mail link */
function Email() {
  const [ok, setOk] = React.useState(false), t = React.useRef(0)
  const copy = () => { navigator.clipboard?.writeText(EMAIL).then(() => { setOk(true); sfx('copied'); clearTimeout(t.current); t.current = window.setTimeout(() => setOk(false), 1800) }).catch(() => { window.location.href = 'mailto:' + EMAIL }) }
  return (
    <span className="mt-6 inline-flex max-w-full items-center rounded-full border border-line bg-card pl-4 transition-colors duration-150 hover:border-line-2">
      <a href={'mailto:' + EMAIL} className="min-w-0 py-2 text-[14.5px] tracking-[-0.01em] text-ink-2 [overflow-wrap:anywhere] hover:text-ink">{EMAIL}</a>
      <button type="button" data-sound="none" onClick={copy} aria-label={ok ? 'Copied' : 'Copy the email address'} className="press grid size-10 shrink-0 place-items-center rounded-full text-muted hover:text-ink">
        <span className="grid" aria-hidden="true">
          <motion.span initial={false} animate={ok ? iconOff : iconOn} transition={iconSwap} className="[grid-area:1/1]"><HugeiconsIcon icon={Copy01Icon} size={16} strokeWidth={1.7} /></motion.span>
          <motion.span initial={false} animate={ok ? iconOn : iconOff} transition={iconSwap} className="text-green [grid-area:1/1]"><HugeiconsIcon icon={Tick02Icon} size={17} strokeWidth={2.2} /></motion.span>
        </span>
      </button>
      <span role="status" className="sr-only">{ok ? 'Email address copied' : ''}</span>
    </span>
  )
}

/** A setting you can turn off: sound, motion. It says what it is now, and remembers. */
function Setting({ on, set, name, icons }: { on: boolean; set: (v: boolean) => void; name: string; icons: [Icon, Icon] }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={name} onClick={() => set(!on)} className="press inline-flex h-9 items-center gap-2 rounded-full px-3 text-[13.5px] font-medium tracking-[-0.01em] text-muted hover:bg-fill-h hover:text-ink">
      <span className="grid" aria-hidden="true">{icons.map((ic, i) => <motion.span key={i} initial={false} animate={(i === 0) === on ? iconOn : iconOff} transition={iconSwap} className="[grid-area:1/1]"><HugeiconsIcon icon={ic} size={17} strokeWidth={1.7} /></motion.span>)}</span>
      <span className="grid text-left" aria-hidden="true"><span className="invisible [grid-area:1/1]">{name} off</span>
        <AnimatePresence initial={false}><motion.span key={String(on)} className="[grid-area:1/1]" initial={{ opacity: 0, y: on ? 5 : -5, filter: 'blur(2px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: on ? -5 : 5, filter: 'blur(2px)' }} transition={{ duration: 0.18 }}>{name} {on ? 'on' : 'off'}</motion.span></AnimatePresence></span>
    </button>
  )
}

export function Footer() {
  const calm = useCalm(), muted = React.useSyncExternalStore(onMute, isMuted, () => false)
  return (
    <footer className="relative px-4 md:px-10">
      <div className="rails wrap relative mx-auto border-t border-line px-5 pb-6 pt-12 md:px-10 md:pt-14">
        <span className="dot -left-[5px] -top-[5px]" /><span className="dot -right-[5px] -top-[5px]" />
        <div className="grid gap-x-10 gap-y-10 md:grid-cols-[minmax(0,1fr)_auto] lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1.5fr)_248px]">
          <div>
            <a href={href('/')} onClick={goHome} data-sound="none" className="inline-block text-ink" aria-label="Aaroh home"><Logo className="h-7 w-auto" /></a>
            <p className="mt-4 max-w-[30ch] text-[15px] leading-relaxed text-muted">{footer.tagline}</p>
            <Email />
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-8 gap-y-9 sm:grid-cols-3">
            {footer.cols.map((c) => (
              <div key={c.title}>
                <h2 className="text-[13px] font-medium text-muted">{c.title}</h2>
                <ul className="mt-3.5 flex flex-col gap-1">
                  {c.links.map((l) => { const away = /^https?:/.test(l.href); return (
                    <li key={l.label}><a href={l.href} {...(away ? { target: '_blank', rel: 'noreferrer' } : null)} className="group/f inline-flex items-center gap-1 py-[3px] text-[15px] text-ink-2 transition-colors duration-150 hover:text-ink">
                      <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0_1px] bg-[position:0_100%] bg-no-repeat transition-[background-size] duration-[230ms] ease-[var(--ease-release)] group-hover/f:bg-[length:100%_1px]">{l.label}</span>
                      {away && <><svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true" className="text-muted transition-transform duration-[230ms] ease-[var(--ease-release)] group-hover/f:-translate-y-[2px] group-hover/f:translate-x-[2px]"><path d="M4.5 11.5l7-7M5.5 4.5h6v6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg><span className="sr-only"> (opens in a new tab)</span></>}
                    </a></li>
                  ) })}
                </ul>
              </div>
            ))}
          </nav>
          <BackToTop className="self-start max-lg:col-span-full" />
        </div>
        <div className="mt-10 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-line pt-4 text-[13.5px] text-muted">
          <span>{footer.copyright} <span className="whitespace-nowrap">Made with care in India.</span></span>
          <span className="-ml-3 flex items-center gap-1 sm:-mr-3 sm:ml-0">
            <button type="button" onClick={() => window.dispatchEvent(new Event('aaroh:jump'))} className="press inline-flex h-9 items-center gap-2 rounded-full px-3 text-[13.5px] font-medium tracking-[-0.01em] text-muted hover:bg-fill-h hover:text-ink">Jump to<kbd className="text-ink-2 rounded-[6px] bg-fill-h px-1.5 py-0.5 font-sans text-[12px] max-md:hidden">{MOD} K</kbd></button>
            <Setting name="Sound" on={!muted} set={(v) => setMuted(!v)} icons={[VolumeHighIcon, VolumeOffIcon]} />
            <Setting name="Motion" on={!calm} set={(v) => setCalm(!v)} icons={[PlayCircle02Icon, PauseCircleIcon]} />
          </span>
        </div>
      </div>
    </footer>
  )
}
