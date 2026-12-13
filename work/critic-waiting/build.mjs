// Local investigation only. Run with node --experimental-strip-types.
// Keep production files untouched. Vite reads project sources and writes
// one trial into this directory. The optional viewer is a timing experiment,
// not a finished UI for loading, cancellation, errors or reconnects.
import {build} from 'vite'
import {resolve} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {readFileSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
const here=fileURLToPath(new URL('.',import.meta.url))
const root=resolve(process.env.ROOT||here+'../..')
process.env.TMPDIR=here+'cache'
process.chdir(root)
const config=(await import(pathToFileURL(root+'/vite.config.ts'))).default
const id=process.argv[2]||'viewer'
assert.ok(['control','viewer','inline'].includes(id))
const options=id.split('-')
function swap(source,from,to){
  assert.ok(source.includes(from),from)
  return source.replace(from,to)
}
if(options.includes('viewer')){
  delete config.build.rollupOptions.output.manualChunks.theatre
  config.build.cssCodeSplit=false
}
config.plugins.push({
  name:'measure-startup',
  enforce:'pre',
  transform(source,id){
    if(options.includes('viewer')&&id.endsWith('/src/ui/dialogs.ts')){
      source=swap(source,"import { Library, libraryMarkup, type Programme, type ReplayPart } from '../library/library'",`import type { Library, Programme, ReplayPart } from '../library/library'`)
      source=swap(source,'  rehearse(turn?:Turn','  async rehearse(turn?:Turn')
      source=swap(source,"this.mode=this.active='library'",`const {Library,libraryMarkup}=await import('../library/library')
    this.mode=this.active='library'`)
      return source
    }
    if(options.includes('inline')&&id.endsWith('/work/chess/bot.ts')){
      return "import SearchWorker from './worker.ts?worker&inline'\n"+swap(source,"new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' })","new SearchWorker()")
    }
  }
})
const outDir=here+'prototype/'+id
const result=await build({...config,root,configFile:false,cacheDir:here+'cache/vite',envFile:false,logLevel:'warn',
  build:{...config.build,outDir,emptyOutDir:true,reportCompressedSize:false}})
const html=readFileSync(resolve(outDir,'index.html'),'utf8')
let amount=0
for(const asset of result.output){
  const used=html.includes(asset.fileName)
  if(!used&&asset.type!=='chunk')continue
  const bytes=gzipSync(asset.type==='chunk'?asset.code:asset.source).length
  if(used)amount+=bytes
  console.log(asset.fileName,bytes,used?'before':'after')
}
console.log(id,amount,'compressed before initial screen')
