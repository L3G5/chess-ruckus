import type { Piece } from '../../work/chess'
import type { Actor, BanterSettings, Scene } from '../../work/writers-room'

export type Remark = {
  name:string, text:string, piece:Piece, move:number, language:boolean, cheeky:boolean
}

/** Record accepted exchanges, including their reply and original casting. */
export function record(scene:Scene,move:number,actor:(piece:Piece)=>Actor):Remark[] {
  return scene.lines.map(({speaker,text})=>({
    name:actor(speaker).name, text, piece:speaker, move,
    language:!!scene.language, cheeky:!!scene.cheeky||!!scene.flirt||scene.stunt?.kind==='rude',
  }))
}

export function audible(remarks:Remark[]|undefined,options:BanterSettings):Remark[] {
  if(!remarks||options.frequency==='off') return []
  return remarks.filter(line=>(!line.language||options.language)&&(!line.cheeky||options.cheeky))
}
