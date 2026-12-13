import { createServer } from 'vite'
const server = await createServer({
  base:'./', configFile:false,
  cacheDir:'work/critic-matchups/vite-probe/',
  server:{host:'127.0.0.1', port:5637, strictPort:true, hmr:false, watch:null},
})
await server.listen()
server.printUrls()
