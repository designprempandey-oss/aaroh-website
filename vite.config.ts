import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'
import { tonette } from 'tonette/vite'

/* Link previews (X, LinkedIn, Slack, iMessage) read the HTML without running the app, so pages
   with their own share image get their own copy of index.html; vercel.json routes them there. */
const SHARE_PAGES: { file: string; url: string; title: string; description: string; image: string; alt: string; /** keep it out of search results */ hidden?: boolean }[] = [
  {
    file: 'book.html', url: 'https://aaroh.studio/book', image: 'https://aaroh.studio/og-book.jpg',
    title: 'Book a call · Aaroh', alt: "Book a call: let's talk about your startup",
    description: "A free 15-minute call on Google Meet. Tell us what you're building and we'll show you how we'd design it.",
  },
  {
    file: 'playground.html', url: 'https://aaroh.studio/playground', image: 'https://aaroh.studio/og-playground.jpg',
    title: 'Playground · Aaroh', alt: 'Aaroh Playground: experiments, ideas & things we made',
    description: 'Experiments, ideas & things we made.',
  },
  {
    file: 'work.html', url: 'https://aaroh.studio/work', image: 'https://aaroh.studio/og-image.jpg',
    title: 'Work · Aaroh', alt: 'Aaroh',
    description: 'Six projects, start to finish: brands, websites and products for SaaS and AI startups.',
  },
  ...([
    ['apptics', 'Apptics', 'Seven landing pages and one new brand for a family of Shopify growth products.'],
    ['pcos-pal', 'PCOS Pal', 'A women’s health app that earns trust from the first scroll: site, character, Framer build and App Store page.'],
    ['devlop-ai', 'DevlopAI', 'Making “build an app with one prompt” feel real, in one landing page.'],
    ['spacesheep', 'SpaceSheep', 'A concept: two brand directions and a live site for the reading layer for agent work.'],
    ['almanac', 'Almanac', 'A concept: a site that shows an AI employee at work instead of describing one.'],
    ['nodex', 'Nodex', 'A concept: a name, a brand, a dashboard and a site, from a blank page.'],
  ] as const).map(([slug, name, description]) => ({ file: `work-${slug}.html`, url: `https://aaroh.studio/work/${slug}`, title: `${name} · Case study · Aaroh`, description, image: 'https://aaroh.studio/og-image.jpg', alt: 'Aaroh' })),
]

/* any other address: Vercel and GitHub Pages both answer with 404.html and a real 404 status */
SHARE_PAGES.push(
  { file: 'system.html', url: 'https://aaroh.studio/system', image: 'https://aaroh.studio/og-image.jpg', title: 'Design system · Aaroh', alt: 'Aaroh', description: 'The type, colour, parts and motion the Aaroh site is built from.' },
  { file: '404.html', url: 'https://aaroh.studio/', image: 'https://aaroh.studio/og-image.jpg', title: 'Page not found · Aaroh', alt: 'Aaroh', description: 'Nothing lives at this address.', hidden: true },
)

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;')
const meta = (html: string, attr: string, key: string, value: string) =>
  html.replace(new RegExp(`(<meta ${attr}="${key}" content=")[^"]*(")`), `$1${esc(value)}$2`)

function sharePages(): Plugin {
  return {
    name: 'share-pages',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      const index = bundle['index.html']
      if (!index || index.type !== 'asset') return
      const base = String(index.source)
      for (const p of SHARE_PAGES) {
        let html = base.replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${p.url}$2`)
        html = html.replace(/<title>[^<]*<\/title>/, `<title>${esc(p.title)}</title>`)
        html = meta(html, 'name', 'description', p.description)
        html = meta(html, 'property', 'og:url', p.url)
        html = meta(html, 'property', 'og:title', p.title)
        html = meta(html, 'property', 'og:description', p.description)
        html = meta(html, 'property', 'og:image', p.image)
        html = meta(html, 'property', 'og:image:alt', p.alt)
        html = meta(html, 'name', 'twitter:title', p.title)
        html = meta(html, 'name', 'twitter:description', p.description)
        html = meta(html, 'name', 'twitter:image', p.image)
        if (p.hidden) html = html.replace('</head>', '<meta name="robots" content="noindex"></head>')
        this.emitFile({ type: 'asset', fileName: p.file, source: html })
      }
    },
  }
}

// Builds serve from / by default (Vercel). The GitHub Pages workflow sets BASE_PATH.
export default defineConfig({
  base: process.env.BASE_PATH || '/',
  plugins: [react(), tailwindcss(), sharePages(), tonette()],
  resolve: { alias: { '@': path.resolve(__dirname, 'src') } },
})
