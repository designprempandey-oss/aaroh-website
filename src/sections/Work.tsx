import { HugeiconsIcon } from '@hugeicons/react'
import { Briefcase01Icon } from '@hugeicons/core-free-icons'
import { work } from '@/content'
import { CASES } from '@/cases'
import { Rail, SectionHead, Reveal, RevealItem, TextLink } from '@/components/primitives'
import { CaseCard, RHYTHM, ROW_COVER } from '@/components/CaseCard'
import { href } from '@/lib/route'

/** Case studies on the home page: every project, two to a row. Slide across a
 *  card to flip through its work; press it and the page turns to its story. */
export function Work() {
  return (
    <Rail id="work" inner="px-5 py-16 md:px-10 md:py-24">
      <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
        <SectionHead label="Case studies" icon={<HugeiconsIcon icon={Briefcase01Icon} size={16} />} title={work.title} align="left" />
        <TextLink href={href('/work')} className="shrink-0">{work.all}</TextLink>
      </div>
      <Reveal className="relative mt-10 grid gap-x-5 gap-y-10 md:grid-cols-12 md:gap-y-12" stagger={0.08}>
        {CASES.map((c, i) => <RevealItem key={c.slug} className={RHYTHM[i % 4]}><CaseCard c={c} size={ROW_COVER} /></RevealItem>)}
      </Reveal>
    </Rail>
  )
}
