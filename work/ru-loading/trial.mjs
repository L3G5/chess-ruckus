import {build} from 'vite'
import config from '../../vite.config.ts'
import {gzipSync} from 'node:zlib'
import {mkdirSync,writeFileSync} from 'node:fs'
const out=process.argv[2]||'trial'
const outDir='work/ru-loading/.cache/'+out
if(out.startsWith('before')){
  config.build.rollupOptions.output.manualChunks=id=>id.includes('/node_modules/three/')?'three':undefined
}
if(out.endsWith('changed'))config.plugins.push({
 name:'proof-dialogue',
 transform(code,id){if(id.endsWith('/work/ru-pair-lines/first.ts'))return code.replace('You are now.','You are now!')}
})
mkdirSync(outDir,{recursive:true})
const b=await build({...config,configFile:false,logLevel:'warn',build:{...config.build,outDir,emptyOutDir:true,reportCompressedSize:false}})
const chunks=b.output.filter(b=>b.type==='chunk')
const names=Object.fromEntries(chunks.map(c=>[c.fileName,c.name]))
const graph=[]
for(const c of chunks){
 graph.push({name:c.name,file:c.fileName,gzip:gzipSync(c.code).byteLength,bytes:Buffer.byteLength(c.code),imports:c.imports.map(i=>names[i]||i),modules:c.moduleIds.map(id=>id.slice(process.cwd().length+1))})
}
for(const c of graph)console.log(c.name,c.gzip,c.bytes,c.imports.join(' '))
console.log('total gzip',graph.reduce((a,c)=>a+c.gzip,0))
writeFileSync('work/ru-loading/.cache/'+out+'-chunks.json',JSON.stringify(graph))
