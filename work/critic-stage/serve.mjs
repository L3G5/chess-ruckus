import {createServer} from 'vite'
const server=await createServer({configFile:false,cacheDir:'work/critic-stage/.vite',server:{host:'127.0.0.1',port:5327,strictPort:true,hmr:false},logLevel:'warn'})
await server.listen()
console.log(server.resolvedUrls)
