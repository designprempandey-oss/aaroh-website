import { shot, type Case, type WalkData } from './types'

const p = (page: string, parts: [string, string][]): [string, string][] => parts.map(([k, n]) => [`apptics/${page}/${k}`, n])

/* seven pages; on each, three moments worth stopping at */
const walk: WalkData = {
  pages: [
    { tab: 'CRM', url: 'Apptics CRM', dark: true, tone: '#dfe0fb', parts: p('crm', [['hero', 'Hero'], ['reason', 'The real reason'], ['math', 'The math'], ['live', 'The dashboard'], ['risk', 'The risk']]) },
    { tab: 'Payments', url: 'Apptics Payments', tone: '#e4e6fc', parts: p('payments', [['hero', 'Hero'], ['truth', 'What nobody tells you'], ['real', 'Real processing'], ['ten', 'Ten days'], ['map', 'Real banks'], ['safe', 'The guarantee'], ['form', 'The application']]) },
    { tab: 'Stealth', url: 'Apptics Stealth', dark: true, tone: '#e9e0d0', parts: p('stealth', [['hero', 'Hero'], ['fail', 'When accounts fail'], ['stripe', 'In one line'], ['one', 'One platform'], ['glance', 'At a glance'], ['how', 'How it works'], ['plans', 'Plans'], ['end', 'Last call']]) },
    { tab: 'MAX', url: 'Apptics MAX', tone: '#e9e2fc', parts: p('max', [['hero', 'Hero'], ['why', 'Why MAX'], ['before', 'Before and after'], ['results', 'Key results'], ['versus', 'Against generic agencies'], ['plans', 'Plans'], ['doubts', 'The doubts']]) },
    { tab: 'Theme', url: 'Apptics Theme', tone: '#dce8fd', parts: p('theme', [['hero', 'Hero'], ['steps', 'Three steps'], ['needs', 'What’s inside'], ['trial', 'The $1 trial'], ['versus', 'The comparison'], ['end', 'Last call']]) },
    { tab: 'Affiliate', url: 'Apptics Affiliate', tone: '#d8e8fd', parts: p('affiliate', [['hero', 'Hero'], ['what', 'What Apptics is'], ['why', 'Why partner'], ['map', 'The product map'], ['how', 'How it works'], ['end', 'Last call']]) },
    { tab: 'Learn', url: 'Apptics Learn', dark: true, tone: '#e2dcfa', parts: p('learn', [['hero', 'Hero'], ['inside', 'What you’ll learn'], ['what', 'What this is'], ['all', 'What’s included'], ['clock', 'The countdown']]) },
  ],
  stops: [
    { page: 0, title: 'CRM', body: 'Subscription revenue for Shopify brands. The page argues with arithmetic instead of adjectives.', moments: [['The fear', '“The real reason your revenue feels unpredictable.”', 'apptics/crm/reason'], ['The proof', 'One-off sales beside subscriptions, line by line, in one table.', 'apptics/crm/math'], ['The way out', 'What you risk today, then what you own once you switch.', 'apptics/crm/risk']] },
    { page: 1, title: 'Payments', body: 'The most fear-led page in the set. It says out loud what nobody warns merchants about.', moments: [['The fear', '“Your payment processor is one bad month away from shutting you down.”', 'apptics/payments/hero'], ['The proof', 'What processors say, beside what actually happens.', 'apptics/payments/truth'], ['The way out', 'From application to live processing in ten days, day by day.', 'apptics/payments/ten']] },
    { page: 2, title: 'Stealth', body: 'Replacement ad accounts for agencies with large budgets. A new brand that stays calm when the subject isn’t.', moments: [['The promise', '“Keep your ads running. Always.”', 'apptics/stealth/hero'], ['The fear', '“When ad accounts fail, sales stop.”', 'apptics/stealth/fail'], ['The way out', 'Everything it does, readable in one glance.', 'apptics/stealth/glance']] },
    { page: 3, title: 'MAX', body: 'For founders who already spend heavily on ads and stopped growing. Long, and led by their objections.', moments: [['The fear', '“Break through creative plateaus.”', 'apptics/max/hero'], ['The proof', 'One brand’s ads, before and after.', 'apptics/max/before'], ['The way out', 'Six reasons to hesitate. Each card turns over to its answer.', 'apptics/max/doubts']] },
    { page: 4, title: 'Theme', body: 'A launch page for Apptics’ Shopify theme: easy to picture, easy to try, easy to compare.', moments: [['The hook', 'A paintbrush wipes a plain store into a branded one.', 'apptics/theme/hero'], ['The way in', 'Seven days for a dollar.', 'apptics/theme/trial'], ['The proof', 'Set against other themes, and against hiring a designer.', 'apptics/theme/versus']] },
    { page: 5, title: 'Affiliate', body: 'A partner page that doubles as a map of the family, so every affiliate knows what they can refer.', moments: [['The hook', 'A surfer on a rising wave.', 'apptics/affiliate/hero'], ['The map', 'Eight products, each with its own small scene.', 'apptics/affiliate/map'], ['The way in', 'Apply, share a link, earn, get paid.', 'apptics/affiliate/how']] },
    { page: 6, title: 'Learn', body: 'A long application funnel for the coaching program, built around the founder’s own story.', moments: [['The story', 'It opens with where the founder started, not with a curriculum.', 'apptics/learn/hero'], ['The honesty', 'It says what this is not before it says what it is.', 'apptics/learn/what'], ['The nudge', 'A countdown to the next intake.', 'apptics/learn/clock']] },
  ],
}

export const apptics: Case = {
  slug: 'apptics',
  title: 'Seven products. Seven landing pages. *One design partner.*',
  intro: 'We were Apptics’ design team on retainer, designing and writing the landing pages for its family of Shopify growth products, from payments to ad accounts to coaching.',
  facts: [['Client', 'Apptics'], ['Industry', 'Shopify growth and payments'], ['What we did', '7 landing pages, the Stealth brand, copy, social posts'], ['How we worked', 'Monthly design retainer']],
  cover: { pages: [walk.pages[4], walk.pages[5], walk.pages[2]] },
  quote: { text: 'Prem did outstanding work for our team, delivering high-quality funnels and websites at an impressive speed. He consistently excelled at *turning requirements into clean, modern, and visually compelling designs*.', name: 'Jai', role: 'Founder, Apptics', avatar: 'axHoISSUHEY1GLURGxp6pl4tcQ.png', logo: 'logo-apptics.svg' },
  chapters: [
    {
      id: 'brief', label: 'The brief', title: 'Every product has its own buyer. *And its own worry.*',
      lead: 'Apptics gives Shopify brands the tools to launch and scale: payments, a subscription CRM, ad accounts, a growth service, a store theme and a coaching program.',
      body: ['Each one is its own product, sold to its own person. A merchant with frozen payouts, a media buyer with a banned ad account and a founder looking for a store theme are not having the same day. The pages had to hold seven different conversations and still sound like one company.'],
      blocks: [
        { kind: 'hard', items: [['Seven products, one family', 'Each page had to speak to its own buyer without Apptics looking like seven companies.'], ['Buyers who’ve been burned', 'Banned ad accounts, frozen payouts, agencies that overpromised. They don’t trust easily.'], ['Launches kept coming', 'New offers every few weeks, so pages had to be fast to design and easy to extend.']] },
        { kind: 'quote' },
      ],
    },
    {
      id: 'pages', label: 'The seven pages', title: 'People don’t buy features. *They buy relief.*',
      lead: 'In this market, relief comes from one specific fear going away: a banned ad account, a processor shutting you down, ad spend that stopped scaling.',
      body: ['So the pages share an order, not just a look. Open with what the buyer is worried about, in their own words. Show proof. Then take the risk away. Scroll through all seven and watch where each one makes its move.'],
      blocks: [{ kind: 'walk', walk }],
    },
    {
      id: 'moods', label: 'Two moods', title: 'One system. *One that broke away.*',
      lead: 'The core products share a bright violet-to-blue system, so the family reads as one brand. Stealth left it on purpose.',
      body: ['Stealth is built for agencies running large ad budgets, so it had to feel enterprise-grade and discreet. We gave it its own name plate and a stealth-jet mark, black surfaces with a thin line of gold, and calm, confident copy. We positioned it as “the Stripe for ad accounts”.'],
      blocks: [{
        kind: 'switch', label: 'Which system',
        sets: [
          { name: 'The family', line: 'Violet to blue, bright and quick', shots: [shot('apptics/theme/hero', 'Apptics Theme'), shot('apptics/payments/hero', 'Apptics Payments'), shot('apptics/affiliate/hero', 'Apptics Affiliate'), shot('apptics/max/hero', 'Apptics MAX'), shot('apptics/crm/hero', 'Apptics CRM')], swatches: [{ name: 'Violet', hex: '#5955F9' }, { name: 'Blue', hex: '#3877FA' }, { name: 'Sky', hex: '#19A8F8' }, { name: 'Mist', hex: '#E9EAFB' }, { name: 'Ink', hex: '#0A0225' }] },
          { name: 'Stealth', line: 'Black and gold, nothing raised', shots: [shot('apptics/stealth/hero', 'Stealth, the hero'), shot('apptics/stealth/fail', 'Stealth, when accounts fail'), shot('apptics/stealth/glance', 'Stealth at a glance'), shot('apptics/stealth/how', 'Stealth, how it works'), shot('apptics/stealth/plans', 'Stealth, the plans')], swatches: [{ name: 'Gold', hex: '#D89538' }, { name: 'Sand', hex: '#E2B768' }, { name: 'Steel', hex: '#35363A' }, { name: 'Coal', hex: '#1D1D21' }, { name: 'Black', hex: '#0C0C0D' }] },
        ],
      }],
    },
    {
      id: 'choices', label: 'Decisions', title: 'Four calls that *shaped all seven.*',
      lead: 'Most of the work was deciding what every page had to do before deciding what any of them looked like.',
      blocks: [{ kind: 'chose', rows: [
        ['Open with the worry', 'A founder who has been burned checks whether you understand the problem before they care what you sell.', 'Opening with a feature list'],
        ['Show the math in a table', 'The gap between one-off sales and subscriptions convinces people once they can see it.', 'Adjectives'],
        ['A separate brand for Stealth', 'Agencies with large budgets needed it to feel discreet and built for them.', 'One more violet page'],
        ['Pages that are easy to extend', 'New offers shipped every few weeks, so the next page could never start from nothing.', 'Seven one-off designs'],
      ] }],
    },
  ],
  end: { title: 'Seven pages, *and one new brand.*', body: 'On a monthly retainer we designed and wrote seven landing pages across Apptics’ product launches, and built the Stealth brand from scratch.', note: 'This is what we made. Apptics’ own results belong to Apptics.' },
}
