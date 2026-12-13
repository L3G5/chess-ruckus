import fs from 'node:fs'
for(const style of ['medieval','modern','court']){
 const file='work/critic-fidelity/screens/'+style+'-scan.json'
 if(!fs.existsSync(file))continue
 const rows=JSON.parse(fs.readFileSync(file))
 console.log(style,rows.length,'poses',new Set(rows.map(r=>r[0])).size,'clips')
 for(const [j,dir,th] of [[3,1,-.06],[4,1,-.02],[5,-1,1.65],[6,1,.162],[7,1,.075]]){
   if(!rows[0][j])continue
   const uniq=new Set()
   const flagged=rows.filter(r=>(r[j]-th)*dir<0).sort((a,b)=>(a[j]-b[j])*dir)
   const tested=flagged.filter(r=>!uniq.has(r[0])&&uniq.add(r[0]))
   console.log(j,th,flagged.length,uniq.size,tested.slice(0,10).map(r=>r[0]+' '+r[1]+' '+r[2]+' '+r[j]).join(' | '))
 }
}
