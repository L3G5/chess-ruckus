import { Matrix4, Mesh, Vector3 } from 'three'
import { interludeProps } from './index'
import { Rehearsal, specFor } from './rehearse'

const pen={beginPath(){},arc(){},fill(){},fillText(){},fillRect(){}}
Object.assign(globalThis,{document:{createElement:()=>({getContext:()=>pen})}})

const samples = Number(process.env.SAMPLES || 100)
const angles = (process.env.ANGLES || '90').split(',').map(Number)
const stage = new Rehearsal()
let count=0
const values = new Map<string, {value:number, at:string}>()
const A = new Matrix4(), B = new Matrix4(), point = new Vector3()
const previous = new Map<number,Vector3>()
const watch = process.argv.slice(2)
const pairs = watch.length ? watch : Object.keys(interludeProps)
for (const id of pairs) {
  const closest = (name:string,value:number,at:string)=>{
    const key=id+' '+name
    if(value<(values.get(key)?.value??Infinity))values.set(key,{value,at})
  }
  for (const style of ['festival','court','medieval','modern'] as const) for(const seed of [42,43]) for (const deg of angles) {
    const bearing = deg*Math.PI/180
    const spec=specFor(id,seed)
    previous.clear()
    for (let i=1;i<samples;i++) {
      const t=i/samples
      const {mover,victim}=stage.pose(spec,t,style,i%2===0,bearing)
      A.copy(mover.head.matrixWorld).invert()
      B.copy(victim.head.matrixWorld).invert()
      const at=style+' '+seed+' '+deg+' '+t.toFixed(3)
      let innerA=Infinity,innerB=Infinity,low=Infinity,high=-Infinity
      const active=new Set<number>()
      stage.props.root.traverseVisible(mesh=>{
        if(!(mesh instanceof Mesh))return
        const e=mesh.matrixWorld.elements
        if(!e.every(Number.isFinite))throw new Error('Invalid matrix '+id+' '+at)
        const xyz=mesh.geometry.attributes.position.array
        const a=A.elements,b=B.elements
        for(let j=0;j<xyz.length;j+=3){
          const x=xyz[j], y=xyz[j+1], z=xyz[j+2]
          const u=e[0]*x+e[4]*y+e[8]*z+e[12]
          const v=e[1]*x+e[5]*y+e[9]*z+e[13]
          const w=e[2]*x+e[6]*y+e[10]*z+e[14]
          low=Math.min(low,v)
          high=Math.max(high,v)
          const ax=a[0]*u+a[4]*v+a[8]*w+a[12]
          const ay=a[1]*u+a[5]*v+a[9]*w+a[13]
          const az=a[2]*u+a[6]*v+a[10]*w+a[14]
          innerA=Math.min(innerA,ax*ax+ay*ay+az*az)
          if(victim.root.visible){
            const bx=b[0]*u+b[4]*v+b[8]*w+b[12]
            const by=b[1]*u+b[5]*v+b[9]*w+b[13]
            const bz=b[2]*u+b[6]*v+b[10]*w+b[14]
            innerB=Math.min(innerB,bx*bx+by*by+bz*bz)
          }
        }
        point.copy(mesh.geometry.boundingSphere.center).applyMatrix4(mesh.matrixWorld)
        const old=previous.get(mesh.id)
        if(old) closest('delta',-old.distanceTo(point),at)
        previous.set(mesh.id,point.clone())
        active.add(mesh.id)
      })
      for(const key of previous.keys())if(!active.has(key))previous.delete(key)
      if(!active.size)continue
      ++count
      closest('min',low,at)
      closest('top',-high,at)
      closest('own',Math.sqrt(innerA),at)
      closest('other',Math.sqrt(innerB),at)
    }
  }
}
console.log('Frames with a prop',count,'samples per clip',samples,'angles',angles)
console.log('ID  floor    top   lead  partner  step')
for(const id of pairs){
  const keys = ['min','top','own','other','delta']
  const results = keys.map(k=>values.get(id+' '+k)!)
  console.log(id,results.map(r=>r.value.toFixed(3).padStart(6)).join(' '))
  const thresholds=[-.007,-1.84,.117,.117,-.46*100/samples]
  for(const [i,r] of results.entries()){
    if(r.value<thresholds[i]) console.log('  ',keys[i],r.at)
  }
}
stage.dispose()
