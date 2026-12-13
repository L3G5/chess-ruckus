import {Vector3,Raycaster,Box3} from 'three'
import {squareName} from '../chess/index.ts'
const ray=new Raycaster()
const v=(x,y,z,m)=>new Vector3(x,y,z).applyMatrix4(m.matrixWorld)
const point=a=>a.toArray().map(x=>+x.toFixed(3))
// A narrow physical check for the props at risk. Trace only solid axes and
// the broom block, leaving empty space between fine details alone.
export function clearance(){
  const clip=game.main.motion
  const {piece,captured}=clip.turn.result
  const prop=stage.props.live
  const pair=piece.role+captured.role
  const lines=[]
  function add(mesh,label,a,b){
    if(!mesh?.visible||!mesh.parent.visible)return
    lines.push({label,p:v(...a,mesh),q:v(...b,mesh)})
  }
  if(pair==='br'){
    const mop=prop.mover.cue.root.children[0]
    add(mop,'mop handle',[0,-.11,0],[0,.66,0])
    add(mop,'mop head',[-.124,-.113,0],[.124,-.113,0])
  }else if(pair==='pq'){
    add(prop.pair.children[0],'zucchini',[-.32,0,0],[.32,0,0])
    add(prop.mover.cue.root.children[0],'second',[-.32,0,0],[.32,0,0])
  }else if(pair==='bb'){
    for(const slot of ['mover','victim']){
      add(prop[slot].cue.root.children[0],slot,[0,0,-.062],[0,0,.062])
    }
  }else if(pair==='nn'){
    for(const slot of ['mover','victim']){
      add(prop[slot].cue.root.children[0],slot,[0,-.085,0],[0,.073,0])
    }
  }
  const hits=[]
  const box=new Box3()
  for(const {model,square}of stage.actors.values()){
    if([piece.id,captured.id].includes(model.piece.id))continue
    model.root.traverseVisible(mesh=>{
      if(!mesh.isMesh)return
      if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox()
      box.copy(mesh.geometry.boundingBox).applyMatrix4(mesh.matrixWorld)
      const got=new Set()
      for(const {p,q,label}of lines){
        for(const [a,b]of [[p,q],[q,p]]){
          if(got.has(label))continue
          ray.set(a,b.clone().sub(a).normalize())
          ray.far=a.distanceTo(b)
          if(!ray.ray.intersectsBox(box))continue
          const hit=ray.intersectObject(mesh,false)[0]
          if(hit){got.add(label);hits.push({name:label,who:squareName(square),role:model.piece.role,p:point(p),q:point(q),at:point(hit.point)})}
        }
      }
    })
  }
  return hits
}
