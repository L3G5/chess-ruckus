import { Vector3, Mesh, Euler } from 'three'
import { Rehearsal, specFor } from './rehearse'
import { beat, mirror, ramp } from '../choreography/motion'

const pen={beginPath(){},arc(){},fill(){},fillText(){},fillRect(){}}
Object.assign(globalThis,{document:{createElement:()=>({getContext:()=>pen})}})
const stage=new Rehearsal()
type Sample={t:number,s:number,a:Vector3,b:Vector3,hand:Vector3}
const samples:Sample[]=[]
const mode = process.argv[2] || 'rb'
for(const seed of [42,43]) for (const style of ['court','festival','medieval','modern'] as const)
for(const deg of [-135,-90,-45,0,45,90,135,180])for(let f=mode==='rb'?36:85; f<(mode==='rb'?129:112);f++){
  const t=f/200
  const {mover,victim}=stage.pose(specFor(mode,seed), t,style,false,deg*Math.PI/180)
  stage.props.root.traverseVisible(mesh=>{
    if(!(mesh instanceof Mesh))return
    const matrix=mesh.parent!.matrixWorld.clone().invert()
    const a=new Vector3().setFromMatrixPosition(mover.head.matrixWorld).applyMatrix4(matrix)
    const b=new Vector3().setFromMatrixPosition(victim.head.matrixWorld).applyMatrix4(matrix)
    samples.push({t,s:mirror(seed),a,b,hand:mesh.position.clone()})
  })
}
stage.dispose()
const options=[]
const p=new Vector3(),dir=new Vector3(),angle=new Euler()
function gap(v:Vector3) {
  p.subVectors(v,hand)
  return p.addScaledVector(dir,-Math.min(.405,Math.max(-.065,p.dot(dir)))).lengthSq()
}
let hand = new Vector3()
for(const tilt of [-.414,-.295,-.161,-.026,.067]) for(const twist of [-.6,-.3,0,.3,.6]) for(const swing of [.171,.291,.444,.688,.867])for(const point of [0,.127,.333,.519]){
  let best=Infinity
  for(const sample of samples){
    const {t,s,a,b}=sample
    hand=sample.hand
    if(mode==='rb'){
      const right=beat(t,.203,.307,.351,.437)
      const forward=beat(t,.368,.46,.558,.712)
      angle.set(tilt+point*forward,twist*s,-s*(right*swing+.088-.216*forward),'YXZ')
      dir.set(0,1,0).applyEuler(angle)
      best=Math.min(best,gap(a),gap(b))
    }else{
      const crack=ramp(t,.442,.578)
      p.copy(hand)
      p.z+=tilt*crack
      p.y+=point*crack
      p.x+=twist*s*crack
      best=Math.min(best,p.distanceToSquared(a),p.distanceToSquared(b))
    }
  }
  options.push([+Math.sqrt(best).toFixed(4),tilt,twist,swing,point])
}
console.log(options.sort((a,b)=>b[0]-a[0]).slice(0,4))
console.log(options.filter(v=>v[3]>.44&&v[4]>.25).slice(0,5))
