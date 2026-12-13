import {Show} from '../../src/art/show'
import type {Turn} from '../../src/game/match'
import type {Options} from '../../src/game/options'
import type {Angle,Audience} from '../../src/art/framing'
import type {MoveSpec} from '../choreography'
import type {Piece} from '../chess'

/** Exercise the actual director before allocating meshes or a WebGL canvas. */
export function camera(options:Options,turn:Turn,yaw:number,mini=false,busy?:string,solo?:string){
  const actors=new Map<string,{model:{piece:Piece},square:number}>()
  turn.before.board.forEach((p,square)=>{if(p)actors.set(p.id,{model:{piece:p},square})})
  const shot=Object.assign(Object.create(Show.prototype),{
    stage:{actors,yaw,style:options.style},mini,bits:new Map(),photos:new Map(),options,
  })
  if(busy)shot.bits.set(busy,{})
  if(solo)shot.solo={chapter:{actor:{id:solo}}}
  shot.move(turn,null,0,1)
  return shot.motion as {angle?:Angle,audience?:Audience,zoom:boolean,spec:MoveSpec}
}
