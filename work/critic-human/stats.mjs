import {readFileSync} from 'node:fs'

for(const label of process.argv.slice(2)){
  const collection=JSON.parse(readFileSync('work/critic-human/screens/'+label+'/info-board-human.json'))
  for(const [name,data] of Object.entries(collection)){
    const w=name.endsWith('w')
    const gather=(indices)=>{
      const rows=data.report.filter(v=>indices.includes(v.id.slice(-1)))
      const sum=key=>rows.map(r=>r[key]).reduce((a,b)=>a+b,0)
      return [sum('eyes'),sum('brows'),(sum('range')/rows.length).toFixed(2)]
    }
    const gaps=data.report.filter(v=>v.gap!==null)
    console.log(label,name,'near pawns',gather(w?'2':'7'),'far pawns',gather(w?'7':'2'),'near court',gather(w?'1':'8'),'min gap',Math.min(...gaps.map(r=>r.gap)).toFixed(2),gaps.filter(r=>r.cross).map(r=>[r.id,r.cross]))
  }
}
