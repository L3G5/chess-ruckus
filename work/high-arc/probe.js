import {Box3,Matrix4,Vector3,DynamicDrawUsage} from 'three'
import {Match} from '../../src/game/match'
import {parseSquare,legalMoves} from '../chess'
import {posterPose} from '../../src/library/pace'

let library,theatre,stage
export function open(){
  const g=window.game
  g.begin({...g.options,players:'local',style:'medieval',sound:false,frequency:'off',speed:'reduced'},new Map())
  g.menu.rehearse()
  library=g.menu.library
  theatre=library.theatre
  stage=theatre.stage
}

function boxOf(root,matrix,box=new Box3()){
  const local=new Matrix4(),point=new Vector3()
  root.updateMatrixWorld(true)
  root.traverseVisible(m=>{
    if(!m.isMesh)return
    const g=m.geometry
    const {min,max}=g.attributes.position.usage===DynamicDrawUsage||!g.boundingBox?
      new Box3().setFromBufferAttribute(g.attributes.position):g.boundingBox
    local.multiplyMatrices(matrix,m.matrixWorld)
    for(let k=0;k<8;k++){
      point.set(k&1?max.x:min.x,k&2?max.y:min.y,k&4?max.z:min.z)
      box.expandByPoint(point.applyMatrix4(local))
    }
  })
  return box
}
const proj=()=>new Matrix4().multiplyMatrices(stage.camera.projectionMatrix,stage.camera.matrixWorldInverse)
const height=b=>(b.max.y-b.min.y)*stage.height/2
const round=n=>Math.round(n*100)/100
const aperture=()=>2*7.8*Math.tan(stage.camera.fov*Math.PI/360)
const noRender=fn=>{
  const original=stage.renderArranged
  try{stage.renderArranged=()=>{};return fn()}finally{stage.renderArranged=original}
}
export function scan(){
  return noRender(()=>library.clips.filter(c=>c.group==='moves'||c.group==='specials').map(clip=>{
    theatre.load(clip,'medieval',111)
    const view=stage.camera.matrixWorldInverse.clone()
    const ys=[],boxes=[]
    for(let i=0;i<=30;i++){
      theatre.draw(i/30)
      const box=boxOf(stage.props.root,view,boxOf(performer().root,view))
      const {min,max}=box
      ys.push(round(.5*(max.y+min.y)))
      boxes.push([min.x,min.y,max.x,max.y,max.z].map(round))
    }
    theatre.draw(posterPose(clip))
    return {id:clip.id,height:round(aperture()),frame:round(height(boxOf(performer().root,proj()))),ys,boxes}
  }))
}

// Required poses include an opening knight from each side and the receipt
// and legal drop of a transferred pawn on board B.
function replay(score){
  const boards=score.includes(':')
  const game=new Match({...window.game.options,variant:boards?'bughouse':'standard',lineup:'four'})
  for(const token of score.split(' ')){
    const board=token.startsWith('B:')?1:0
    const text=token.slice(boards?2:0)
    const drop=text[1]==='@'?text[0].toLowerCase():undefined
    const from=drop?null:parseSquare(text.slice(0,2)),to=parseSquare(text.slice(2))
    const move=legalMoves(game.positions[board]).find(m=>m.from===from&&m.to===to&&m.drop===drop)
    if(!move)throw Error(token)
    game.push(board,move,111+game.turns.length)
  }
  return game.turns.at(-1)
}

function take(c,seed){
  if(c.special==='drop')return c.role==='p'?replay('A:e2e4 B:e2e4 A:d7d5 A:e4d5 B:P@e5'):undefined
  if(c.group!=='moves'||c.role!=='n')return
  switch(seed){
    case 111:return replay('g1f3')
    case 43:return replay('b1c3 g8h6')
    case 322:return replay('g1h3 a7a6 h3g1')
    case 7:return replay('b1a3 b8a6')
  }
}

// A local two-tone marker through the production photo loader.
function marker(){
  const tile=document.createElement('canvas')
  tile.width=tile.height=96
  const p=tile.getContext('2d')
  p.fillStyle='#2cd2da'
  p.fillRect(0,0,96,96)
  p.fillStyle='#ffe7a1'
  p.beginPath();p.arc(48,47,33,0,Math.PI*2);p.fill()
  p.fillStyle=p.strokeStyle='#173851'
  p.lineWidth=5
  for(const x of [36,60]){p.beginPath();p.arc(x,39,4,0,Math.PI*2);p.fill()}
  p.beginPath();p.arc(48,46,16,.28,2.86);p.stroke()
  return tile.toDataURL()
}
function photos(show){
  theatre.photos.clear()
  if(!show)return
  const url=marker()
  for(const p of theatre.initial[0].board)if(p)theatre.photos.set(p.id,url)
}
const find=id=>library.clips.find(c=>c.id===id)
const performer=()=>stage.actors.get(theatre.cast.lead.id).model
const cast=()=>library.clips.filter(c=>c.group==='moves'&&c.role==='n'||c.special==='drop')
const views=[[0,.348],[.65,.48],[-.65,.22],[1.57,.44],[Math.PI,.35],[0,1.38]]
const aspects=[340/203,360/644]
const empty=()=>({max:0,clock:0,axis:'x'})
const bounds=(box,scale,aspect)=>{
  const x=Math.max(-box.min.x,box.max.x)*scale*stage.width/stage.height/aspect
  const y=Math.max(-box.min.y,box.max.y)*scale
  return {x,y}
}
function audit(clip,style,seed,photo,steps){
  const turn=take(clip,seed)
  theatre.load(clip,style,seed,turn)
  const model=performer()
  if(!!model.photo!==photo)throw Error('Unexpected photo '+theatre.cast.lead.id)
  const {id}=clip
  const peaks=views.map(()=>aspects.map(empty))
  const frames=[]
  let largest=0,smallest=10
  for(let i=0;i<=steps;i++){
    const clock=i/steps
    theatre.draw(clock)
    const h=aperture()
    largest=Math.max(largest,h)
    smallest=Math.min(smallest,h)
    const {focus}=theatre.lens?.(clock,stage.width/stage.height)??{focus:theatre.pivot}
    const actor=model.root
    const pose=boxOf(actor,proj())
    frames.push({clock,y:focus.y,h,actor:actor.position.y,frame:pose.isEmpty()?0:height(pose)})
    if(pose.isEmpty())continue
    for(const [v,[yaw,elevation]] of views.entries()){
      const shots=aspects.map(a=>theatre.lens?.(clock,a,theatre.facing+yaw,elevation)?.height??h)
      stage.closeup(focus,h,elevation,theatre.facing+yaw)
      const view=proj()
      const b=boxOf(stage.props.root,view,boxOf(actor,view))
      for(const [a,aspect] of aspects.entries()){
        const peak=peaks[v][a]
        if(peak.h!==undefined&&peak.h!==shots[a])throw Error('Changing aperture on '+id)
        peak.h=shots[a]
        const {x,y}=bounds(b,h/shots[a],aspect)
        if(Math.max(x,y)>peak.max){
          peak.max=Math.max(x,y)
          peak.clock=clock
          peak.axis=x>=y?'x':'y'
        }
      }
    }
  }
  theatre.draw(posterPose(clip))
  const b=boxOf(model.root,proj())
  const photoHeight=photo?height(boxOf(model.photo.picture,proj())):undefined
  const mark=stage.camera.matrixWorld.toArray().concat(stage.camera.projectionMatrix.toArray())
  for(const clock of [.87,.04,1,.71,posterPose(clip)])theatre.draw(clock)
  const repeated=JSON.stringify(mark)===JSON.stringify(stage.camera.matrixWorld.toArray().concat(stage.camera.projectionMatrix.toArray()))
  const path=frames.map(f=>f.y)
  let distance=0,accel=0,velocity=0
  for(let i=1;i<=steps;i++){
    distance+=Math.abs(path[i]-path[i-1])
    velocity=Math.max(velocity,Math.abs(path[i]-path[i-1])*steps)
    if(i>1)accel=Math.max(accel,Math.abs(path[i]+path[i-2]-2*path[i-1])*steps*steps)
  }
  const direct=2*Math.max(...path)-path[0]-path[steps]
  return {id,style,seed,photo,turn:turn?.result.san,repeated,steps,peaks,
    poster:height(b),photoHeight,drift:largest-smallest,overshoot:distance-direct,aperture:smallest,
    travel:direct,velocity,accel,frames:style==='medieval'&&seed===111?frames:undefined}
}

export function measure(style,seed,photo,steps){
  return noRender(()=>{
    photos(photo)
    return cast().map(c=>audit(c,style,seed,photo,steps))
  })
}

export function preview({id,style='medieval',photo=false,seed=111,yaw=0,pitch=0,large=false}){
  const c=find(id)
  const turn=id==='n6'||id==='drop-p'?take(c,seed):undefined
  photos(photo)
  if(library.expanded!==large)library.enlarge(large)
  library.style=document.querySelector('#try-style').value=style
  library.load(c,turn,turn?.seed??seed)
  if(library.playing||library.position!==posterPose(c))throw Error('Reduced motion did not hold the poster')
  theatre.resize()
  if(yaw||pitch)theatre.orbit(yaw,pitch)
  const pose=performer()
  const {top}=stage.canvas.getBoundingClientRect()
  const bottom=Math.max(...Array.from(document.querySelectorAll('.film-actions button'),b=>b.getBoundingClientRect().bottom))
  return {id,style,photo,large,width:stage.width,height:stage.height,clock:library.position,
    clear:top-bottom,actorHeight:height(boxOf(pose.root,proj())),
    marker:photo?height(boxOf(pose.photo.picture,proj())):undefined}
}


export function state(){
  const {camera}=stage,root=performer().root
  const matrix=proj()
  const b=boxOf(stage.props.root,matrix,boxOf(root,matrix))
  return {at:library.position,playing:library.playing,framing:theatre.framing,
    frame:camera.matrixWorld.toArray().concat(camera.projectionMatrix.toArray()),
    max:Math.max(-b.min.x,-b.min.y,b.max.x,b.max.y),model:root.matrixWorld.toArray(),
    error:stage.renderer.getContext().getError()}
}
