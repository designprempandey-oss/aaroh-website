// All Home copy, verbatim from the "Aaroh — Landing Page Wireframe & Copy v1"
// canvas (Website v3 → Home). Square-bracket text is a placeholder from that
// canvas: fill it in before launch.

export const CAL_URL = 'https://cal.com/prempandey/15min'

/** The canvas notes say: show the scarcity line only if it's true. */
export const SCARCITY = { show: false, text: 'Now booking [Month]: [X] spots left.' }

export const nav = [
  { label: 'Work', href: '#work' },
  { label: 'Playground', href: '/playground' },
  { label: 'Services', href: '#services' },
  { label: 'Process', href: '#process' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'Why Aaroh', href: '#compare' },
]

export const hero = {
  eyebrow: 'Brand, website & product design for SaaS and AI startups',
  // "every other" gets the Newsreader highlight
  title: ['Stop looking like', 'every other', 'AI startup.'],
  sub: 'We research your market, then design the brand, website and product that make you the obvious choice for buyers, investors and hires. In days, not months.',
  primary: 'Book a 15-min call',
  secondary: 'See the work',
  trust: ['First version in 24–72 hours', 'Copy included', 'Week-one refund guarantee', 'You own every file'],
}

export const logosLabel = 'Founders and teams we’ve designed for'

export type Problem = { n: string; title: string; problem: string; fixTitle: string; fix: string }

export const problems = {
  eyebrow: 'The real problem',
  title: ['Great products still lose.', 'Here’s why.'],
  sub: 'Founders tell us two kinds of problems: how their market sees them, and what hiring design has felt like so far. We fix both.',
  hint: 'Hover or tap a card to see how we fix it',
  groups: [
    {
      label: 'How your market sees you',
      items: [
        { n: '01', title: 'Looks like everyone else', problem: 'Your site could swap logos with three competitors and nobody would notice.', fixTitle: 'A brand only you can own', fix: 'We start from your positioning, so the identity comes from what’s true about you, not from a trend.' },
        { n: '02', title: 'Smart product, confusing story', problem: 'Buyers can’t tell what you do, or why it matters, in the first five seconds.', fixTitle: 'One clear message', fix: 'We find the words your buyers already use, then build every page around them.' },
        { n: '03', title: 'Looks earlier than you are', problem: 'You’ve raised and you’re growing, but the brand still looks like a weekend project.', fixTitle: 'Looks like the leader', fix: 'Polish that matches your round, so buyers, investors and hires take you seriously.' },
        { n: '04', title: 'Users never reach the value', problem: 'People sign up, then drop off before they see what the product actually does.', fixTitle: 'Flows people finish', fix: 'We map where users stall, then redesign the path to the first moment it clicks.' },
      ] as Problem[],
    },
    {
      label: 'What hiring design has felt like',
      items: [
        { n: '05', title: 'Ghosted mid-project', problem: 'Updates go quiet, deadlines slip, and you end up chasing your own designer.', fixTitle: 'You always know where it stands', fix: 'Replies within 24 hours, an update every 48, and dates agreed on day one.' },
        { n: '06', title: 'Sold by seniors, done by juniors', problem: 'The people from the pitch disappear once the contract is signed.', fixTitle: 'The designer you meet does the work', fix: 'No account managers, no hand-offs. The person on your first call designs your project.' },
        { n: '07', title: 'Design by committee', problem: 'Round after round chasing opinions instead of results.', fixTitle: 'Decisions with reasons', fix: 'Every choice is tied to your buyers, so feedback converges instead of looping.' },
        { n: '08', title: 'Beautiful in Figma, broken in prod', problem: 'Designs change or break the moment engineering gets them.', fixTitle: 'Built to ship', fix: 'Dev-ready files and design rules, or we build the site in Framer ourselves.' },
      ] as Problem[],
    },
  ],
  stance: 'We design for your buyers, not your taste.',
  stanceLink: 'Read why',
}

export const services = {
  title: ['Everything your startup needs to', 'look like the leader.'],
  sub: 'Brand, website and product, designed by one team, so it all feels like one company.',
  product: {
    title: 'Product UI/UX',
    body: 'Bad UX costs you users before they see your value. We design flows, dashboards and web and mobile apps people actually finish, with files your engineers can build without guessing.',
    tags: ['Web apps', 'Mobile apps', 'Dashboards', 'Onboarding', 'Design systems', 'Prototypes'],
  },
  tiles: [
    { key: 'brand', title: 'Brand identity', body: 'Logo, colour, type and a visual language only you can own.' },
    { key: 'web', title: 'Websites & landing pages', body: 'Copy, design and Framer build from one team, made to turn visits into demos.' },
    { key: 'launch', title: 'Launch & sales assets', body: 'Pitch decks, App Store screenshots, product visuals, presentations and social launch kits, all in your brand.' },
    { key: 'ai', title: 'AI-ready design systems', body: 'Tokens and rules your team’s AI tools can build from, so new screens stay on brand.' },
  ],
  cta: 'Explore services',
}

export const work = {
  eyebrow: 'Selected work',
  title: ['Brands, sites and products', 'built to be chosen.'],
  all: 'See more works',
  items: [
    { name: 'PCOS Pal', tags: ['Product', 'Brand', 'Website'], desc: 'Health app for women with PCOS', result: '4.7★ from 2.7K App Store ratings · came back for 4 more projects', visual: 'PCOS Pal: app screens + site', concept: false },
    { name: 'DevlopAI', tags: ['Website', 'Landing page'], desc: 'A landing page that shows an AI app builder working, not just promising', result: 'Landing page design', visual: 'DevlopAI landing page', concept: false },
    { name: 'Apptics', tags: ['Landing pages', 'Brand', 'Copy'], desc: 'Seven landing pages and a brand for a family of Shopify growth products', result: 'Monthly design retainer · 7 pages · 1 brand identity', visual: 'Apptics landing pages', concept: false },
    { name: 'SpaceSheep', tags: ['Brand', 'Website', 'Social'], desc: 'Two brand directions and a live site for the reading layer for agent work', result: 'Unsolicited concept', visual: 'SpaceSheep brand and site', concept: true },
    { name: 'Almanac', tags: ['Website', 'Copy', 'Motion'], desc: 'A site that shows an AI employee doing real work', result: 'Unsolicited concept', visual: 'Almanac site', concept: true },
    { name: 'Nodex', tags: ['Brand', 'Product'], desc: 'A full identity, site and product built from a blank page', result: 'Self-initiated concept', visual: 'Nodex: brand, site and product', concept: true },
  ],
}

export const process = {
  eyebrow: 'How working with us looks',
  title: ['Thinking first.', 'Pixels second.'],
  sub: 'Every project runs the same five steps. You always know what’s happening, what we need from you, and what you’ll get next.',
  link: 'See the full process',
  steps: [
    { n: '01', name: 'Discover', title: 'We learn your business', body: 'Kickoff call, audit of what you have, and research into your buyers and competitors.', get: 'discovery brief' },
    { n: '02', name: 'Define', title: 'We decide what to say', body: 'Positioning, message, structure and flows, agreed before anything gets designed.', get: 'strategy + 2–3 directions' },
    { n: '03', name: 'Design', title: 'We build it out', body: 'Your chosen direction across every page, screen and asset, with copy, in two review rounds.', get: 'an update every 48h' },
    { n: '04', name: 'Ship', title: 'We make it real', body: 'Framer build or dev handoff, QA on every device, analytics and launch assets.', get: 'live site or ready files' },
    { n: '05', name: 'Grow', title: 'We check it worked', body: '30 days of changes, and a before/after look at the numbers that matter to you.', get: 'results review' },
  ],
  time: 'Your time: about 3 hours across a whole sprint. One kickoff, two short reviews, async the rest.',
}

export const pricing = {
  eyebrow: 'Pricing',
  title: ['Clear prices.', 'Pick where you are.'],
  sub: 'Fixed scope and price, agreed before we start. Add only what you need.',
  plans: [
    { sk: 'Aakar', meaning: 'form', name: 'Brand Sprint', for: 'For founders who’ve outgrown their first logo.', price: 3000, from: false, per: '', time: '1 week', items: ['Positioning session', 'Logo & wordmark', 'Colour & type system', 'Brand guidelines', 'AI-ready brand kit'], perks: ['Love the direction, or stop', 'Pay 50% to start', 'You own every file'], featured: false },
    { sk: 'Arambh', meaning: 'beginning', name: 'Launch Site', for: 'For a launch, a raise, or a site you’ve outgrown.', price: 2500, from: false, per: '', time: '1–2 weeks', items: ['Conversion copywriting', 'Up to 8 sections', 'Built in Framer, with CMS', 'SEO & analytics', '30 days of changes'], perks: ['Love the direction, or stop', 'Pay 50% to start', 'You own every file'], featured: false },
    { sk: 'Shilpa', meaning: 'craft', name: 'Product Sprint', for: 'For MVPs, core flows and redesigns users finish. Priced on scope.', price: 5000, from: true, per: '', time: '2–3 weeks', items: ['UX audit', 'Core flows, up to 12 screens', 'Component starter', 'Clickable prototype', 'Dev-ready handoff'], perks: ['Love the direction, or stop', 'Pay 50% to start', 'You own every file'], featured: false },
    { sk: 'Sarathi', meaning: 'charioteer', name: 'Design Partner', for: 'We steer design while you lead the company.', price: 3000, from: false, per: '/mo', note: 'Founding rate', time: 'Monthly · pause anytime', items: ['Brand, site & product', 'Decks & App Store', 'Private Slack', 'Updates every 48h'], perks: ['Week-one trial, or money back', 'Pause or cancel anytime', 'You own every file'], featured: true },
  ],
  details: 'See details',
  /* the offer: a share off every plan; set off to 0 to end it */
  offer: { name: 'Black Friday', off: 15 },
  /* under the badges: for anyone who doesn't see their fit above */
  talk: { title: 'Not what you need?', body: 'Every project is a little different. Tell us yours and we’ll shape a plan around it.', email: 'design.prempandey@gmail.com', x: 'https://x.com/prem_uiux' },
}

export const guarantee = {
  eyebrow: 'Our guarantee',
  title: ['You shouldn’t carry the risk.', 'So we do.'],
  items: [
    { who: 'Sarathi', title: 'Week one, or your money back.', body: 'Pay for month one. If week one isn’t right, you get every dollar back. No forms, no awkward call.' },
    { who: 'Aakar, Arambh & Shilpa', title: 'Love the direction, or stop.', body: 'Pay 50% to start and see the direction early. If it’s still not right after a second round, we stop and you never pay the rest.' },
    { who: 'Always', title: 'You own everything.', body: 'Figma, Framer and every source file are yours from day one. No lock-in.' },
  ],
}

export const compare = {
  eyebrow: 'Your options',
  title: ['Hire, agency, freelancer,', 'or Aaroh?'],
  cols: ['Aaroh', 'Full-time hire', 'Big agency', 'Freelancer'],
  rows: [
    { label: 'Cost', cells: ['From $2,500, fixed', 'A six-figure salary, plus months of hiring', 'Premium fees, long contracts', 'Cheap, until the rework'] },
    { label: 'Time to start', cells: ['This week', 'Months', 'Weeks of pitching', 'Depends on their queue'] },
    { label: 'Brand, site & product', cells: ['One team', 'One person, one skill set', 'Separate teams', 'Usually one skill'] },
    { label: 'Market research first', cells: ['Always', 'Sometimes', 'Usually, slowly', 'Rarely'] },
    { label: 'Your risk', cells: ['Refund guarantee', 'Hard to undo', 'Locked into a contract', 'A gamble'] },
  ],
}

export const testimonials = {
  eyebrow: 'From founders',
  title: ['What it’s like to', 'work with us.'],
  // Real quotes from the current site (the canvas has placeholders for these).
  items: [
    { heading: 'Great collaborator, open to feedback', text: 'Prem did a great job bringing our vision to life. He was very open to feedback and worked through multiple iterations without rushing the process. He also took the initiative on the copy after researching our product, and handled the Framer development smoothly. Overall, a great collaborator - would definitely work with him again.', name: 'Henry', role: 'Founder, PCOS Pal', avatar: 'hwJWhgA1S2iAt8IfV1F2IRU7M6Q.png', logo: 'logo-pcospal.svg' },
    { heading: 'High-quality, fast, modern designs', text: 'Prem did outstanding work for our team, delivering high-quality funnels and websites at an impressive speed. He consistently excelled at turning requirements into clean, modern, and visually compelling designs. His reliability, execution, and design sense made a meaningful impact on our projects and we loved working with him', name: 'Jai', role: 'Founder, Apptics', avatar: 'axHoISSUHEY1GLURGxp6pl4tcQ.png', logo: 'logo-apptics.svg' },
    { heading: 'Super cool, clean overall vibe', text: 'Prem did a really great job. Designs were super cool and clean, loved the overall vibe. He was quick, shared updates regularly, and understood what we needed. Communication was smooth and easy throughout. Overall, working with him was a great experience, would definitely recommend him 👍🏻', name: 'Abdul', role: 'Founder, Devlop AI', avatar: 'VZHkKjuO4B8MVem7Z4e6cfPA0.png', logo: 'logo-devlop.svg' },
  ],
}

export const faq = {
  title: ['Questions', 'founders ask us.'],
  items: [
    { q: 'Who is Aaroh for?', a: 'Funded SaaS and AI startups, usually seed to Series A, with no designer or a small design team. If you care how your company is perceived, we’ll get along.' },
    { q: 'Do you design products, or just brands and sites?', a: 'All three. Many clients start with a Shilpa product sprint, or bring us in as Sarathi, their ongoing partner across product, site and brand.' },
    { q: 'Who will I actually work with?', a: 'The designer on your first call. No account managers, no hand-offs to juniors.' },
    { q: 'What if I don’t like the direction?', a: 'That’s what the guarantee is for. If it’s still not right after a second round, we stop and you don’t pay the rest.' },
    { q: 'Where are you based?', a: 'We’re a remote studio working with founders across the US and Europe, with overlap in your working hours.' },
    { q: 'How do we start?', a: 'Book a 15-minute call. If we’re a fit, you’ll have a proposal within 24 hours and can start this week.' },
  ],
  more: 'More questions on pricing and payment',
}

export const finalCta = {
  title: ['Look like the company', 'you’re becoming.'],
  sub: 'Book a 15-minute call. We’ll look at what you have and tell you exactly what we’d change, whether you hire us or not.',
  primary: 'Book a call',
  secondary: 'Or get a free teardown',
  // Revealed by the distortion wave (from the Book a call page copy)
  steps: [
    { n: '01', title: 'Tell us a little', body: 'A few questions, so we come to the call prepared.' },
    { n: '02', title: '15-minute call', body: 'We look at your site or product together. No slides, no pitch.' },
    { n: '03', title: 'Proposal in 24 hours', body: 'Fixed scope, fixed price, start date. Start this week if it’s right.' },
  ],
  revealTitle: 'Let’s see if we’re a fit.',
  revealCta: 'Choose a time',
}

export const footer = {
  tagline: 'Brand, web & product studio for startups on the rise.',
  email: 'design.prempandey@gmail.com',
  cols: [
    { title: 'Studio', links: nav },
    { title: 'Start', links: [{ label: 'Book a call', href: '/book' }, { label: 'Our guarantee', href: '#guarantee' }, { label: 'Questions', href: '#faq' }, { label: 'Design system', href: '/system' }] },
    { title: 'Follow', links: [{ label: 'X', href: 'https://x.com/prem_uiux' }, { label: 'LinkedIn', href: 'https://www.linkedin.com/in/prempandeydesign/' }] },
  ],
  copyright: '© 2026 Aaroh. All rights reserved.',
}
