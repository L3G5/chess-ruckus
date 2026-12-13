import {load,save} from './harness.mjs'
const d=(a,b)=>Math.hypot(...a.map((n,j)=>n-b[j]))
const rows=[]
for(const key of process.argv.slice(2)){
  const rowsByShot=[]
  for(const {meta:m,at} of load('sweep-'+key)){
    const id=[m.key,m.style,m.seat,m.seed].join('.')
    const result={id,frames:at.length,blocked:0,axis:0}
    const report=(name,value,t,max=false)=>{
      if(value==null)return
      if(!result[name]||(max?result[name].v<value:result[name].v>value))result[name]={v:+value.toFixed(5),t}
    }
    for(const [i,f]of at.entries()){
      for(const name of ['first','second']){
        const fruit=f[name]
        if(!fruit)continue
        const {t}=f
        const prev=at[i-1]?.[name]
        if(prev&&fruit.tip&&prev.tip){
          report('step',Math.max(d(fruit.tip,prev.tip),d(fruit.base,prev.base))/(t-at[i-1].t)*.01,t,true)
          const direction=q=>q.tip.map((x,j)=>x-q.base[j])
          const a=direction(prev),b=direction(fruit)
          const dot=a.reduce((s,n,j)=>s+n*b[j],0)/Math.hypot(...a)/Math.hypot(...b)
          report('angle',Math.acos(Math.min(1,dot))*180/Math.PI/(t-at[i-1].t)*.01,t,true)
        }
        result.blocked+=+(fruit.others.gap<=0)
        result.axis+=+(!!fruit.others.anchor)
        report(name,fruit.others.gap,t)
        report('bottom',fruit.low,t)
        report('pair',fruit.peer,t)
        if(fruit.faces)report(name+'Head',Math.min(...fruit.faces),t)
        if(fruit.grip){
          if(name==='first'){
            if(t>=.206&&t<=.416)report('offer',Math.min(...fruit.grip.slice(0,2)),t)
            if(t>=.416&&t<=.496)report('toss',Math.max(...fruit.grip),t)
            if(t>=.496&&t<=.717)report('catch',Math.min(...fruit.grip.slice(2)),t)
          }
          if(name==='second'&&t>=.64&&t<=.802)report('secondGrip',Math.min(...fruit.grip.slice(0,2)),t)
        }
      }
    }
    rowsByShot.push(result)
  }
  const result={key,n:rowsByShot.length,blocked:rowsByShot.filter(r=>r.blocked).length,events:rowsByShot.reduce((s,r)=>s+r.blocked,0),axis:rowsByShot.reduce((s,r)=>s+r.axis,0)}
  const minima={}
  for(const label of ['first','second','bottom','pair','firstHead','secondHead','offer','toss','catch','secondGrip','step','angle']){
    const sgn=['step','angle'].includes(label)?-1:1
    const r=rowsByShot.filter(r=>r[label]).sort((a,b)=>sgn*(a[label].v-b[label].v))[0]
    if(!r)continue
    minima[label]=[r.id,r[label].t,r[label].v]
    result[label]=r[label].v
  }
  if(process.env.DETAIL)console.log(key,minima)
  save('physical-'+key,{result,minima,rowsByShot})
  rows.push(result)
}
console.table(rows)
