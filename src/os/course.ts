import '@fontsource-variable/geist'
import '@fontsource/ibm-plex-mono/400.css'
import '@fontsource/ibm-plex-mono/500.css'
import './course.css'

document.title = 'OS Visualizer · codevizli'
const root = document.getElementById('root')!
root.id = 'app'

// Codevizli defaults to dark. Seed the course preference so the browser's
// color-scheme listener doesn't override the site's choice.
const html = document.documentElement
html.dataset.theme = 'dark'
try {
  if (localStorage.getItem('srs:theme') === 'light') html.dataset.theme = 'light'
  localStorage.setItem('os-course:theme', html.dataset.theme)
} catch {}

new MutationObserver(() => {
  try {
    localStorage.setItem('srs:theme', html.dataset.theme!)
  } catch {}
}).observe(html, { attributes: true, attributeFilter: ['data-theme'] })

// Changing language rebuilds the header. Keep the route back in its original
// brand slot without covering the diagram or adding a second navigation bar.
new MutationObserver(() => {
  const brand = root.querySelector<HTMLAnchorElement>('.header .brand')
  if (!brand) return
  brand.href = '/'
  brand.title = 'Back to codevizli'
  brand.setAttribute('aria-label', 'Back to codevizli')
  brand.innerHTML = '<img src="/mark.svg" alt="" width="33" height="33"><span>codevizli</span>'
}).observe(root, { childList: true })

import('../../vendor/os-visualized/course.js').catch(() => {
  root.innerHTML = '<p>Could not load the OS course. <a href="">Retry</a> or <a href="/">return to codevizli</a>.</p>'
})
