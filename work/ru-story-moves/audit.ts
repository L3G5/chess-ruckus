import {Mesh} from 'three'
import {inside,outline,overlap} from '../ru-angle/contact'
import {styles,studio,stage} from './model'
import {mkdirSync,writeFileSync} from 'node:fs'

const base='work/ru-story-moves/.cache'
mkdirSync(base,{recursive:true})
const step=Number(process.env.STEP??10)
const actors=(process.env.ACTORS??'1,62').split(',').map(Number)
const variants=(process.env.WALKS??'12,13,14').split(',').map(Number)
const seeds=(process.env.SEEDS??'42,43').split(',').map(Number)
const views=(process.env.TILTS??'0.211,0.55').split(',').map(Number)
const rows:{key:string,t:number,hits:number}[]=[]
studio(()=>{
  let n=0
  for(const index of actors)for(const style of styles)for(const portrait of [false,true]){
    const m=stage(style,index,portrait)
    const side=portrait?'print':'plain'
    for(const v of variants)for(const seed of seeds)for(const tilt of views)for(let i=3;i<1000;i+=step){
      const t=i/1000
      const pose=m.draw(v,t,seed,tilt)
      const key=style+' '+side+' '+index+' '+v+' '+seed+' '+tilt
      const count=(label:string,hits:number)=>rows.push({key:key+' '+label,t,hits})
      const a=outline(m.lead.root,m.lead,1,56)
      const b=outline(m.props.root,undefined,1,56)
      if(b.floor<-.001)count('floor',-b.floor)
      if(b.ceiling>3.4)count('ceiling',b.ceiling)
      const picture=inside(m.lead,m.props.root)
      const own=inside(m.lead,m.lead.root,true)
      if(picture>.003)count('prop',picture)
      if(own>.003)count('self',own)
      if(m.lead.piece.role==='n'&&pose.advance>.275&&pose.advance<.725&&b.floor<1.109)count('low',b.floor)
      const parts=new Map<string,Set<number>>()
      const detail=!!process.env.DETAIL
      if(detail)m.props.root.traverseVisible(o=>{
        if(!(o instanceof Mesh))return
        const label=o.name||o.parent?.name||'prop'
        parts.set(label,outline(o,undefined,1,56).parts.get('rule')!)
      })
      for(const [name,part] of a.parts){
        if(!/head|body/.test(name))continue
        for(const [label,prop] of detail?parts:b.parts){
          const hits=overlap(part,prop)
          if(hits>2)count(name.split(' ')[1]+(detail?'_'+label.replaceAll(' ','-'):''),hits)
        }
      }
      n++
    }
    m.dispose()
  }
  console.log(n,'poses')
})
const file=base+'/'+(process.env.FILE??'knights')+'.json'
writeFileSync(file,JSON.stringify(rows))
const summary=new Map<string,typeof rows>()
for(const row of rows){
  const [,,,v,,,name]=row.key.split(' ')
  const kind=v+' '+name
  if(!summary.has(kind))summary.set(kind,[])
  summary.get(kind)!.push(row)
}
for(const [kind,r] of summary){
  r.sort((a,b)=>kind.endsWith(' low')?a.hits-b.hits:b.hits-a.hits)
  console.log(kind,r.length,r[0].key,r[0].t,+r[0].hits.toFixed(4))
}
console.log('details',file)
