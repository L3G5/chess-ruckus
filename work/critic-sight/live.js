import {view} from './trials.js'
import {fixtures} from './fixtures.js'
import {Match} from '../../src/game/match.ts'
import {defaults} from '../../src/game/options.ts'
import {actionTime,clockTime,captureWeight} from '../choreography/timing.ts'
import {shortest} from '../../src/art/stage.ts'

const items=fixtures()
const main=game.main
const render=stage.renderArranged
const quiet=()=>{}
// A review can also supply complete games replayed through the chess rules.
export const register=batch=>items.push(...batch)
export const describe=()=>items.map(({positions,...rest})=>rest)
export const item=key=>items.find(i=>i.key===key)
const deg=r=>+(r*180/Math.PI).toFixed(2)
let previous=''
export function start({key,style='court',seat='w',take='story',seed,autoZoom=true,slowCaptures=true,frequency='normal',draw=false,trial='baseline',manual,lang='en',row=0}){
  const rec=item(key)
  if(!rec)throw Error(key)
  const {positions,side,m,index}=rec
  const options={...defaults(),index,style,variant:positions[side].variant,side:seat,seatBoard:side,players:'local',lineup:'four',sound:false,
    turnBoard:false,autoZoom,slowCaptures,frequency,speed:'normal'}
  stage.renderArranged=draw?render:quiet
  const cast=style+options.variant
  if(previous!==cast){
    game.begin(options)
    previous=cast
  }
  if(document.documentElement.lang!==lang)game.language()
  game.match=new Match(options,positions)
  game.time=8000
  game.voice.spoken.length=0
  game.apply(options,new Map(),true)
  if(game.partner&&!draw)game.partner.stage.renderArranged=quiet
  game.jobs=[];game.bots.forEach(b=>b.cancel());game.openingAt=0
  if(manual)stage.orient(...manual)
  if(seed===undefined){
    if(m.capture!==m.to||m.promotion)seed=42
    else for(seed=42;seed<240;seed++){
      const t=new Match(options,positions).push(side,m,seed)
      if(take==='story'?t.interlude:take==='encore'?t.encore:!t.interlude&&!t.encore)break
    }
  }
  const draws=[0,(row+.05)/3]
  game.director.random=()=>draws.shift()??0
  game.perform(side,m,seed)
  const clip=main.motion
  if(!clip)throw Error('no move for '+key)
  if(trial&&trial!=='current'&&clip.zoom)clip.angle=view(trial)
  const {angle,duration,dialogue,spec,turn}=clip
  return {key,style,seat,take:spec.interlude?'story':spec.encore?'encore':spec.special??'first',seed,autoZoom,slowCaptures,frequency,
    pair:rec.pair,san:rec.san,actors:rec.actors,color:rec.color,group:rec.group,move:rec.move,
    yaw:angle?deg(shortest(angle.yaw-stage.yaw)):0,elev:deg(angle?.elevation??stage.view.elevation),
    base:deg(stage.view.elevation),duration,dialogue,lead:turn.result.piece.id,victim:turn.result.captured.id,
    canvas:[stage.width,stage.height],caption:main.captionBand}
}
export function at(q){
  const m=main.motion
  const now=m.start+q*m.duration
  game.time=now
  main.tick(now)
  game.voice.tick(now)
  for(const a of document.getElementById('bubble').getAnimations())a.finish()
  stage.scene.updateMatrixWorld(true)
  if(game.partner&&game.partner.stage.renderArranged!==quiet)game.partner.tick(now)
}
export function lens(){
  const {start,duration,spec}=main.motion
  const q=(game.time-start)/duration
  return {q,t:actionTime(q,spec.slow),weight:captureWeight(q,spec.interlude&&spec.slow),
    yaw:deg(shortest(stage.heading-stage.yaw)),elev:deg(stage.shotAngle),band:main.captionBand}
}
export function visual(){
  let pieces=[]
  for(const {square,model} of stage.actors.values()){
    const p=stage.project(model.head.getWorldPosition(model.head.position.clone()))
    const role=model.piece.role,id=model.piece.id
    let tris=0
    model.root.traverseVisible(m=>{if(m.isMesh)tris+=m.geometry.index?.count/3||m.geometry.attributes.position.count/3})
    pieces.push({role,id,square,x:Math.round(p.x),y:Math.round(p.y),tris})
  }
  return {lens:lens(),buffer:[stage.canvas.width,stage.canvas.height],pieces,caption:document.getElementById('bubble').innerText}
}
export function beat(q){return clockTime(q,main.motion.spec.slow)}
