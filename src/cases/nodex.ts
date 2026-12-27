import { shot, type Case, type WalkData, type WalkPage } from './types'

const page: WalkPage = { tab: 'Nodex', url: 'Nodex', dark: true, tone: '#d3e1fb', parts: [['nodex/hero', 'Hero'], ['nodex/how', 'How it works'], ['nodex/bento', 'Core features'], ['nodex/network', 'The network'], ['nodex/dash', 'The dashboard'], ['nodex/fail', 'When systems fail'], ['nodex/teams', 'Use cases'], ['nodex/plans', 'Pricing'], ['nodex/end', 'Start building']] }
const walk: WalkData = {
  pages: [page],
  stops: [
    { at: 'nodex/hero', title: 'Your data, everywhere', body: 'One lit cube with your data in it, and quiet ones all around, joined by a line. The whole product in one drawing.' },
    { at: 'nodex/how', title: 'Four small cubes', body: 'Upload, split, distribute, retrieve. The same cube breaks into pieces and comes back whole, so nobody has to know what sharding means.' },
    { at: 'nodex/bento', title: 'Every feature on one grid', body: 'The handles from the logo drawing hold the page together too. Colour turns up only where the data is.' },
    { at: 'nodex/dash', title: 'The product, early', body: 'A live-looking dashboard halfway down, so the brand and the product are clearly the same thing.' },
    { at: 'nodex/fail', title: 'What if it breaks?', body: 'The question every buyer has. The page switches to ember orange, a node goes offline, and three seconds later the network is stable.' },
    { at: 'nodex/teams', title: 'Four kinds of team', body: 'Developers, AI and data teams, startups, enterprises, each with a picture made of tiny squares.' },
    { at: 'nodex/plans', title: 'Prices you can read', body: 'Three plans, four lines each. No calculator.' },
  ],
}

export const nodex: Case = {
  slug: 'nodex',
  title: 'A name, a brand, a dashboard and a site, *from a blank page.*',
  intro: 'Nodex is a fictional Web3 infrastructure company we invented to show the whole job end to end: naming, identity, product and launch site.',
  facts: [['Company', 'Nodex, which we made up'], ['Category', 'Decentralized data infrastructure'], ['What we made', 'Name, logo, brand system, icons, dashboard, 12-section landing page, copy'], ['When', 'April and May 2026']],
  cover: { pages: [page] },
  chapters: [
    {
      id: 'why', label: 'Why we made it', title: 'The whole job, *in one place.*',
      lead: 'Most portfolios show one slice of a project. Nodex shows what one team can do when it owns the whole thing, from the name to the last line of copy.',
      body: ['We picked a hard category on purpose. Web3 infrastructure brands look alike: neon gradients, crypto clichés, and dashboards nobody can read. The goal was to make something complex feel calm and easy to trust.'],
    },
    {
      id: 'mark', label: 'The name and mark', title: 'Three blocks *that make an N.*',
      lead: '“Nodex” is nodes plus index. The N is drawn on a strict grid from three offset blocks, like data moving between nodes.',
      body: ['The first direction was yellow and black, and it felt like every other crypto brand. We dropped it for dark surfaces, restrained blue light and isometric drawings.'],
      blocks: [{ kind: 'toy', toy: 'build', cap: 'The real mark on its real grid. Take it apart, then drag the blocks home.' }],
    },
    {
      id: 'colour', label: 'Two colourways', title: 'Electric blue, *ember orange.*',
      lead: 'One mark in two moods, with a matching set of isometric icons for storage, compute, cloud and security.',
      body: ['Blue is the everyday one. Orange is for the moments that need attention, and it takes over the page when a node goes down.'],
      blocks: [{
        kind: 'switch', label: 'Which colourway',
        sets: [
          { name: 'Electric blue', line: 'For every day', shots: [shot('nodex/brand-1', 'The Nodex logo in electric blue'), shot('nodex/brand-2', 'The white logo on a blue gradient'), shot('nodex/brand-4', 'Isometric icons in blue')], swatches: [{ name: 'Deep', hex: '#004AFE' }, { name: 'Electric', hex: '#0186FE' }, { name: 'Cyan', hex: '#01C7ED' }, { name: 'White', hex: '#FFFFFF' }, { name: 'Ground', hex: '#0E0E10' }] },
          { name: 'Ember orange', line: 'For when it matters', shots: [shot('nodex/brand-5', 'The Nodex logo in ember orange'), shot('nodex/brand-6', 'The white logo on an orange gradient'), shot('nodex/brand-8', 'Isometric icons in orange')], swatches: [{ name: 'Ember', hex: '#FD6806' }, { name: 'Orange', hex: '#FE8805' }, { name: 'Glow', hex: '#FAB847' }, { name: 'White', hex: '#FFFFFF' }, { name: 'Ground', hex: '#0E0E10' }] },
        ],
      }],
    },
    {
      id: 'dashboard', label: 'The dashboard', title: 'The few numbers *an operator checks first.*',
      lead: 'The first version tried to show everything and became too dense, so we started over.',
      body: ['The final dashboard leads with five numbers: storage, active nodes, transfer, uptime and cost. The rest waits underneath, and detail sits one click away.'],
      blocks: [{ kind: 'figs', cols: 1, items: [shot('nodex/dash', 'The Nodex dashboard', 'Five numbers on top, then storage, node performance and recent activity.')] }],
    },
    { id: 'page', label: 'The landing page', title: 'Every section, *one idea.*', lead: 'Twelve sections in all, each with one idea and one visual. These are the ones that carry the argument.', blocks: [{ kind: 'walk', walk }] },
    {
      id: 'choices', label: 'Decisions', title: 'Two of these *were second tries.*',
      lead: 'Being our own client didn’t make us easier to please.',
      blocks: [{ kind: 'chose', rows: [
        ['Dark surfaces, very little light', 'Calm is what makes a loud category easy to trust.', 'Yellow and black, our first try'],
        ['A handful of numbers first', 'An operator opens the dashboard to check something, not to explore.', 'Everything on one screen, our first version'],
        ['An N made of blocks', 'It reads as a letter, and as data moving between nodes.', 'Another crypto coin'],
        ['Isometric icons', 'Storage, compute, cloud and security look like parts of one machine.', 'Four unrelated icons'],
      ] }],
    },
  ],
  end: { title: 'From nothing *to a launch.*', body: 'One team took Nodex from a blank page to a name, a brand, a product and a launch site. It’s the same path we take with founders.', note: 'Nodex is fictional. It is a self-initiated concept, not client work.' },
}
