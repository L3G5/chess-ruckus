import {Vector3} from 'three'
import {Match} from '../../src/game/match.ts'
import {defaults} from '../../src/game/options.ts'
import {mirror} from '../choreography/motion.ts'
import {center} from '../../src/art/stage.ts'
import {squareName} from '../chess/index.ts'
import {measure} from '../critic-sight/masks.js'
const v=(x=0,y=0,z=0)=>new Vector3(x,y,z)
export const round=(r,d=3)=>+r.toFixed(d)
export function seeds(key='dense-pq'){
  const {positions,side,m}=study.item(key)
  const list=[]
  for(let seed=42;seed<=179;seed++){
    const turn=new Match(defaults(),positions).push(side,m,seed)
    if(turn.interlude)list.push({seed,s:mirror(seed)})
  }
  return list
}
export function start(options={}){
  const meta=study.start({key:'dense-pq',trial:'near',...options})
  const m=game.main.motion
  delete m.audience
  if(!m.spec.interlude)throw Error('Not a zucchini take '+JSON.stringify(meta))
  return {...meta,s:mirror(m.spec.seed)}
}
function view(){
  const move=game.main.motion.turn.result.move
  const target=center(move.to)
  const f=target.clone().sub(center(move.from)).normalize()
  const x=v(f.z,0,-f.x)
  return point=>{
    const q=point.clone().sub(target)
    return [round(x.dot(q)),round(q.y),round(f.dot(q))]
  }
}
export function poses(){
  const local=view(),live=stage.props.live
  const describe=m=>{
    if(!m?.visible||!m.parent.visible)return
    const dot=(x,y=0,z=0)=>local(v(x,y,z).applyMatrix4(m.matrixWorld))
    return {body:dot(0),base:dot(-.3),stem:dot(.36,.05),size:round(m.scale.x)}
  }
  const actor=c=>{
    const palm=s=>local(c.palm(s).applyMatrix4(c.root.matrix))
    return c.root.visible?{left:palm(-1),right:palm(1),foot:local(c.foot),head:local(c.head)}:null
  }
  return {pawn:actor(live.mover.cue),queen:actor(live.victim.cue),
    first:describe(live.pair.children[0]),second:describe(live.mover.cue.root.children[0])}
}
export function at(t){
  const q=study.beat(t)
  study.at(q)
  if(game.main.motion.audience)throw Error('Spectator enabled')
  return {q:round(q,5),t,...poses()}
}
export function mask(ppu=140){return measure(ppu)}

import {clearance,shell,grip} from './envelope.js'
export function details(what={},theatre){
  const stage=theatre?.stage??window.stage
  const live=stage.props.live
  const {piece,captured}=theatre?{piece:theatre.actors.lead,captured:theatre.actors.partner}:game.main.motion.turn.result
  const actors=[...stage.actors.values()]
  const others=actors.filter(a=>![piece.id,captured.id].includes(a.model.piece.id)).map(a=>[squareName(a.square),a.model.root])
  const getHands=id=>[-1,1].map(s=>[id+s,stage.actors.get(id).model.handAnchor(s)])
  const parts={}
  for(const [label,fruit] of [['first',live.pair.children[0]],['second',live.mover.cue.root.children[0]]]){
    if(!fruit?.parent.visible||!fruit.visible)continue
    const row=parts[label]={size:round(fruit.scale.x)}
    if(what.full){
      const peer=live.pair.children[0]
      if(label==='second'&&peer.visible&&peer.parent.visible)row.peer=clearance(fruit,[['first',peer]]).gap
      const pos=fruit.geometry.attributes.position
      let y=Infinity
      const p=v()
      for(let i=0;i<pos.count;i++)y=Math.min(y,p.fromBufferAttribute(pos,i).applyMatrix4(fruit.matrixWorld).y)
      row.low=round(y,4)
      row.tip=v(.376,.07,0).applyMatrix4(fruit.matrixWorld).toArray().map(x=>round(x,5))
      row.base=v(-.320,0,0).applyMatrix4(fruit.matrixWorld).toArray().map(x=>round(x,5))
    }
    if(what.shell)row.shell=shell(fruit.geometry).map(({p,r})=>[p.x,p.y,r].map(n=>round(n)))
    row.others=clearance(fruit,others)
    if(what.full){
      const model=stage.actors.get(label==='first'&&live.mover.cue.t>.49?captured.id:piece.id).model
      const shell=model.head.parent.children
      const main=model.dress?[...shell.slice(0,3),model.dress.body.children[0]]:shell.slice(0,1)
      row.torso=clearance(fruit,main.map((m,i)=>[i,m]))
    }
    if(what.grip){
      const pawn=getHands(piece.id),queen=getHands(captured.id)
      row.hands=[...pawn,...queen].map(a=>clearance(fruit,[a],.2).gap)
      if(what.full)row.grip=[...pawn,...queen].map(([,mesh])=>grip(fruit,mesh))
    }
    if(what.head){
      row.faces=[piece.id,captured.id].map(id=>clearance(fruit,[[id,stage.actors.get(id).model.head]]).gap)
    }
  }
  return parts
}
