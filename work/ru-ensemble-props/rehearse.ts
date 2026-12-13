import { Carved, type Figure } from '../../src/art/carved'
import { Player } from '../../src/art/player'
import { Puppet } from '../../src/art/puppet'
import type { SetStyle } from '../../src/game/options'
import type { Role } from '../choreography/model'
import { player } from '../ru-acting/cast'
import { ensemblePose } from '../ru-ensemble'

export const styles=['court','festival','modern','medieval'] as const
export const fill={beginPath(){},arc(){},fill(){},fillText(){},fillRect(){}}
export function stubDOM() {
  const previous=globalThis.document
  Object.assign(globalThis,{document:{
    createElement:()=>({getContext:()=>fill}),
    createElementNS:()=>({addEventListener(){},removeEventListener(){}})
  }})
  return ()=>Object.assign(globalThis,{document:previous})
}
export function figure(style:SetStyle,role:Role,white=true) {
  const piece=player(role,white)
  return style==='court'?new Carved(piece):style==='festival'?new Puppet(piece):new Player(piece,style)
}
export function pose(f:Figure,style:SetStyle,take:number,t:number,actor:boolean,mate:boolean,yaw=0,elevation=.54){
  const p=ensemblePose(actor?(mate?'cheer':'check'):(mate?'mate':'alarm'),f.piece.role,f.seed,t,take,style)
  const x=actor?-.55:.55
  f.root.position.set(x*Math.cos(yaw),p.lift,-x*Math.sin(yaw))
  const edge=Math.min(1,6*t,6*(1-t))
  f.pose(p,yaw,.63*elevation,0,edge*edge*(3-2*edge))
}
