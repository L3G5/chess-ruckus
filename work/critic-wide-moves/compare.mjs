import {readFileSync} from 'node:fs'
const dist=(a,b,ra={x:0,y:0},rb=ra)=>Math.hypot(a.x-ra.x-b.x+rb.x,a.y-ra.y-b.y+rb.y)
const avg=list=>list.reduce((sum,n)=>sum+n,0)/list.length
const ids={b:[[1,8],[8,11],[1,11],[0,4],[2,10]],r:[[0,2],[0,6],[2,6],[2,8],[6,8],[0,8],[4,8]],n:[[1,9],[6,8],[6,9],[8,9],[2,8],[1,6]],q:[[0,8],[0,11],[8,11],[1,11],[4,5],[3,7]],k:[[1,7],[1,11],[5,8],[2,3],[0,2],[3,8],[8,10]]}
for(const role of 'brnqk'){
  const sets=['court-'+role+'-w-43','court-'+role+'-b-42','modern-'+role+'-b-42']
  const all=[]
  for(const key of sets){
    let data
    try{data=JSON.parse(readFileSync(new URL('./.cache/phone-'+key+'.json',import.meta.url)))}catch{continue}
    for(const a of data)for(const b of data){
      if(a.variant>=b.variant)continue
      const frames=a.frames.map((fa,i)=>{
        const fb=b.frames[i],local=(a,b)=>dist(fa[a],fb[b],fa.root,fb.root)
        const hands=Math.min(local('left','left')+local('right','right'),local('left','right')+local('right','left'))
        return {root:dist(fa.root,fb.root),local:(hands+local('head','head'))/3}
      })
      const id=role+a.variant+'/'+role+b.variant
      let pair=all.find(x=>x.id===id)
      if(!pair){
        pair={id,local:[],root:[],props:[a,b].some(t=>t.frames.some(f=>f.props)),report:ids[role].some(x=>x[0]===a.variant&&x[1]===b.variant)}
        all.push(pair)
      }
      for(const k of ['local','root'])pair[k].push(avg(frames.map(f=>f[k])))
    }
  }
  const list=all.filter(x=>!x.props).sort((a,b)=>avg(a.local)-avg(b.local))
  console.log(role, 'local pose average across views, followed by each view in order. Then root distance for each view')
  for(const [i,pair] of list.entries())if(i<6||pair.report){
    const show=a=>a.map(n=>n.toFixed(1)).join(' ')
    console.log(pair.id,avg(pair.local).toFixed(1),show(pair.local),' | ',avg(pair.root).toFixed(1),show(pair.root))
  }
}
