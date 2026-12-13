// Run local tests through the same virtual links as the gallery review.
import {createServer} from 'vite'
import {insert} from './insert.mjs'
import {resolve} from 'node:path'
const base=resolve('work/ru-flying-lesson')
const vite=await createServer({configFile:false,cacheDir:base+'/vite-probe-node',server:{
 middlewareMode:true,ws:false,hmr:false,watch:null},plugins:[insert()],logLevel:'error'})
try{
 for(const source of process.argv.slice(2))await vite.ssrLoadModule('/work/ru-flying-lesson/'+source)
}finally{
 await vite.close()
}
