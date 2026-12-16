import { copyFileSync, existsSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// Routes that should load normally (HTTP 200) when opened directly or refreshed.
const STATIC_ROUTES = ['admin']

/**
 * GitHub Pages has no server-side routing. After the build this:
 *  - writes dist/admin/index.html so /admin opens and refreshes normally, and
 *  - copies index.html to 404.html so any other path still loads the app,
 *    which then shows the portfolio's own "page not found" screen.
 */
function spaFallback() {
  return {
    name: 'spa-github-pages-fallback',
    apply: 'build',
    closeBundle() {
      const out = resolve(__dirname, 'dist')
      const index = resolve(out, 'index.html')
      if (!existsSync(index)) return
      copyFileSync(index, resolve(out, '404.html'))
      for (const route of STATIC_ROUTES) {
        mkdirSync(resolve(out, route), { recursive: true })
        copyFileSync(index, resolve(out, route, 'index.html'))
      }
    },
  }
}

// BASE_PATH is set by the GitHub Actions workflow:
//   "/"             for a user site  (username.github.io)
//   "/repo-name/"   for a project site (username.github.io/repo-name)
// Locally it defaults to "/".
const base = process.env.BASE_PATH || '/'

export default defineConfig({
  base,
  plugins: [react(), tailwindcss(), spaFallback()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.js',
    css: false,
  },
})
