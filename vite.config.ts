import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'
import { tonette } from 'tonette/vite'

/* Link previews (X, LinkedIn, Slack, iMessage) read the HTML without running the app, so pages
   with their own share image get their own copy of index.html; vercel.json routes them there. */
const SHARE_PAGES: { file: string; url: string; title: string; description: string; image: string; alt: string }[] = [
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
]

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
        html = meta(html, 'property', 'og:url', p.url)
        html = meta(html, 'property', 'og:title', p.title)
        html = meta(html, 'property', 'og:description', p.description)
        html = meta(html, 'property', 'og:image', p.image)
        html = meta(html, 'property', 'og:image:alt', p.alt)
        html = meta(html, 'name', 'twitter:title', p.title)
        html = meta(html, 'name', 'twitter:description', p.description)
        html = meta(html, 'name', 'twitter:image', p.image)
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
