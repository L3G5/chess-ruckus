import {defaults} from '../../src/game/options.ts'
import {Match} from '../../src/game/match.ts'
import {parseSquare,play,legalMoves,createPosition} from '../chess/index.ts'
import {mirror} from '../choreography/motion.ts'
import {clipFromTurn,availableClips} from '../../src/library/catalogue.ts'
const cast=availableClips(defaults())
const render=stage.renderArranged
const suppress=()=>{}
export const round=(a,d=4)=>+a.toFixed(d)
export const setups={
  scandi:'e2e4 d7d5 e4d5',gambit:'d2d4 d7d5 c2c4 d5c4',
  dutch:'d2d4 f7f5 e2e4 f5e4',french:'e2e4 e7e6 d2d4 d7d5 e4d5 e6d5',
  pawn:'e2e3',central:'e2e4',forward:'d2d4 d7d5',knight:'g1f3',bishop:'e2e4 e7e5 f1b5',
  queen:'e2e4 e7e5 d1h5',rook:'h2h4 e7e5 h1h3',king:'e2e4 e7e5 e1e2',
  scandi2:'e2e4 d7d5 e4d5 d8d5',pass:'e2e4 a7a5 e4e5 d7d5 e5d6'
}
export function lookup(p,text){
  const m=legalMoves(p).find(m=>m.from===parseSquare(text.slice(0,2))&&m.to===parseSquare(text.slice(2,4))&&m.promotion===text[4])
  if(!m)throw Error(text+' invalid')
  return m
}
export function pos(key){
  const line=(setups[key]??key).split(' ')
  let p=createPosition()
  for(const text of line.slice(0,-1))p=play(p,lookup(p,text)).position
  return [p,lookup(p,line.at(-1))]
}
export function start({key='scandi',style='modern',side='w',seed=43,draw=false,zoomMoves=false,full=false,frequency='normal',delta=0,manual}){
  const o={...defaults(),players:'local',index:518,side,sound:false,style,zoomMoves,frequency}
  stage.renderArranged=suppress
  if(full){
    game.begin(o)
    game.time=2200
    game.director.random=()=>.271
    for(const [i,text] of (setups[key]??key).split(' ').slice(0,-1).entries()){
      game.perform(0,lookup(game.match.home,text),44+i)
      game.time=game.main.finalTime+.01
      game.main.tick(game.time)
      game.voice.tick(game.time)
      game.time+=4300
      game.main.tick(game.time)
      game.voice.tick(game.time)
    }
  }else{
    const [position]=pos(key)
    game.match=new Match(o,[position])
    game.time=10000
    game.voice.spoken.length=0
    game.apply(o,new Map(),true)
    game.director.random=()=>.271
  }
  if(draw){stage.renderArranged=render;stage.paint.reset()}
  if(delta)stage.orient(stage.yaw+delta*Math.PI/180)
  if(manual)stage.orient(stage.yaw,...manual)
  game.perform(0,lookup(game.match.home,(setups[key]??key).split(' ').at(-1)),seed)
  const m=game.main.motion,turn=m.turn,clip=clipFromTurn(turn,game.options,cast)
  if(!delta&&stage.yaw!==(side==='b'?Math.PI:0))throw Error('seat mismatch')
  return {key,style,side,seed,id:clip.id,name:clip.name,ms:m.duration,angle:m.angle,zoom:m.zoom,dialogue:m.dialogue,hand:mirror(seed),san:turn.result.san}
}
export function at(q){
  const m=game.main.motion
  game.time=m.start+q*m.duration
  game.main.tick(game.time)
  game.voice.tick(game.time)
  for(const a of document.getElementById('bubble').getAnimations())a.finish()
  stage.scene.updateMatrixWorld(true)
  return {q,canvas:[stage.width,stage.height]}
}
