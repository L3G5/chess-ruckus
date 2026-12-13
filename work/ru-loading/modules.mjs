import {build} from 'vite'
import {relative} from 'node:path'
import {gzipSync} from 'node:zlib'
import {mkdirSync,writeFileSync} from 'node:fs'
const folder='work/ru-loading/.cache'
mkdirSync(folder,{recursive:true})
const rows=[]
const fixtures=[]
const result=await build({logLevel:'error',build:{write:false},plugins:[{
  name:'read-graph',
  generateBundle(_,bundle){
    for(const block of Object.values(bundle))if(block.type==='chunk'){
      for(const [file,entry] of Object.entries(block.modules)){
        const info=this.getModuleInfo(file)
        rows.push({
          file:relative(process.cwd(),file),size:entry.renderedLength,gz:gzipSync(entry.code||'').byteLength,
          imports:info.importedIds.map(id=>relative(process.cwd(),id)),entry:block.isEntry,
          chunk:block.name,
        })
      }
    }
  },
}]})
for(const file of result.output)if(file.type==='chunk')fixtures.push([file.fileName,file.code.length,gzipSync(file.code).length])
writeFileSync(folder+'/modules.json',JSON.stringify(rows))
const directory={}
for(const row of rows.filter(row=>row.entry)){
  const key=row.file.split('/').slice(0,2).join('/')
  directory[key]=(directory[key]||0)+row.gz
}
console.log('Initial build',fixtures)
console.log(rows.length,'included modules')
console.log(Object.entries(directory).sort((a,b)=>b[1]-a[1]).slice(0,25))
console.log('Largest modules from the entry chunk')
console.log(rows.filter(row=>row.entry).sort((a,b)=>b.gz-a.gz).slice(0,16).map(r=>[r.file,r.gz]))
