import type {Pose} from '../choreography/model'

// Look over the brim on the crowded board. The player has its own lower,
// carefully framed viewing angle. A flat portrait gets its own limit too.
export function tilt(lookUp:number,pawn:boolean,photo:boolean,close:boolean){
  if(photo)return Math.min(.71,lookUp*1.19)
  if(close||!pawn)return Math.min(.566,lookUp*.95)
  const steep=Math.min(1,Math.max(0,(lookUp-.46)/.17))
  return Math.min(.819,lookUp*.95+.08*steep)
}

const clamp=(v:number)=>Math.max(-1,Math.min(1,v))
const away=(v:number,zone:number)=>Math.sign(v)*Math.max(0,Math.abs(v)-zone)

// Millimetres in the portrait modeller, quantized to half a millimetre.
// A breath doesn't rebuild the features. Moving both pupils a fraction
// of an iris diameter is enough to change who an actor is listening to.
export function lookAcross(p:Pose,bearing:number){
  const turn=clamp(away(p.headYaw,.045)*3.4)
  const lock=Math.max(0,(p.aim-.57)/.43)
  const side=Math.sin(p.yaw+p.headYaw+p.aim*bearing)
  const gesture=turn+(clamp(side*1.62)-turn)*lock
  return Math.round(14*clamp(p.lookX??gesture))*.5
}

export function lookUpOrDown(p:Pose){
  const dy=p.lookY??-away(p.headPitch,.046)*3
  return Math.round((dy>0?5:8)*clamp(dy))*.5
}
