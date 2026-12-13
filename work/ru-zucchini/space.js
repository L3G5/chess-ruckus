import {Raycaster,Vector3} from 'three'
import {squareName} from '../chess/index.ts'
const ray=new Raycaster()
const v=()=>new Vector3()
function meshes(root){
  const a=[]
  root.traverseVisible(m=>{if(m.isMesh)a.push(m)})
  return a
}
function probe(first,other){
  const head=first.model.head.getWorldPosition(v())
  const c=other.model.head.getWorldPosition(v())
  const dir=c.clone().sub(head)
  dir.y=0
  const dist=dir.length()
  if(dist>.91)return {gap:1}
  dir.normalize()
  const objects=meshes(first.model.head),rest=meshes(other.model.root)
  const look=v().set(-dir.z,0,dir.x)
  let gap=.9
  for(const up of [-.12,0,.12])for(const across of [-.08,0,.08]){
    const start=head.clone().addScaledVector(look,across)
    start.y+=up
    const edge=start.clone().addScaledVector(dir,-.8)
    const end=start.clone().addScaledVector(dir,1.7)
    ray.set(edge,dir)
    const hit=ray.intersectObjects(rest,false)[0]
    if(!hit)continue
    ray.set(end,dir.clone().negate())
    const surface=ray.intersectObjects(objects,false)[0]
    if(surface)gap=Math.min(gap,hit.distance+surface.distance-2.5)
  }
  return {gap:+gap.toFixed(4),dist:+dist.toFixed(4)}
}
export function clearance(){
  const {piece,captured}=game.main.motion.turn.result
  const results=[]
  for(const {id} of [piece,captured]){
    const performer=stage.actors.get(id)
    if(!performer.model.root.visible)continue
    for(const actor of stage.actors.values()){
      if(actor.model.piece.id===id||!actor.model.root.visible)continue
      const other=squareName(actor.square)
      if(!['e3','c3','d3','e2'].includes(other))continue
      const r=probe(performer,actor)
      if(r.gap<.5)results.push({key:(id===piece.id?'p':'q')+'-'+other,...r})
    }
  }
  return results
}
