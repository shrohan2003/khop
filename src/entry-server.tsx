import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router'
import { App } from './App'
import { SITE_URL } from './data/site'
import { asset } from './lib/asset'
import { pageMeta, paths } from './meta'

export const siteUrl = SITE_URL
export const routes = paths

/** The styles name the boards behind the goods. The page asks for them earlier, for the night or for the day. */
const BOARDS = `<script>document.head.append(Object.assign(document.createElement('link'), { rel: 'preload', as: 'image', type: 'image/avif', fetchPriority: 'high', href: '${asset('/textures/boards-MODE.avif')}'.replace('MODE', document.documentElement.dataset.mode) }))</script>`

const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

export function render(path: string) {
  const html = renderToString(
    <StrictMode>
      <StaticRouter basename={import.meta.env.BASE_URL} location={import.meta.env.BASE_URL + path.slice(1)}><App /></StaticRouter>
    </StrictMode>,
  )
  const { title, description, image } = pageMeta(path)
  const url = SITE_URL + (path === '/' ? '/' : path)
  const head = [
    `<title>${escape(title)}</title>`,
    `<meta name="description" content="${escape(description)}">`,
    path === '/404' ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`,
    `<meta property="og:title" content="${escape(title)}">`,
    `<meta property="og:description" content="${escape(description)}">`,
    `<meta property="og:image" content="${SITE_URL}${image}">`,
    `<meta property="og:type" content="website">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    ...(path === '/shop' || path.startsWith('/products/') ? [BOARDS] : []),
  ].join('\n    ')
  return { html, head }
}
