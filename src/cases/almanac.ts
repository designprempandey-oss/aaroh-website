import { loop, shot, type Case, type WalkData } from './types'

const walk: WalkData = {
  pages: [{ tab: 'almanac-concept.vercel.app', url: 'almanac-concept.vercel.app', tone: '#dedcfb', parts: [['almanac/hero', 'Hero'], ['almanac/problem', 'The problem'], ['almanac/said', 'What it does'], ['almanac/how', 'How it works'], ['almanac/brain', 'Company brain'], ['almanac/work', 'Use cases'], ['almanac/text', 'Text it the work'], ['almanac/stack', 'Your stack'], ['almanac/versus', 'Why Almanac'], ['almanac/safe', 'Security'], ['almanac/hire', 'Pricing'], ['almanac/tonight', 'First task'], ['almanac/foot', 'Footer']] }],
  stops: [
    { at: 'almanac/problem', title: 'The problem', body: '“Your company lives in forty tabs. And in your head.” A switch shows the same day without Almanac, then with it.' },
    { at: 'almanac/how', title: 'How it works', body: 'Connect once, it learns, then it works. Set it up tonight, and by morning it knows your company.' },
    { at: 'almanac/brain', title: 'Company brain', body: 'A wiki that writes itself. Every fact links back to the email, thread or meeting it came from, so you can check its homework.' },
    { at: 'almanac/work', title: 'Use cases by team', body: 'Founders, engineering, sales, ops. Each one is a finished piece of work, like a meeting brief or a list of tools nobody opens.' },
    { at: 'almanac/text', title: 'Text it the work', body: 'It runs on its own computer in the cloud and texts you back when it’s done. The phone in the middle is the whole explanation.' },
    { at: 'almanac/versus', title: 'Why Almanac', body: 'Set beside chat AI and workflow builders on the things a team cares about: does it remember, does it cite, does it work while you’re away.' },
    { at: 'almanac/hire', title: 'Pricing, as staff', body: 'If it’s an employee, the plans are staff badges: a starter shift, a full-time teammate, one who never clocks off.' },
  ],
}

export const almanac: Case = {
  slug: 'almanac',
  title: 'Showing an AI employee at work, *not just describing one.*',
  intro: 'An unsolicited website concept for Almanac, the AI employee that knows your company. Every section shows the product doing a real job.',
  facts: [['Company', 'Almanac'], ['Category', 'AI agents for teams'], ['What we made', 'Full landing page: copy, design, motion, build'], ['Status', 'A concept, not commissioned']],
  live: 'https://almanac-concept.vercel.app/',
  cover: { pages: walk.pages },
  chapters: [
    {
      id: 'why', label: 'Why we made it', title: 'The most crowded phrase *in software.*',
      lead: '“AI employee” is on every other landing page. Almanac does something specific: it remembers your company’s context across every tool and does the work before you ask.',
      body: ['Most AI agent sites say the same thing in the same layout: a gradient, a chat box, a logo strip. A site in this category has to make the difference visible in seconds. We wanted Almanac to feel like a calm, capable colleague, so every section shows a job being done instead of listing features.'],
    },
    {
      id: 'tabs', label: 'The opening', title: 'Forty tabs, *or one place.*',
      lead: 'The story starts with the reader’s own mess, because everyone recognises it.',
      body: ['Then the same day is shown twice: once without Almanac, once with. Everything further down the page is an answer to that one picture.'],
      blocks: [{ kind: 'toy', toy: 'tabs', cap: 'The idea behind the opening, redrawn small. Flip the switch to make the mess again.' }],
    },
    { id: 'page', label: 'The page', title: 'Every section *finishes a job.*', lead: 'A meeting brief, a filed bug, a cancelled subscription. You see the finished work first and the feature behind it second.', blocks: [{ kind: 'walk', walk }] },
    {
      id: 'motion', label: 'Motion', title: 'It moves like someone *who has it handled.*',
      lead: 'Motion stays quiet: words blur in, notifications land, numbers tick up. Nothing bounces for attention.',
      blocks: [{ kind: 'clips', items: [
        { name: 'Hero', note: 'Tools drift around the orb, and small jobs get done underneath it.', m: { ...loop('/media/almanac/almanac-hero-section', 1280, 886, 'The Almanac hero'), zoom: 1.17 } },
        { name: 'Bentos', note: 'Each card plays one job from start to finish, then rests.', m: loop('/media/almanac/almanac-bentos', 1280, 1014, 'The Almanac bento cards') },
        { name: 'Text it', note: 'A message goes out at night. The answer comes back done.', m: loop('/media/almanac/almanac-message', 1280, 714, 'Texting Almanac the work') },
        { name: 'Pricing', note: 'Three staff badges, hanging on their lanyards.', m: loop('/media/almanac/almanac-pricing', 1280, 1080, 'The Almanac pricing badges') },
        { name: 'Footer', note: 'Clouds roll in over the name.', m: loop('/media/almanac/almanac-footer', 1280, 798, 'The Almanac footer') },
      ] }],
    },
    {
      id: 'look', label: 'The look', title: 'Wisdom, *not hype.*',
      lead: 'A white page with glowing violet-to-cyan windows, a slow mesh gradient, fine rain lines and glass chips.',
      body: ['Greek pillars and painted clouds give an AI product a calm, stoic setting, closer to a library than a launch. The type is Inter Display, with Reckless serif for the words that matter.'],
      blocks: [{ kind: 'figs', cols: 2, items: [shot('almanac/brain', 'The company brain section, between pillars and clouds', 'Pillars, clouds and a window in the middle.'), shot('almanac/versus', 'The comparison table', 'The same light, saved for the column that matters.')] }],
    },
  ],
  end: { title: 'What we’d *do next.*', body: 'Carry the same storytelling into onboarding, so the first ten minutes in the product feel like the website promised.', note: 'This is a self-initiated concept. Almanac did not commission it, and it is not affiliated with them.' },
}
