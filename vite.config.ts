import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  // Generated rehearsal frames and test caches change constantly. Only
  // source files need to wake a live game during development.
  server: {watch:{ignored:['**/work/*/.cache/**','**/work/*/screens/**','**/work/*/vite-*/**']}},
  // The welcome screen is self-contained. Download all the styles and
  // thumbnails in parallel without holding up the first paint.
  plugins: [{
    name: 'nonblocking-board-style',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        const sources=Array.from(html.matchAll(/<link rel="modulepreload" [^>]*href="([^"]+)"/g),m=>m[1])
        return html.replace('[/* board imports */]',JSON.stringify(sources))
          .replace('<script type="module" crossorigin src=',
          '<script type="module" crossorigin data-board-entry src=')
          .replace(/<link rel="stylesheet" /g,
            '<link rel="stylesheet" media="print" data-board-style fetchpriority="high" ')
      },
    },
  }],
  build: {
    target: 'es2022',
    rollupOptions: {
      output: {
        // Preload independent parts of the game in parallel. Keep shared
        // primitives with the movement and board code so a new conversation
        // can reuse the cached models, sounds and animation routines.
        manualChunks: {
          three: ['three'],
          moves: ['work/choreography/moves.ts', 'work/ru-captures/index.ts',
            'work/choreography/motion.ts', 'work/choreography/model.ts'],
          sound: ['work/foley/score.ts'],
          board: ['src/art/stage.ts', 'work/chess/legal.ts', 'work/chess/geometry.ts', 'work/writers-room/cast.ts'],
          cast: ['work/ru-classic/index.ts', 'work/ru-modern/index.ts',
            'work/ru-medieval/index.ts', 'work/ru-library/index.ts'],
          sketches: ['personal', 'serials', 'variants', 'finales', 'trios', 'stories', 'street', 'ties', 'chorus']
            .map(name => 'work/russian-comedy/' + name + '.ts'),
          script: ['work/writers-room/index.ts', 'work/russian-comedy/pairs.ts'],
          acting: ['src/art/show.ts'],
          theatre: ['src/library/theatre.ts'],
        },
      },
    },
  },
})
