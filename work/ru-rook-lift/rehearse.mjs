import {Stage,center,playAngle} from '/src/art/stage.ts'
import {entrance,path} from '/src/art/show.ts'
import {createPosition} from '/work/chess/fen.ts'
import {sampleMove} from '/work/choreography/index.ts'
import {gestureCue} from '/work/choreography/motion.ts'
import {Vector3} from 'three'
const canvas=document.querySelector('canvas')
const stage=new Stage(canvas)
const from=16, to=40
const timesByVariant={
  0:[.135,.26,.40,.535,.642,.79],
  2:[.154,.34,.456,.57,.663,.791]
}
const photoURL='/art/rivals.webp'
export function finish(){stage.dispose()}
export async function run(options) {
  const {view,styles,seed,times,photo}=options
  const checks=await import('./check.mjs')
  if(view==='scan')return checks.scan(stage,options)
  if(view==='lane')return (await import('./lane.mjs')).lane(stage,options)
  if(['game','zoom','wide'].includes(view))return checks.gameViews(options)
  if(view==='playback')return checks.playback(options)
  if(['library','large','frame'].includes(view))return checks.library(stage,options)
  const phone=view.startsWith('phone')
  const board=phone||view.startsWith('board')
  const yaw=view.endsWith('b')?Math.PI:0
  const w=phone?390:board?720:320, h=phone?390:board?640:300
  canvas.style.width=w+'px'
  canvas.style.height=h+'px'
  stage.resize()
  const size=phone?85:board?121:221
  const out=document.createElement('canvas'), ctx=out.getContext('2d')
  out.width=(times?.length??6)*size
  out.height=styles.length*size*2
  ctx.fillStyle='#35251c'
  ctx.fillRect(0,0,out.width,out.height)
  for(const [row,style] of styles.entries()){
    stage.inLibrary=!board
    stage.setStyle(style)
    const pos=createPosition(), rook=pos.board[yaw?56:0]
    const lead=rook.id
    pos.board=pos.board.map((piece,i)=>i===from?rook:board&&piece!==rook?piece:null)
    stage.sync(pos,photo?new Map([[lead,photoURL]]):new Map())
    stage.orient(yaw,playAngle(style),1)
    if(photo)await new Promise(r=>setTimeout(r,80))
    for(const [i,variant] of [0,2].entries())for(const [col,mark] of (times||timesByVariant[variant]).entries()){
      const spec={role:'r',variant,seed,distance:3}, t=gestureCue(seed,mark)
      const pose=sampleMove(spec,t)
      const frame=path(pose,from,to,yaw,entrance(t))
      const spot=frame.at.clone().add(new Vector3(0,.68,0))
      if(!board)stage.closeup(spot,1.8,.32,yaw+(view==='profile'?1.21:0))
      stage.draw(0,m=>m.piece.id===lead?frame:undefined,{spec,t,lead},true)
      const {x,y}=stage.project(spot)
      const crop=board?size:h
      const l=col*size,b=(2*row+i)*size
      ctx.drawImage(canvas,x-crop/2,y-crop/2,crop,crop,l,b,size,size)
      ctx.fillStyle='#281a21'
      ctx.fillRect(l,b,size,1);ctx.fillRect(l,b,1,size)
      if(!board){
        ctx.fillRect(l,b+size-15,110,15)
        ctx.fillStyle='#fff'
        ctx.fillText(style+' '+mark,l+4,b+size-5)
      }
    }
  }
  return out.toDataURL('image/jpeg',.965)
}
