import * as React from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Calendar03Icon, Copy01Icon, GridViewIcon, Home01Icon, Moon02Icon, PauseCircleIcon, Search01Icon, Sun03Icon, TextFontIcon, Image01Icon, VolumeHighIcon } from '@hugeicons/core-free-icons'
import type { Icon } from '@/components/kit'
import { CASES, coverOf } from '@/cases'
import { footer } from '@/content'
import { isCalm, setCalm, useCalm } from '@/lib/calm'
import { navigate } from '@/lib/route'
import { isMuted, setMuted, sfx } from '@/lib/sfx'
import { switchTheme, useTheme } from '@/lib/theme'
import { cn } from '@/lib/utils'

/* Jump anywhere: every page, section and case study, and the site's own switches, by typing
   a few letters. Opened with Cmd/Ctrl + K or from the footer. It is a keyboard tool, so
   nothing in it waits for an animation. */

type Item = { group: string; name: string; note?: string; icon?: Icon; pic?: string; words?: string; run: () => void }
const SECTIONS = [['problems', 'Problems we fix'], ['services', 'Services'], ['process', 'How working with us looks'], ['pricing', 'Pricing'], ['compare', 'Hire, agency, freelancer or Aaroh'], ['testimonials', 'What founders say'], ['guarantee', 'Our guarantee'], ['faq', 'Questions']] as const

function toSection(id: string) {
  const el = document.querySelector('[data-page="home"]') && document.getElementById(id)
  if (el) el.scrollIntoView({ behavior: isCalm() ? 'instant' : 'smooth', block: 'start' }); else navigate('/', undefined, '#' + id)
}

export function Jump({ onClose }: { onClose: () => void }) {
  const box = React.useRef<HTMLDialogElement>(null), list = React.useRef<HTMLDivElement>(null), id = React.useId()
  const { dark, setDark } = useTheme(), calm = useCalm(), muted = isMuted()
  const [q, setQ] = React.useState(''), [at, setAt] = React.useState(0)
  React.useEffect(() => { const d = box.current!; if (!d.open) d.showModal() }, [])
  const all: Item[] = [
    { group: 'Pages', name: 'Home', icon: Home01Icon, run: () => navigate('/') },
    { group: 'Pages', name: 'Work', note: 'All six case studies', words: 'case studies portfolio', icon: GridViewIcon, run: () => navigate('/work') },
    { group: 'Pages', name: 'Playground', note: 'Shots, loops and experiments', icon: Image01Icon, run: () => navigate('/playground') },
    { group: 'Pages', name: 'Book a call', note: '15 minutes, free', words: 'contact meeting talk', icon: Calendar03Icon, run: () => navigate('/book') },
    { group: 'Pages', name: 'Design system', words: 'tokens components type colour', icon: TextFontIcon, run: () => navigate('/system') },
    ...CASES.map((c) => ({ group: 'Case studies', name: c.name, note: c.line, words: `${c.kind} ${c.crafts.join(' ')}`, pic: coverOf(c.slug).thumb, run: () => navigate(`/work/${c.slug}`) })),
    ...SECTIONS.map(([k, name]) => ({ group: 'On the home page', name, run: () => toSection(k) })).map((s, i) => ({ ...s, words: ['', '', 'steps', 'cost price plans', 'compare', 'testimonials reviews', 'refund', 'faq help'][i] })),
    { group: 'This site', name: dark ? 'Switch to light' : 'Switch to dark', words: 'theme mode', icon: dark ? Sun03Icon : Moon02Icon, run: () => switchTheme(!dark, setDark) },
    { group: 'This site', name: muted ? 'Turn sound on' : 'Turn sound off', words: 'mute audio', icon: VolumeHighIcon, run: () => setMuted(!muted) },
    { group: 'This site', name: calm ? 'Turn motion on' : 'Turn motion off', words: 'animation reduce', icon: PauseCircleIcon, run: () => setCalm(!calm) },
    { group: 'This site', name: 'Copy our email', note: footer.email, words: 'contact mail', icon: Copy01Icon, run: () => { navigator.clipboard?.writeText(footer.email).then(() => sfx('copied')).catch(() => { location.href = 'mailto:' + footer.email }) } },
  ]
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean)
  /* a name that starts with what you typed comes first in its group */
  const hits = all.filter((i) => { const t = `${i.name} ${i.note ?? ''} ${i.words ?? ''}`.toLowerCase(); return terms.every((k) => t.includes(k)) })
  if (terms.length) hits.sort((a, b) => Number(b.name.toLowerCase().includes(terms[0])) - Number(a.name.toLowerCase().includes(terms[0])))
  const sel = Math.min(at, hits.length - 1)
  const pick = (i?: Item) => { if (!i) return; onClose(); requestAnimationFrame(i.run) }
  React.useEffect(() => { list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' }) }, [sel, q])
  const key = (e: React.KeyboardEvent) => {
    const d = ({ ArrowDown: 1, ArrowUp: -1 } as Record<string, number>)[e.key]
    if (d && hits.length) { e.preventDefault(); setAt((sel + d + hits.length) % hits.length) }
    else if (e.key === 'Enter' && !e.nativeEvent.isComposing) { e.preventDefault(); pick(hits[sel]) }
  }
  return (
    <dialog ref={box} aria-label="Jump anywhere" onClose={onClose} onClick={(e) => { if (e.target === e.currentTarget) onClose() }} data-sound="none"
      className="fixed left-1/2 top-[12svh] m-0 w-[min(600px,calc(100vw-24px))] max-w-none -translate-x-1/2 overflow-hidden rounded-card border border-line-2 bg-card p-0 text-ink shadow-[0_40px_90px_-30px_rgb(0_0_0/.55)] backdrop:bg-black/45">
      <label className="flex h-14 items-center gap-3 border-b border-line px-5 text-muted">
        <HugeiconsIcon icon={Search01Icon} size={18} strokeWidth={1.8} />
        <input autoFocus data-quiet="" value={q} onChange={(e) => { setQ(e.target.value); setAt(0) }} onKeyDown={key} placeholder="Where to?" role="combobox" aria-expanded="true" aria-controls={id} aria-activedescendant={hits.length ? `${id}-${sel}` : undefined} autoComplete="off" spellCheck={false}
          className="h-full min-w-0 flex-1 bg-transparent text-[16px] tracking-[-0.01em] text-ink outline-none placeholder:text-muted focus-visible:outline-none" />
        <button type="button" onClick={onClose} className="press t-micro rounded-tag bg-fill px-2 py-1 text-muted hover:bg-fill-h hover:text-ink">Esc</button>
      </label>
      <div ref={list} id={id} role="listbox" aria-label="Places" className="max-h-[min(52svh,440px)] overflow-y-auto overscroll-contain p-2">
        {hits.map((i, k) => (
          <React.Fragment key={i.group + i.name}>
            {!terms.length && i.group !== hits[k - 1]?.group && <p role="presentation" className="t-micro px-3 pb-1.5 pt-3 text-muted">{i.group}</p>}
            <div id={`${id}-${k}`} role="option" aria-selected={k === sel} onPointerMove={() => { if (k !== sel) setAt(k) }} onClick={() => pick(i)}
              className={cn('flex min-h-11 cursor-pointer items-center gap-3 rounded-ctl px-3 py-1.5', k === sel && 'bg-fill-h')}>
              <span className="grid h-8 w-11 shrink-0 place-items-center overflow-hidden rounded-tag bg-fill text-muted">
                {i.pic ? <img src={i.pic} alt="" className="size-full object-cover object-top" /> : i.icon ? <HugeiconsIcon icon={i.icon} size={16} strokeWidth={1.7} /> : <span className="text-[13px]">#</span>}
              </span>
              <span className="t-small shrink-0 text-ink">{i.name}</span>
              {i.note && <span className="t-label min-w-0 flex-1 truncate text-right text-muted max-sm:hidden">{i.note}</span>}
            </div>
          </React.Fragment>
        ))}
        {!hits.length && <p className="t-small px-3 py-8 text-center text-muted">Nothing called “{q}”. Try “pricing” or “logo”.</p>}
      </div>
      <p role="status" className="sr-only">{hits.length} {hits.length === 1 ? 'result' : 'results'}</p>
    </dialog>
  )
}
