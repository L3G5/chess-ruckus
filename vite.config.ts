import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  // The welcome screen is self-contained. Download all the styles and
  // thumbnails in parallel without holding up the first paint.
  plugins: [{
    name: 'nonblocking-board-style',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        return html.replace(/<link rel="stylesheet" /g,
          '<link rel="stylesheet" media="print" data-board-style fetchpriority="high" ')
      },
    },
  }],
  build: {
    target: 'es2022',
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/node_modules/three/')) return 'three'
        },
      },
    },
  },
})
