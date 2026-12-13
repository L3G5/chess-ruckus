import { Vector3 } from 'three'
import type { Role } from '../../work/chess'
import type { Stage } from './stage'
import { center, shortest } from './stage'

export interface Angle { yaw:number, elevation:number }
export interface Audience { id:string, square:number, side:-1|1 }
const top:Record<Role,number>={p:.91,n:1.17,b:1.19,r:1.05,q:1.36,k:1.47}

/** Pick one view for the entire action. Test the near side of the line of
 * sight against the standing pieces. A high hat in the front rank can cover
 * both faces when the board is viewed from the usual seat. */
export function sightline(stage:Stage,targets:Vector3[],ignore:number[],preferred:number,base=.60,shot:'normal'|'capture'='normal'):Angle {
  const people=[...stage.actors.values()].filter(a=>!ignore.includes(a.square)).map(a=>{
    const p=center(a.square)
    return {x:p.x,z:p.z,height:top[a.model.piece.role]}
  })
  const marks=targets.flatMap(p=>people.map(other=>({
    x:other.x-p.x,z:other.z-p.z,h:other.height,
  })).filter(({x,z})=>x*x+z*z<=6))
  const initial=shortest(preferred-stage.yaw)
  let best=Infinity
  let angle={yaw:preferred,elevation:base}
  const turns=[0,.21,-.21,.39,-.39,.55,-.55],rises=[0,.12,.24]
  // On a crowded board the player's own side can be the clearest view.
  // Avoid looking down any more steeply than 55° during an exchange.
  if(shot==='capture'){turns.push(-initial);rises.push(55*Math.PI/180-base)}
  for(const turn of turns){
    if(Math.abs(initial+turn)>1.15) continue
    const yaw=stage.yaw+initial+turn
    const x=Math.sin(yaw),z=Math.cos(yaw)
    for(const rise of rises){
      const elevation=base+rise
      const slope=Math.tan(elevation)
      let score=turn*turn*.25+rise*.32
      if(score>=best) continue
      for(const p of marks){
        const ahead=p.x*x+p.z*z
        if(ahead<=.28) continue
        const crossing=Math.max(0,.66-Math.abs(p.x*z-p.z*x))
        const hiding=Math.max(0,p.h-(ahead-.08)*slope-.28)
        score+=crossing*hiding
      }
      if(score<best){
        if(score===0)return {yaw,elevation}
        best=score
        angle={yaw,elevation}
      }
    }
  }
  return angle
}

/** One foreground spectator may make room. Evaluate in the chosen camera's
 * horizontal coordinates. Tall pieces have to be farther forward to clear
 * the same line of sight. Leave distant spectators at their ordinary idle. */
export function spectator(stage:Stage,lead:Vector3,victim:Vector3,ignore:number[],angle:Angle,propAt?:number):Audience|undefined {
  const x=Math.sin(angle.yaw),z=Math.cos(angle.yaw),slope=Math.tan(angle.elevation)
  const targets=[lead,victim]
  // Between two clear faces a spectator can still hide the wheel or
  // the end of a speaking tube. Use one more mark on that line.
  if(propAt!==undefined)targets.push(lead.clone().lerp(victim,propAt))
  const cast=[...stage.actors.values()].filter(a=>!ignore.includes(a.square))
  let limit=.063,choice:Audience|undefined
  for(const {model:{piece},square} of cast){
    const p=center(square)
    for(const mark of targets){
      const dx=p.x-mark.x,dz=p.z-mark.z
      const ahead=dx*x+dz*z,across=dx*z-dz*x
      if(ahead<.25||Math.abs(across)>=.50)continue
      const overlap=top[piece.role]-(ahead-.18)*slope-.08
      const score=(.50-Math.abs(across))*Math.min(.68,overlap)
      // A pawn's narrow crown generally leaves the faces clear. Avoid
      // competing with the lead for a small overlap at the pedestal.
      if(score<=limit||piece.role==='p'&&score<.1)continue
      // The Fantasy set's large crowns and horse heads need clearance
      // from the person standing on the next file or rank.
      if(stage.style==='festival'&&cast.some(neighbor=>{
        const q=neighbor.square
        if(Math.abs((q&7)-(square&7))+Math.abs((q>>3)-(square>>3))!==1)return false
        const role=neighbor.model.piece.role
        return piece.role==='n'&&'nrq'.includes(role)||'rqk'.includes(piece.role)&&role==='n'
      }))continue
      // If directly in front, lean away from the partners' meeting point.
      const middle=(p.x-(lead.x+victim.x)*.5)*z-(p.z-(lead.z+victim.z)*.5)*x
      const side=(Math.abs(across)<.08?middle:across)<0?-1:1
      limit=score
      choice={id:piece.id,square,side}
    }
  }
  return choice
}

export function sideView(stage:Stage,a:Vector3,b:Vector3,limit:number){
  const direction=shortest(Math.atan2(b.x-a.x,b.z-a.z)-stage.yaw)
  return stage.yaw+Math.max(-limit,Math.min(limit,direction-Math.sign(direction||1)*Math.PI*.5))
}
