import { loop, pic, shot, type Case, type WalkData } from './types'

const walk: WalkData = {
  pages: [{ tab: 'spacesheepconcept.vercel.app', url: 'spacesheepconcept.vercel.app', dark: true, tone: '#d3e6d2', parts: [['spacesheep/hero', 'Hero'], ['spacesheep/orbit', 'Every model'], ['spacesheep/bento', 'The product'], ['spacesheep/ship', 'Ask, ship, read'], ['spacesheep/teams', 'For every team'], ['spacesheep/gallery', 'Gallery'], ['spacesheep/private', 'Security'], ['spacesheep/plans', 'Pricing'], ['spacesheep/end', 'Bring everyone']] }],
  stops: [
    { at: 'spacesheep/hero', title: 'A space, already open', body: '“Jump on a space with your team and your AI.” Beside it is a real space with a live comment and the reply, so you see the product being used before you read about it.' },
    { at: 'spacesheep/orbit', title: 'Any model you like', body: 'Claude, GPT, Grok or whatever ships next week, all circling one sheep. The mark turns into the diagram.' },
    { at: 'spacesheep/bento', title: 'One place to read it', body: 'Comments on the exact line, every version kept, data that keeps arriving. Each tile draws one feature and stops there.' },
    { at: 'spacesheep/ship', title: 'Ask, ship, read together', body: 'The whole product in three moves. The terminal on the right plays along with the step on the left.' },
    { at: 'spacesheep/teams', title: 'Shown on your own work', body: 'Pick engineering, product, founders or agencies and the example changes with it: an incident write-up people actually read, not a persona.' },
    { at: 'spacesheep/private', title: 'The questions security asks', body: '“Private by default. Enterprise when you’re ready.” Six short answers, no gate and no form.' },
    { at: 'spacesheep/end', title: 'Everybody on one page', body: 'The last call is a space too, with people’s cursors already in it.' },
  ],
}

export const spacesheep: Case = {
  slug: 'spacesheep',
  title: 'A brand your team *actually wants to read.*',
  intro: 'An unsolicited rebrand and website for SpaceSheep, the reading layer for agent work. Two brand directions, one live site.',
  facts: [['Company', 'SpaceSheep'], ['Category', 'AI agents, developer tools'], ['What we made', 'Logo, two brand systems, social campaign, live landing page'], ['Status', 'A concept, not commissioned']],
  live: 'https://spacesheepconcept.vercel.app/',
  cover: { m: loop('/media/spacesheep/spacesheep-branding', 1280, 720, 'The SpaceSheep brand in motion') },
  chapters: [
    {
      id: 'why', label: 'Why we made it', title: 'Agents write thousands of words *nobody reads.*',
      lead: 'Every team using AI has that problem now. SpaceSheep turns the output into one living page a team can read, comment on and build on.',
      body: ['A product that clear deserved a brand just as clear. Developer-tool brands blur together: dark mode, a gradient, a generic glyph. SpaceSheep already had something rare, a name with a character in it. So we made the sheep the brand: friendly enough to remember, serious enough for an engineering team to trust.'],
    },
    {
      id: 'mark', label: 'The mark', title: 'A cloud of a sheep, *drawn on a grid.*',
      lead: 'Every curl of wool is part of a circle, and every circle sits on the construction grid. That is what keeps it friendly without turning into a doodle.',
      blocks: [{ kind: 'figs', cols: 1, items: [shot('spacesheep/pasture-2', 'The sheep mark on its construction grid, with every anchor point showing', 'The mark with its bones showing.')] }],
    },
    {
      id: 'directions', label: 'Two directions', title: 'Green pasture, *or a terminal.*',
      lead: 'We took the idea in two directions and finished both. Pasture is the one the site is built in.',
      body: ['Pasture moves from deep forest to fresh lime and holds up everywhere: an app icon, a browser tab, laptop stickers, a cap. Flock Terminal is a pixel sheep in a terminal-native style, with pixel icons and ASCII textures. One line defines it: “Agents write in tokens. Teams read in shapes.”'],
      blocks: [{
        kind: 'switch', label: 'Which direction', pixels: true,
        sets: [
          { name: 'Pasture', line: 'The final one', shots: [shot('spacesheep/pasture-1', 'The SpaceSheep logo in Pasture'), shot('spacesheep/pasture-4', 'The app icon in a dock'), shot('spacesheep/pasture-3', 'The mark in a browser tab'), shot('spacesheep/pasture-5', 'The mark as a pattern'), shot('spacesheep/pasture-6', 'Laptop stickers and a cap')], swatches: [{ name: 'Forest', hex: '#045726' }, { name: 'Field', hex: '#279855' }, { name: 'Grass', hex: '#49C76D' }, { name: 'Lime', hex: '#87F874' }, { name: 'Night', hex: '#111411' }] },
          { name: 'Flock Terminal', line: 'The other one', shots: [shot('spacesheep/flock-1', 'The SpaceSheep logo in Flock Terminal'), shot('spacesheep/flock-2', 'The pixel sheep on its grid'), shot('spacesheep/flock-5', 'Pixel icons and ASCII texture'), shot('spacesheep/flock-6', 'Agents write in tokens. Teams read in shapes.'), shot('spacesheep/flock-4', 'The Ember palette')], swatches: [{ name: 'Signal', hex: '#FF4D1F' }, { name: 'Sun', hex: '#FFB61A' }, { name: 'Pink', hex: '#FF6AD5' }, { name: 'White', hex: '#FFFFFF' }, { name: 'Black', hex: '#141414' }] },
        ],
      }],
    },
    {
      id: 'campaign', label: 'The campaign', title: 'Sell the problem *before the product.*',
      lead: '“Your agent wrote 4,000 words. TL;DR.” Each post names something every team using AI has felt this week, and leaves the product for last.',
      blocks: [{ kind: 'strip', cap: 'Posts, stickers, a badge and a keyring. Drag the row, or press a piece to look closer.', items: [
        loop('/media/spacesheep/spacesheep-01-tldr', 1080, 1350, 'TL;DR, the animated post'), shot('spacesheep/social-5', 'Read less.'), pic('/media/spacesheep/spacesheep-mockup-3.jpg', 1080, 1350, 'A SpaceSheep badge on a lanyard'), shot('spacesheep/social-3', 'Everyone sent a transcript. You sent a space.'),
        pic('/media/spacesheep/spacesheep-mockup-4.jpg', 1080, 1350, 'The sheep as a keyring'), shot('spacesheep/social-6', 'One link!'), pic('/media/spacesheep/spacesheep-mockup-1.jpg', 1080, 1350, 'Stickers on a laptop'), pic('/media/spacesheep/spacesheep-mockup-2.jpg', 1080, 1350, 'The mark on a cap'),
      ] }],
    },
    { id: 'site', label: 'The website', title: 'Designed, built *and live.*', lead: 'We designed and built the whole site in the Pasture direction. It walks through the product the way a team would meet it.', blocks: [{ kind: 'walk', walk }] },
  ],
  end: { title: 'What we’d *do next.*', body: 'Extend the system into the product itself: space templates, empty states and the share view, so every link a user sends carries the brand.', note: 'This is a self-initiated concept. SpaceSheep did not commission it, and it is not affiliated with them.' },
}
