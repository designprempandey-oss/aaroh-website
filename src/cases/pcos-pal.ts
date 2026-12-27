import { loop, shot, type Case, type WalkData } from './types'

const walk: WalkData = {
  pages: [{ tab: 'pcospal.com', url: 'pcospal.com', tone: '#e6e1fb', parts: [['pcos-pal/hero', 'Hero'], ['pcos-pal/pain', 'If this sounds familiar'], ['pcos-pal/myth', 'Myth and reality'], ['pcos-pal/how', 'How it works'], ['pcos-pal/reviews', 'Reviews'], ['pcos-pal/faq', 'Questions'], ['pcos-pal/end', 'One next step']] }],
  stops: [
    { at: 'pcos-pal/hero', title: 'She’s in the middle of it', body: 'The old world on her left, the new one on her right. “Just lose weight” on one side, “This works for my body” on the other. The picture says it before a word is read.' },
    { at: 'pcos-pal/pain', title: 'Things she already knows', body: '“If this sounds familiar, you’re not alone.” Tried everything. The scale won’t budge. Cravings hit hard. Five cards, no product in any of them.' },
    { at: 'pcos-pal/myth', title: 'What she’s been told', body: 'Eight pieces of advice women with PCOS hear, in blue. The answer to each one sits on the same line, in pink.' },
    { at: 'pcos-pal/how', title: 'Only now, the product', body: 'Scan your food, see what works for your PCOS, choose with confidence. Three steps, shown on the real app.' },
    { at: 'pcos-pal/reviews', title: 'Other women, not us', body: '“Real women. Real relief.” Reviews from people who use the app, in a carousel you can leaf through.' },
    { at: 'pcos-pal/faq', title: 'The last doubts', body: '“I’ve tried everything. How is this different?” The questions are written the way a doubtful reader would ask them.' },
    { at: 'pcos-pal/end', title: 'One clear next step', body: 'The page ends with a single invitation and the window open.' },
  ],
}

export const pcosPal: Case = {
  slug: 'pcos-pal',
  title: 'A women’s health app that earns trust *from the first scroll.*',
  intro: 'PCOS Pal had a working app and a clear mission. We gave it a site, a character and an App Store page that speak to women who’ve been let down before.',
  facts: [['Client', 'PCOS Pal'], ['Industry', 'Women’s health, AI'], ['What we did', 'Landing page, copy, character, Framer build, App Store screenshots, ad creative'], ['When', 'January and February 2026, then ongoing']],
  live: 'https://pcospal.com',
  cover: { pages: walk.pages },
  quote: { text: 'Prem did a great job bringing our vision to life. He was very open to feedback and worked through multiple iterations without rushing the process. He also *took the initiative on the copy after researching our product*, and handled the Framer development smoothly.', name: 'Henry', role: 'Founder, PCOS Pal', avatar: 'hwJWhgA1S2iAt8IfV1F2IRU7M6Q.png', logo: 'logo-pcospal.svg' },
  chapters: [
    {
      id: 'brief', label: 'The brief', title: 'The app worked. *The page had to catch up.*',
      lead: 'PCOS Pal is an AI-powered app that helps women manage PCOS day to day. The product was ready. The way it was presented didn’t match it yet.',
      body: ['The hard part was never explaining the features. It was the reader. Women with PCOS have been through failed diets, generic trackers and advice that brushes them off, and one more wellness app promising change looks like more of the same.'],
      blocks: [
        { kind: 'hard', items: [['A skeptical audience', 'She has heard every promise already, and none of them kept.'], ['A story that didn’t land', 'The App Store screenshots listed features and looked like every other wellness app.'], ['Two products by accident', 'The site and the App Store page didn’t share a visual language.']] },
        { kind: 'quote' },
      ],
    },
    {
      id: 'research', label: 'Before drawing', title: '“Nobody *listens.*”',
      lead: 'We read PCOS forums, Reddit threads, app reviews and competitor pages before designing anything. The same feeling came up again and again.',
      body: ['So the page doesn’t open with features. It opens by naming what women have been through, then corrects the myths they’ve been told, then shows a simple way forward. We wrote all of that as copy first and drew second.', 'These are the real boards we worked on, mess included. Drag around, or jump to a corner.'],
      blocks: [{ kind: 'board', boards: [
        { name: 'Our working file', m: shot('pcos-pal/board', 'The PCOS Pal working file: wireframe, hero tries, client branding, moodboard and illustration style'), cap: 'The actual working file, from the first wireframe to the approved hero.', spots: [['Wireframe', 24.5, 15, 8.3, 32], ['Hero tries', 11.5, 47, 33, 46], ['Their branding', 39.8, 9, 18.7, 37.6], ['Moodboard', 59.5, 9, 16.1, 32.7], ['Illustration', 77, 9, 11.5, 30]] },
        { name: 'App Store research', m: shot('pcos-pal/audit', 'Research board: App Store pages of health and AI apps'), cap: 'How the health and AI apps we looked at tell their story in the App Store.', spots: [] },
      ] }],
    },
    {
      id: 'heroes', label: 'Four heroes', title: 'Three ideas we let go, *and the one that stayed.*',
      lead: 'Same headline, four different feelings. Three were rejected. Throw them off the pile to find the one that was approved.',
      body: ['The approved hero stands a woman between a confusing old world and a clear new one, split into blue and pink. That split became the heart of the brand: further down the page, the myths are blue and the answers are pink.'],
      blocks: [{ kind: 'deck', cards: [
        { m: shot('pcos-pal/dir-1', 'Rejected hero: a meditating figure among stars'), name: 'Calm', note: 'A meditating figure, a few stars, soft pink light.' },
        { m: shot('pcos-pal/dir-2', 'Rejected hero: flat shapes in pink, orange and yellow'), name: 'Loud', note: 'Flat shapes in hot pink, orange and yellow. Lots of energy, nobody in it.' },
        { m: shot('pcos-pal/dir-3', 'Rejected hero: a faceless figure with their head in their hands'), name: 'Tender', note: 'A faceless figure with their head in their hands, in warm pastels.' },
        { m: shot('pcos-pal/hero-full', 'The approved hero: a woman between two worlds'), name: 'Between two worlds', note: 'Approved. She stands where the old advice ends and something that fits her begins.' },
      ] }],
    },
    {
      id: 'page', label: 'The page', title: 'Validation first, *features later.*',
      lead: 'The sections run in the order a doubtful reader needs them: what she’s been through, what she’s been told, what actually helps, then one next step.',
      blocks: [{ kind: 'walk', walk }],
    },
    {
      id: 'framer', label: 'Built in Framer', title: 'Designed by us, *built by us.*',
      lead: 'We built the site ourselves: an animated split-world hero with a scrolling ticker, floating speech bubbles, scroll effects, a review carousel and an FAQ.',
      body: ['It’s responsive on every screen and matched to the design. Nothing got lost on the way from one team to another, because there was no other team.'],
      blocks: [{ kind: 'window', m: loop('/media/pcos-pal/pcos-pal-landing-page-design', 1440, 932, 'The finished PCOS Pal page being used', 'The finished page, scrolled through once. The cards stack up as she reads.'), url: 'pcospal.com', tone: '#fbe1ea' }],
    },
    {
      id: 'store', label: 'App Store', title: 'Disconnected screens, *turned into one story.*',
      lead: 'We audited the old screenshots, studied the top health and AI apps, and wrote the headlines before the visuals.',
      body: ['The old set listed what the app does. The new one reads left to right like a short story, in the same system as the site, so a woman sees the same brand wherever she finds PCOS Pal.'],
      blocks: [{ kind: 'flips', cap: 'Old screens sit on the back of the new one that does the same job. A dashed back means the old set had nothing for it.', pairs: [
        { now: 'pcos-pal/new-1', was: 'pcos-pal/old-1', name: 'The hook' }, { now: 'pcos-pal/new-2', name: 'Scan it' }, { now: 'pcos-pal/new-3', was: 'pcos-pal/old-4', name: 'Progress' }, { now: 'pcos-pal/new-4', name: 'Choose' },
        { now: 'pcos-pal/new-5', name: 'Move' }, { now: 'pcos-pal/new-6', was: 'pcos-pal/old-2', name: 'Your plan' }, { now: 'pcos-pal/new-7', was: 'pcos-pal/old-3', name: 'Recipes' }, { now: 'pcos-pal/new-8', was: 'pcos-pal/old-6', name: 'Reviews' },
      ] }],
    },
    {
      id: 'choices', label: 'Decisions', title: 'What we chose, *and why.*',
      lead: 'Small calls that add up to a page she can believe.',
      blocks: [{ kind: 'chose', rows: [
        ['Name the struggle first', 'She needs to feel understood before she’ll believe anything about an app.', 'A feature list at the top'],
        ['Copy before visuals', 'The order of the argument mattered more than the look of any one section.', 'Filling a finished layout with words'],
        ['A person, not a pattern', 'She carries the whole site: the hero, the pain points, the last invitation.', 'Shapes with nobody in them'],
        ['One language everywhere', 'The site and the App Store page finally look like the same product.', 'A separate look for the store'],
      ] }],
    },
  ],
  end: { title: 'They came back *for four more.*', body: 'After the first landing page, PCOS Pal returned for four more projects, including the Framer build, the App Store screenshots and ad testing. The app holds a 4.7★ rating from about 2.7K App Store reviews.', note: 'That rating belongs to their product. Our job was to make the first impression live up to it.' },
}
