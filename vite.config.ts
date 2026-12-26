import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { DOC_PAGES, type NavPage } from './src/nav'

const SITE_URL = 'https://findesktop.com'

// Fails the build if index.html no longer has a tag we rely on.
const setValue = (html: string, pattern: RegExp, value: string) => {
  if (!pattern.test(html)) throw new Error(`index.html is missing ${pattern}`)
  const escaped = value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
  return html.replace(pattern, (_match, before: string, after: string) => before + escaped + after)
}

const pageHtml = (template: string, page: NavPage) => {
  const title = `${page.label} · FinDesktop`
  const description = `${page.description}. ${page.label} documentation for FinDesktop, the open-source financial desktop framework.`
  const url = SITE_URL + page.path

  const tags: [RegExp, string][] = [
    [/(<title>)[^<]*(<\/title>)/, title],
    [/(<link rel="canonical" href=")[^"]*(")/, url],
    [/(<meta name="description" content=")[^"]*(")/, description],
    [/(<meta property="og:url" content=")[^"]*(")/, url],
    [/(<meta property="og:title" content=")[^"]*(")/, title],
    [/(<meta property="og:description" content=")[^"]*(")/, description],
    [/(<meta name="twitter:url" content=")[^"]*(")/, url],
    [/(<meta name="twitter:title" content=")[^"]*(")/, title],
    [/(<meta name="twitter:description" content=")[^"]*(")/, description],
  ]
  return tags.reduce((html, [pattern, value]) => setValue(html, pattern, value), template)
}

// GitHub Pages serves /faq from faq.html with a 200. Unknown paths get 404.html,
// which still boots the app.
const staticRoutes = (): Plugin => {
  let outDir = 'dist'
  return {
    name: 'static-routes',
    apply: 'build',
    configResolved: (config) => {
      outDir = resolve(config.root, config.build.outDir)
    },
    closeBundle: () => {
      const template = readFileSync(resolve(outDir, 'index.html'), 'utf8')
      for (const page of DOC_PAGES) {
        writeFileSync(resolve(outDir, `${page.path.slice(1)}.html`), pageHtml(template, page))
      }
      writeFileSync(resolve(outDir, '404.html'), template)
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), staticRoutes()],
  base: '/',
})
