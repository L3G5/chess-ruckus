import {createServer} from 'vite'
import {resolve} from 'node:path'
import {rehearsal,localPort} from './rehearsal.mjs'
const root=resolve('work/ru-bishop-ring')
process.env.TMPDIR=root+'/.cache'
const server=await createServer({plugins:process.env.STOCK?[]:[rehearsal],configFile:false,cacheDir:root+'/.cache/ssr',
  logLevel:'error',server:{host:'127.0.0.1',port:await localPort(),strictPort:true,hmr:false,watch:null}})
try{
  await server.listen()
  for(const f of process.argv.slice(2))await server.ssrLoadModule('/'+f)
}finally{await server.close()}
