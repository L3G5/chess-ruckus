import type { Color, Level, Role, Variant } from '../../work/chess/index'
import type { BanterSettings } from '../../work/writers-room/index'

export type SetStyle = 'court' | 'festival' | 'medieval' | 'modern'
export type Speed = 'normal'|'fast'|'reduced'
export type Players='cpu'|'local'|'online'
export type Lineup='team'|'four'
export type GameOptions = {
  players?:Players
  lineup?:Lineup
  /** The board on which the player has their permanent seat. */
  seatBoard?:0|1
  round?:number
  variant:Variant
  index:number
  side:Color
  level:Level
}
export type Options = GameOptions & BanterSettings & {
  style:SetStyle
  speed:Speed
  slowCaptures:boolean
  autoZoom:boolean
  zoomAntics:boolean
  zoomMoves:boolean
  sound:boolean
  volume:number
  hints:boolean
  coordinates:boolean
  turnBoard?:boolean
}

export const variantName: Record<Variant,string> = {
  standard:'Classic', chess960:'Chess960', bughouse:'Bughouse',
}
export const levelName: Record<Level,string> = {
  casual:'Easy', intermediate:'Medium', strong:'Hard',
}
export const roleName: Record<Role,string> = {
  p:'Pawn',n:'Knight',b:'Bishop',r:'Rook',q:'Queen',k:'King',
}
export const sideName: Record<Color,string> = {w:'White',b:'Black'}

export function defaults():Options {
  const media=(query:string)=>typeof matchMedia!=='undefined'&&matchMedia(query).matches
  const reduced=media('(prefers-reduced-motion: reduce)')
  const phone=!reduced&&media('(max-width: 600px) and (orientation: portrait)')
  return {
    players:'cpu',lineup:'team',seatBoard:0,turnBoard:false,
    variant:'standard',index:Math.floor(Math.random()*960),side:'w',level:'intermediate',
    frequency:'normal', language:false, cheeky:false, antics:true,
    style:'court', speed:reduced?'reduced':'normal',
    slowCaptures:true, autoZoom:true, zoomAntics:phone, zoomMoves:false, sound:true, volume:.64, hints:true, coordinates:true,
  }
}

export function shuffledIndex(previous:number) {
  return (previous+1+Math.floor(Math.random()*959))%960
}
