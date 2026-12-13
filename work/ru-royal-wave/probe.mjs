// Run local tests through the same virtual links as the gallery review.
import {createServer} from 'vite'
import {preview} from './rehearse.mjs'
import {resolve} from 'node:path'
const base=resolve('work/ru-royal-wave')
const vite=await createServer({configFile:false,cacheDir:base+'/vite-probe-node',server:{
 host:'127.0.0.1',port:0,hmr:false,watch:null},plugins:[preview],logLevel:'error'})
try{
 for(const source of process.argv.slice(2))await vite.ssrLoadModule('/work/ru-royal-wave/'+source)
}finally{
 await vite.close()
}
