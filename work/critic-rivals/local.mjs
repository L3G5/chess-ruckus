import { createServer } from 'vite'
import { resolve } from 'node:path'
const server = await createServer({configFile:false,cacheDir:resolve("work/critic-rivals/screens/vite"),server:{host:'127.0.0.1',port:53187,strictPort:true,hmr:false,watch:null}})
await server.listen()
console.log("Ready "+process.pid)
