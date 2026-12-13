import {createServer} from 'vite'
import {patch} from './patch.mjs'
import {fileURLToPath} from 'node:url'
import {mkdirSync} from 'node:fs'
const base=fileURLToPath(new URL('.',import.meta.url))
mkdirSync(base+'.cache',{recursive:true})
process.env.TMPDIR=base+'.cache'
const server=await createServer({configFile:false,plugins:[patch],server:{middlewareMode:true,hmr:false,watch:null,ws:false},cacheDir:base+'vite-ssr',optimizeDeps:{noDiscovery:true}})
try{
  for(const module of process.argv.slice(2))await server.ssrLoadModule('/work/'+module)
}finally{await server.close()}
