import { Mesh, Vector3 } from 'three'
import { Carved } from '../../src/art/carved'
import { Puppet } from '../../src/art/puppet'
import { Player } from '../../src/art/player'
import { player } from '../ru-acting/cast'
import { finish } from '../choreography/motion'
import { finalePose } from './index'
const fake={beginPath(){},arc(){},fill(){},fillText(){},fillRect(){}}
Object.assign(globalThis,{document:{createElement:()=>({getContext:()=>fake})}})
const styles=['festival','court','medieval','modern'] as const
const piece=player('k',true)
const actors=styles.map(style=>style==='court'?new Carved(piece):style==='festival'?new Puppet(piece):new Player(piece,style))
const t=.829
const row=['pitch','yaw','headPitch','headYaw','tilt','stretch','z','lift','x']
const raw=process.argv.slice(2).map(Number)
const a=finalePose('fifty',0,4,t,43)
const defaults=[a.pitch,a.yaw,a.headPitch,a.headYaw,0,a.stretch,-.102,.055,.782]
function show(params:number[]){
  const [pitch,yaw,headPitch,headYaw,headRoll,stretch,z,lift,x]=params
  console.log(row.map((name,i)=>name+'='+params[i].toFixed(3)).join(' '))
  for(const [i,actor] of actors.entries()){
    const style=styles[i]
    const p=finish({...a,pitch,yaw,headPitch,headYaw,headRoll,stretch,lift},'k')
    actor.root.position.set(-x,p.lift,z)
    actor.pose(p,0,.348*.63+z*.032,0,1)
    actor.root.updateMatrixWorld(true)
    const mouth=(i===0?new Vector3(0,-.151,.209):i===1?new Vector3(0,-.082,.006):new Vector3(0,-.071,.152))
    mouth.applyMatrix4(actor instanceof Carved?actor.mask.matrixWorld:actor.head.matrixWorld)
    const loc=(v:Vector3)=>v.toArray().map(a=>a.toFixed(3)).join(', ')
    let low=10,right=-10
    const top=new Vector3()
    actor.root.traverseVisible(m=>{
      if(!(m instanceof Mesh))return
      const mat=m.matrixWorld.elements,points=m.geometry.attributes.position.array
      for(let k=0;k<points.length;k+=3){
        const a=points[k],b=points[k+1],c=points[k+2]
        const xx=mat[0]*a+mat[4]*b+mat[8]*c+mat[12]
        const y=mat[1]*a+mat[5]*b+mat[9]*c+mat[13]
        const z=mat[2]*a+mat[6]*b+mat[10]*c+mat[14]
        if(xx>right){right=xx;top.set(xx,y,z)}
        low=Math.min(low,y)
      }
    })
    console.log(style.padEnd(10),'mouth',loc(mouth),'lowest',low.toFixed(3),'right',loc(top))
  }
}
show(defaults)
for(let i=0;i<raw.length;i+=9)show(defaults.map((x,j)=>raw[i+j]??x))
for(const actor of actors)actor.dispose()
