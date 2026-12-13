import { readFileSync } from 'node:fs'

// Combine multiple batches without double counting a repeated route.
const records=new Map()
for(const path of process.argv.slice(2)){
  let data
  for(const line of readFileSync(path,'utf8').split('\n')){
    const cells=line.trim().split(/\s+/)
    if(!cells[0])continue
    if(cells.length===3&&/^[wb]$/.test(cells[1])){
      const key=cells.join('/')+(path.includes('normal')?'/normal':'/photo')
      data={samples:0,rows:[]}
      records.set(key,data)
    }else if(cells[1]==='poses')data.samples=Number(cells[0])
    else data.rows.push(cells)
  }
}
const results=new Map()
let count=0
for(const [route,{samples,rows}] of records){
  count+=samples
  for(const cells of rows){
    const [style,variant]=cells
    const index=cells.findIndex((s,i)=>i>=2&&Number.isFinite(Number(s)))
    const score=Number(cells[index])
    const key=variant+' '+cells.slice(2,index).join(' ')
    const values=results.get(key)
    if(!values||score<values.score)results.set(key,{score,style,route,take:cells[index+1],mark:cells[index+2]})
  }
}
console.log(count+' poses across '+records.size+' samples')
for(const [key,item] of [...results].sort())console.log(key,...Object.values(item))
