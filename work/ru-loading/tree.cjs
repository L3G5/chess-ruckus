const data=require('./.cache/modules.json')
const rows=new Map(data.filter(x=>x.entry).map(r=>[r.file,r]))
const units=Array.from(rows.keys()).filter(f=>!f.includes('lucide')&&f.endsWith('.ts'))
const readable=k=>k.startsWith('src/')?k.slice(4):k.replace('work/','').replace(/\/index\.ts$/, '')
if(process.argv.includes('--list'))console.log(units.map(readable).join(' '))
const labels=process.argv.slice(2)
const seen=new Set()
for(const token of labels) {
 const f=units.find(f=>readable(f)===token)
 if(!f)continue
 const other=[]
 const scan=file=>{
   if(!rows.has(file)||seen.has(file))return
   seen.add(file)
   const r=rows.get(file)
   other.push(r)
   for(const q of r.imports)scan(q)
 }
 scan(f)
 console.log(readable(f),other.length,Math.round(other.reduce((a,r)=>a+r.gz,0)/1024),other.sort((a,b)=>b.gz-a.gz).slice(0,7).map(x=>readable(x.file)).join(' '))
}
