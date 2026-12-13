import {moveVariant} from '../choreography/routines.ts'
import {mirror} from '../choreography/motion.ts'
import {start,at,round} from './study.js'
import {Matrix4} from 'three'

// Inspect the actual mesh vertices in the projection installed by Show.tick.
const vp=new Matrix4(),mx=new Matrix4()
function edge(object){
  let peak=-Infinity
  object.traverseVisible(o=>{
    if(!o.isMesh)return
    const a=o.geometry.attributes.position.array
    const v=mx.multiplyMatrices(vp,o.matrixWorld).elements
    for(let j=0;j<a.length;j+=3){
      const x=a[j],y=a[j+1],z=a[j+2]
      const p=(v[1]*x+v[5]*y+v[9]*z+v[13])/(v[3]*x+v[7]*y+v[11]*z+v[15])
      peak=Math.max(peak,p)
    }
  })
  return round((1-peak)*.5,5)
}
function setView(){vp.multiplyMatrices(stage.camera.projectionMatrix,stage.camera.matrixWorldInverse)}

const seeds=[[],[]]
for(let i=42;seeds.some(l=>l.filter(Boolean).length<12);i++)seeds[(mirror(i)+1)/2][moveVariant({seed:i,role:'n'})]??=i
const sets=[
 'g1f3','g1h3','e2e4 e7e5 g1e2','b1a3','b1c3','d2d4 d7d5 b1d2',
 'g1f3 g8f6 f3g1','g1h3 g8f6 h3g1','e2e4 e7e5 g1e2 g8f6 e2g1',
 'b1a3 g8f6 a3b1','b1c3 g8f6 c3b1','d2d4 d7d5 b1d2 g8f6 d2b1'
]
function labels(){
  let pad=Infinity
  stage.table.labels.traverseVisible(o=>{
    if(!o.isMesh)return
    const g=o.geometry.attributes.position
    for(let i=0;i<g.count;i++){
      const {x,y}=stage.project(o.position.clone().fromBufferAttribute(g,i).applyMatrix4(o.matrixWorld))
      pad=Math.min(pad,x,y,stage.width-x,stage.height-y)
    }
  })
  return round(pad,1)
}
export function verify(style,delta=0,mode='small'){
  const result=[]
  const indices=mode==='many'?[0,1,2,4,6,7,8,10]:mode==='small'?[0,1,7,8]:[0,1,7]
  for(const index of indices){
    const key=sets[index]
    const choices=mode==='turn'?[42,47,48,53,44,50,59,60,58,56,70,49]:mode==='many'?seeds.flat():mode==='small'?[47,95,48]:[47,42,53,48]
    for(const seed of choices){
      const meta=start({key,style,side:'b',seed,delta})
      const source=stage.actors.get(game.main.motion.turn.result.piece.id)
      const initial=stage.camera.projectionMatrix.clone()
      const camera=stage.camera.matrixWorld.clone()
      const sample={style,move:key.split(' ').at(-1),seed,id:meta.id,hand:meta.hand,delta,room:0,top:1,base:1,when:0,label:1e5}
      const count=mode==='turn'?20:30
      for(let i=0;i<count;i++){
        const q=.10+.8*i/(count-1)
        at(q)
        setView()
        const edgeY=Math.min(edge(source.model.root),edge(stage.props.root))
        const room=initial.elements[5]/stage.camera.projectionMatrix.elements[5]-1
        sample.base=Math.min(sample.base,round(edgeY*(1+room)-room,5))
        sample.room=Math.max(sample.room,round(room,5))
        if(i===Math.floor(count/2))sample.label=labels()
        if(edgeY<sample.top){sample.top=edgeY;sample.when=round(q,3)}
      }
      at(1.0001)
      if(!initial.equals(stage.camera.projectionMatrix)||!camera.equals(stage.camera.matrixWorld))throw Error('view changed')
      result.push(sample)
    }
  }
  return result
}
export function manual(style){
  const checks=[]
  for(const [info,change] of [[{side:'w'},false],[{side:'b',manual:[1.14,1.27]},false],[{side:'b'},true],[{side:'b',zoomMoves:true},true]]){
    start({key:'knight',style,seed:47,...info})
    if(change){
      at(.22)
      game.main.manual()
      stage.orient(Math.PI+.13,1.24,.92)
    }
    const camera=stage.camera.projectionMatrix.clone(),view=stage.camera.matrixWorld.clone()
    at(.38)
    const fixed=camera.equals(stage.camera.projectionMatrix)&&view.equals(stage.camera.matrixWorld)
    at(1.0001)
    const restored=camera.equals(stage.camera.projectionMatrix)&&view.equals(stage.camera.matrixWorld)
    checks.push({style,info,change,fixed,restored})
  }
  return checks
}
