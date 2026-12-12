import { createServer } from 'vite'

// Keep Vite's development camera projection, but never reload a game mid-test.
const server = await createServer({
  server: {
    host: '127.0.0.1',
    port: Number(process.argv[2]),
    strictPort: true,
    hmr: false,
    watch: null,
  },
})
await server.listen()
