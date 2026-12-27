import { type Case, type WalkData, type WalkPage } from './types'

const page: WalkPage = { tab: 'DevlopAI', url: 'DevlopAI', dark: true, tone: '#ddd6f5', parts: [['devlop-ai/hero', 'Hero'], ['devlop-ai/steps', 'How it works'], ['devlop-ai/bento', 'What it does'], ['devlop-ai/makers', 'Apps by makers'], ['devlop-ai/plans', 'Plans'], ['devlop-ai/faq', 'Questions']] }
const walk: WalkData = {
  pages: [page],
  stops: [
    { at: 'devlop-ai/hero', title: 'You could start typing', body: '“From idea to app. Instantly.” Under it, a prompt box with an example already in it, a model selector and one bright button. No screenshot could say it faster.' },
    { at: 'devlop-ai/steps', title: 'Three steps, three pictures', body: 'Describe your idea, watch it build live, preview and export. A loader, a magic wand, a rocket: you can follow it without reading.' },
    { at: 'devlop-ai/bento', title: 'Features you can hold', body: 'A phone, a timer stopped at 00:59, a bolt for the backend. Every feature became an object, so the grid reads like a shelf.' },
    { at: 'devlop-ai/makers', title: 'Room for your own idea', body: 'A carousel of apps by other makers: a travel planner, a fitness coach, a course marketplace. You start picturing yours between them.' },
    { at: 'devlop-ai/plans', title: 'Plans that describe you', body: '“Test the magic.” “For solo builders and indie makers.” “For MVPs and startups.” You find yourself before you compare prices.' },
    { at: 'devlop-ai/faq', title: 'Plain answers', body: '“Do I need to know how to code?” “Can I export my app?” The questions someone without a dev team really has.' },
  ],
}

export const devlopAi: Case = {
  slug: 'devlop-ai',
  title: 'Making “build an app with one prompt” *feel real.*',
  intro: 'DevlopAI turns a sentence into a working Android and iOS app. We designed a landing page that shows the magic instead of describing it.',
  facts: [['Client', 'DevlopAI'], ['Industry', 'AI app builder, no code'], ['What we did', 'Landing page design'], ['What it makes', 'Android and iOS apps from a prompt']],
  cover: { pages: [page] },
  quote: { text: 'Prem did a really great job. Designs were super cool and clean, loved the overall vibe. He was quick, shared updates regularly, and *understood what we needed*.', name: 'Abdul', role: 'Founder, DevlopAI', avatar: 'VZHkKjuO4B8MVem7Z4e6cfPA0.png', logo: 'logo-devlop.svg' },
  chapters: [
    {
      id: 'brief', label: 'The brief', title: 'Everyone says *“idea to app”.*',
      lead: 'DevlopAI lets anyone describe an app in plain English and get a real mobile app back, with a backend, ready to preview and export. No code, no dev team.',
      body: ['The catch is that every AI builder says some version of that sentence. For solo builders and indie makers, the promise had stopped meaning much. The page had to prove it, not repeat it.'],
      blocks: [
        { kind: 'hard', items: [['A crowded promise', 'Every AI builder says it. Ours had to be believed at a glance.'], ['A non-technical audience', 'Solo builders need to get the product in one look, without jargon.'], ['Free to paid', 'Starting free had to be effortless, and upgrading had to feel natural.']] },
        { kind: 'quote' },
      ],
    },
    {
      id: 'idea', label: 'The idea', title: 'The product *is the hero.*',
      lead: 'The prompt box sits right in the hero, so the first thing a visitor sees is the product itself: type an idea, pick a style, build.',
      body: ['Everything around it stays dark, calm and premium. The violet light only turns up where something is happening, so your eye always knows where to go.'],
      blocks: [{ kind: 'toy', toy: 'prompt', cap: 'A small sketch of that idea, made for this page. Pick one and watch it take shape.' }],
    },
    { id: 'page', label: 'The page', title: 'From the prompt box *to pricing.*', lead: 'Six sections, and each one answers the next question a maker would ask.', blocks: [{ kind: 'walk', walk }] },
    {
      id: 'choices', label: 'Decisions', title: 'What we chose, *and why.*',
      lead: 'Everything had to make sense to someone who has never opened a code editor.',
      blocks: [{ kind: 'chose', rows: [
        ['The prompt box in the hero', 'It explains the product in one look and there is no jargon to learn.', 'A headline and a “Get started” button'],
        ['Features as objects', 'A timer at 00:59 says “ready in 60 seconds” faster than the words do.', 'A grid of line icons'],
        ['Real-looking apps by makers', 'A visitor pictures their own idea in the row.', 'A wall of logos'],
        ['Plans named for people', 'Upgrading feels natural when the next plan describes you.', 'Basic, Plus, Premium'],
      ] }],
    },
  ],
  end: { title: 'The whole page, *one idea.*', body: 'We designed the full landing page, from the hero prompt box to pricing, and shared updates all the way through.', note: 'DevlopAI’s own results belong to DevlopAI.' },
}
