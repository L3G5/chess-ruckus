import {createServer} from 'vite'
import {createServer as net} from 'node:net'
const dynamic=net()
await new Promise(y=>dynamic.listen(0,'127.0.0.1',y))
const port=dynamic.address().port
await new Promise(y=>dynamic.close(y))
const root = 'work/critic-cast-lobby'
const vite=await createServer({configFile:false,base:'./',cacheDir:root+'/vite',server:{host:'127.0.0.1',port,strictPort:true,hmr:false,fs:{strict:true},open:false}})
await vite.listen()
const url='http://127.0.0.1:'+vite.httpServer.address().port+'/'
export {vite,url}
