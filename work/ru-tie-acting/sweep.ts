import assert from 'node:assert/strict'
import { Mesh } from 'three'
import { figure, styles, stubDOM } from '../ru-ensemble-props/rehearse'
import { tieBits } from '../ru-ties'
import { tiePose } from './index'

const steps=Number(process.env.STEPS??40)
const seeds=(process.env.SEEDS??'0,1,13,17').split(',').map(Number)
const looks=(process.env.LOOK??'.18,.64,1.044').split(',').map(Number)
const shots=Object.keys(tieBits) as (keyof typeof tieBits)[]
const roles=['p','r','n','b','q','k'] as const

// An upper bound on the diameter of a group of actors in the same pose clock,
// seen under a common heading. Festival noses and hats project fore and aft.
// Include both limits of an adjacent pair's camera elevation adjustment.
const n=48
const xAxis=Float64Array.from({length:n},(_,i)=>Math.cos(2*Math.PI*i/n))
const zAxis=Float64Array.from({length:n},(_,i)=>Math.sin(2*Math.PI*i/n))
const core=.38
class Width {
  readonly maxima=new Float64Array(n).fill(core)
  include(x:number,z:number) {
    for(let i=0;i<n;i++)this.maxima[i]=Math.max(this.maxima[i],xAxis[i]*x+zAxis[i]*z)
  }
  diameter(){
    let d=0
    for(let i=0;i<n/2;i++)d=Math.max(d,this.maxima[i]+this.maxima[i+n/2])
    return d/Math.cos(Math.PI/n)
  }
}

const restore=stubDOM()
let frames=0
for(const style of styles){
  if(process.env.STYLES&&!process.env.STYLES.includes(style))continue
  const cast=roles.flatMap(role=>[true,false].map(white=>figure(style,role,white)))
  if(process.env.PHOTOS)for(const actor of cast)actor.setPhoto('sample')
  let lowest=Infinity,reach=0,mark='',span=0,where=''
  const festival=style==='festival'
  for(const id of shots)for(let j=0;j<=steps;j++)for(const angle of looks){
    const width=new Width()
    const t=j/steps
    const edge=Math.min(1,t*6,(1-t)*6)
    for(const actor of cast){
      const role=actor.piece.role,king=role==='k'
      for(const seed of king?[actor.seed]:seeds)for(const first of king?[true,false]:[true]){
        const pose=tiePose(id,role,seed,t,first,style)
        actor.root.position.set(0,pose.lift,0)
        for(const gaze of festival?[angle-.016,angle+.016]:[angle]){
          actor.pose(pose,0,gaze,0,edge*edge*(3-2*edge))
          actor.root.updateMatrixWorld(true)
          frames++
          actor.root.traverseVisible(mesh=>{
            if(!(mesh instanceof Mesh))return
            const e=mesh.matrixWorld.elements,v=mesh.geometry.attributes.position.array
            let d=0,y=Infinity
            for(let i=0;i<v.length;i+=3){
              const a=v[i],b=v[i+1],c=v[i+2]
              const x=e[0]*a+e[4]*b+e[8]*c+e[12]
              const z=e[2]*a+e[6]*b+e[10]*c+e[14]
              const r=x*x+z*z
              if(festival&&r>core*core)width.include(x,z)
              d=Math.max(d,r)
              y=Math.min(y,e[1]*a+e[5]*b+e[9]*c+e[13])
            }
            lowest=Math.min(lowest,y)
            if(d>reach){reach=d;mark=[id,j,gaze,role,seed,first].join(' ')}
          })
        }
      }
    }
    if(festival&&t>=.08&&t<=.92&&width.diameter()>span){
      span=width.diameter()
      where=[id,j,angle].join(' ')
    }
  }
  for(const actor of cast)actor.dispose()
  console.log(style,{lowest,radius:Math.sqrt(reach),mark,...festival?{span,where}:{}})
  assert.ok(lowest>=-.00001)
  assert.ok(festival?span<=1:reach<=.25)
}
restore()
console.log(frames,'poses')
