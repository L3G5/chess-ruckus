// Local alternatives. Only the harness changes its own in-memory camera.
import {center,shortest} from '../../src/art/stage.ts'
import {sightline,sideView} from './baseline.ts'
import {path} from '../../src/art/show.ts'
import {sampleMove} from '../choreography/index.ts'
const degree=Math.PI/180

export function view(trial){
  const clip=game.main.motion
  if(!trial||!clip.zoom)return
  if(Array.isArray(trial))return {yaw:stage.yaw+trial[0]*degree,elevation:trial[1]*degree}
  const {spec,turn:{result:{move}}}=clip
  const a=center(move.from),b=center(move.to),c=center(move.capture)
  const line=b.clone()
  if(spec.special==='enPassant')line.z=a.z-(b.z-a.z)
  const yaw=sideView(stage,a,line,.96)
  const mark=a.clone().lerp(b,sampleMove(spec,.5).advance)
  const orig=a.clone().lerp(b,.67)
  const ignore=[move.from,move.capture]
  if(trial==='baseline')return sightline(stage,[c,orig],ignore,yaw)
  const points=trial==='preserve'?[c,mark,orig]:[c,mark]
  if(['mark','preserve'].includes(trial))return sightline(stage,points,ignore,yaw)
  if(trial==='anchor'){
    const m=path(sampleMove(spec,.4),move.from,move.to,yaw,1).at
    return sightline(stage,[c,m,mark],ignore,yaw)
  }
  return evaluate(clip,trial,{a,b,c,mark,orig,ignore,yaw})
}

const heights={p:.91,n:1.17,b:1.19,r:1.05,q:1.36,k:1.47}
function evaluate(clip,trial,{a,b,c,mark,orig,ignore,yaw}){
  const move=clip.turn.result.move,spec=clip.spec
  const onset=path(sampleMove(spec,.4),move.from,move.to,yaw,1).at
  const mid=mark.clone().lerp(c,.5)
  const points=trial==='center'?[c,mark,mid]:trial==='cover'?[c,mark,orig,onset]:[c,mark,mid,onset]
  if(['center','cover','meet'].includes(trial))return sightline(stage,points,ignore,yaw)
  if(trial==='high')return sightline(stage,points,ignore,yaw,.68)

  // Same type of near-side test as the existing camera. Test a few shifts in
  // the estimated height of the gesture, the lateral size and available rises.
  const preset={
    raised:[.66,.28,.08, .36,.32,.25],
    protect:[.66,.18,.08,.36,.32,.25],
    near:[.66,.28,.08,.36,.32,.25],
    seat:[.66,.18,.08,.36,.32,.25],
    steady:[.66,.18,.08,.36,.32,.22],
    safer:[.66,.18,.08,.36,.32,.25],
    choice:[.66,.18,.08,.42,.32,.25],
    middle:[.66,.22,.08,.36,.32,.25],
    reach:[.66,.22,.10,.36,.32,.25],
    front:[.66,.22,.10,.36,.32,.25],
    strong:[.66,.22,.10,.42,.32,.25],
    crisis:[.66,.22,.10,.48,.32,.25],
    lower:[.66,.18,.08,.36,.32,.25],
    wider:[.71,.18,.12,.36,.28,.25],
    steep:[.66,.18,.12,.48,.28,.25],
    tight:[.61,.16,.13,.42,.26,.38],
    full:[.65,.14,.12,.42,.26,.38],
  }[trial]
  if(!preset)throw Error(trial)
  const [cross,hand,near,maxRise,risePenalty,turnPenalty]=preset
  const people=[...stage.actors.values()].filter(a=>!ignore.includes(a.square)).map(a=>({
    at:center(a.square),height:heights[a.model.piece.role]}))
  const marks=points.flatMap(p=>people.map(o=>({x:o.at.x-p.x,z:o.at.z-p.z,h:o.height})).filter(o=>o.x*o.x+o.z*o.z<=6))
  const initial=shortest(yaw-stage.yaw)
  let best=Infinity
  let angle=clip.angle
  const turns=[0,.21,-.21,.39,-.39,.55,-.55]
  if(['near','seat','steady','safer','choice','middle','reach','front','strong','crisis'].includes(trial))turns.push(-initial)
  if(['steady','safer','choice','reach','front','strong','crisis'].includes(trial))turns.push(-Math.sign(initial)*.96)
  const rises=[0,.12,.24,.36,...(maxRise>.36?[maxRise]:[])]
  for(const turn of turns){
    if(Math.abs(initial+turn)>1.15)continue
    const y=stage.yaw+initial+turn,x=Math.sin(y),z=Math.cos(y)
    for(const rise of rises){
      const elevation=.6+rise,slope=Math.tan(elevation)
      let score=turn*turn*turnPenalty+rise*risePenalty
      if(['steady','front','strong','crisis'].includes(trial))score+=.075*Math.abs(initial+turn)
      if(score>=best)continue
      for(const p of marks){
        const ahead=p.x*x+p.z*z
        if(ahead<=(['protect','middle','reach','front','strong','crisis'].includes(trial)?.09:.28))continue
        const crossing=Math.max(0,cross-Math.abs(p.x*z-p.z*x))
        const hiding=Math.max(0,p.h-(ahead-near)*slope-hand)
        score+=crossing*hiding
      }
      if(score<best){best=score;angle={yaw:y,elevation}}
    }
  }
  return angle
}
