// Renders every route to its own HTML file, so each URL loads with real content
// before JavaScript runs, and unknown URLs get a true 404 page.
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import { render, routes, siteUrl } from '../.ssr/entry-server.js'

// The browser paints the finished page first and runs the script after that, but not before the whole page has arrived.
// What is pressed until then is kept by src/lib/early.ts.
// If the script cannot be loaded, nothing may stay hidden: see "has-choices" in src/styles/layout.css.
const template = (await readFile('dist/index.html', 'utf8')).replace(
  /<script type="module" crossorigin src="(.+?)"><\/script>/,
  (_, file) => `<link rel="modulepreload" crossorigin href="${file}" fetchpriority="low">\n    <script>addEventListener('DOMContentLoaded', () => requestAnimationFrame(() => setTimeout(() => import('${file}').catch(() => document.documentElement.classList.remove('has-choices', 'has-bag')))))</script>`,
)
if (!template.includes('modulepreload')) throw new Error('The script of the page was not found.')

for (const route of routes) {
  const { html, head } = render(route)
  const page = template.replace('<!--head-->', () => head).replace('<!--app-->', () => html)
  const file = route === '/' ? 'dist/index.html' : `dist${route}.html`
  await mkdir(dirname(file), { recursive: true })
  await writeFile(file, page)
}

const listed = routes.filter((r) => !['/404', '/bag', '/checkout', '/wishlist'].includes(r))
await writeFile(
  'dist/sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${listed
    .map((r) => `  <url><loc>${siteUrl}${r}</loc></url>`)
    .join('\n')}\n</urlset>\n`,
)
await writeFile('dist/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${siteUrl}/sitemap.xml\n`)
await rm('.ssr', { recursive: true })
console.log(`Prerendered ${routes.length} pages`)
