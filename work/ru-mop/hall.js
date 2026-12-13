import { Vector3,Box3,Raycaster } from 'three'
import { mirror, random } from '../choreography/motion.ts'
import { arrival } from './trial.ts'
import { measure } from '../critic-sight/masks.js'
import { actionTime } from '../choreography/timing.ts'
import { squareName } from '../chess/index.ts'
import { Match } from '../../src/game/match.ts'
import {defaults} from '../../src/game/options.ts'
const play=game.main.moving
const requested=new Map()
const ray=new Raycaster()
const v=(mesh,x,y,z)=>new Vector3(x,y,z).applyMatrix4(mesh.matrixWorld)
const box=new Box3(), probe=new Box3()
let controls
// Find one authentic seeded take for each hand for a specific legal move.
function take(key,sign,range){
  const tag=key+sign+range
  if(requested.has(tag))return requested.get(tag)
  const {side,m,index,positions}=study.item(key)
  const opts={...defaults(),variant:positions[side].variant,index}
  let best,score=Infinity
  for(let seed=42;seed<512;seed++){
    if(mirror(seed)!==sign)continue
    const record=new Match(opts,positions).push(side,m,seed)
    if(!record.interlude)continue
    if(range==='normal'){best=seed;break}
    // The randomized lateral approach is the main source of variation
    // near the knight. Probe both ends, with real third-take seeds only.
    const n=range==='min'?random(seed,3):1-random(seed,3)
    if(n<score){score=n;best=seed}
  }
  if(best===undefined)throw Error('No take '+tag)
  requested.set(tag,best)
  return best
}
export function setup({style,key,seat,sign,range='normal',draw,trial,keep=false,zoom=true,slow=true}){
  const seed=take(key,sign,range)
  const info=study.start({key,style,seat,seed,draw,lang:'ru',trial:'current',autoZoom:zoom,slowCaptures:slow})
  if(info.take!=='story'||info.pair!=='br')throw Error('Unexpected capture')
  if(!keep)delete game.main.motion.audience
  controls=trial
  game.main.moving=function(model,now,clip){
    const sample=play.call(this,model,now,clip)
    if(controls&&sample&&model.piece.id===info.lead){
      const t=actionTime((now-clip.start)/clip.duration,clip.spec.slow)
      arrival(sample,clip.spec,t,controls)
    }
    return sample
  }
  return info
}

function intersections(handle,clip,full){
  const hits=[]
  const r=new Set()
  const paths=[
    [v(handle,0,-.11,0),v(handle,0,.656,0),'pole'],
    [v(handle,-.129,-.113,0),v(handle,.129,-.113,0),'block'],
  ]
  if(full){
    for(const s of [-1,1]){
      paths.push([v(handle,.02*s,-.11,0),v(handle,.02*s,.656,0),'tip'])
      paths.push([v(handle,0,-.11,.02*s),v(handle,0,.656,.02*s),'tip'])
      paths.push([v(handle,-.14,-.207,.085*s),v(handle,.14,-.207,.085*s),'hem'])
      paths.push([v(handle,-.129,-.113,.059*s),v(handle,.129,-.113,.059*s),'edge'])
    }
  }
  probe.makeEmpty()
  for(const [a,b] of paths)probe.expandByPoint(a).expandByPoint(b)
  const {piece,captured}=clip.turn.result
  const dir=new Vector3(),centre=probe.getCenter(new Vector3())
  for(const {model,square} of stage.actors.values()){
    const other=model.piece
    if(other.id===piece.id&&!full)continue
    const main=other.id===piece.id,victim=other.id===captured.id
    if(Math.hypot(model.root.position.x-centre.x,model.root.position.z-centre.z)>1.9)continue
    const start=main?model.head:model.root
    start.traverseVisible(mesh=>{
      if(!mesh.isMesh)return
      if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox()
      box.copy(mesh.geometry.boundingBox).applyMatrix4(mesh.matrixWorld)
      if(!box.intersectsBox(probe))return
      for(const [p,q,key] of paths){
        const name=(main?'self':victim?'victim':squareName(square))+'-'+key
        if(r.has(name))continue
        for(const [a,b] of [[p,q],[q,p]]){
          ray.set(a,dir.copy(b).sub(a).normalize())
          ray.far=a.distanceTo(b)
          if(!ray.ray.intersectsBox(box))continue
          const hit=ray.intersectObject(mesh,false)[0]
          if(hit){hits.push(name);r.add(name);break}
        }
      }
    })
  }
  return hits
}

export function observe(q,{full=false,masks=false,debug=false}={}){
  study.at(q)
  const clip=game.main.motion
  const live=stage.props.live
  const mop=live.mover.cue.root.children[0]
  const m=stage.actors.get(clip.turn.result.piece.id).model
  const cue=live.mover.cue
  const t=actionTime(q,clip.spec.slow)
  const pole=v(mop,0,0,0),grip=cue.palm(cue.s,cue.human?.042:.046,.019).clone().applyMatrix4(cue.root.matrixWorld)
  const visible=mop.visible&&mop.parent.visible&&mop.scale.x>.01
  const out={q,t,visible,hits:visible?intersections(mop,clip,full):[],drift:visible?pole.distanceTo(grip):0}
  if(debug){
    const yaw=stage.heading
    const dist=at=>at.sub(m.root.position).applyAxisAngle(new Vector3(0,1,0),-yaw).toArray().map(n=>+n.toFixed(3))
    out.grip=dist(pole)
    out.top=dist(v(mop,0,.65,0))
    out.head=dist(v(mop,0,-.12,0))
    out.at=m.root.position.toArray().map(n=>+n.toFixed(2))
    out.bearing=+(m.root.rotation.y-yaw).toFixed(3)
  }
  if(masks){
    const f=measure(100)
    out.prop=[f.own[8],f.alone[8],f.all[8]]
    out.eyes=[f.all[2],f.all[6]]
    out.total=f.all[0]+f.all[4]
    out.lost=f.lost[0]+f.lost[4]
    out.aim=f.marks.map(a=>a.aim)
    out.block=f.block
    out.outside=f.crop[8]+f.caption[8]
  }
  return out
}
