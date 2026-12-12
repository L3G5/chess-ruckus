import { createPosition, type Piece, type Position } from '../../work/chess'
import { companyFor } from '../../work/writers-room/cast'
import { rivals } from '../../work/writers-room/rivals'
import type { Clip } from './catalogue'

/** Both companies are available for a studio performance, even in Classic.
 * Find each actor by name so a shuffled back rank still uses the correct
 * piece, costume and local photo. The fallback company has no uploaded photos. */
function lineup(positions:Position[]){
  const company=companyFor(positions)
  const pieces=new Map<string,Piece>()
  for(const {board} of positions){
    for(const p of board) if(p) pieces.set(company.get(p.id)!.name,p)
  }
  return pieces
}

const stock=lineup([createPosition(),createPosition('bughouse',518,'B')])
const companies=new WeakMap<Position[],Map<string,Piece>>()

export function scenePartners(names:[string,string],positions:Position[]) {
  let company=companies.get(positions)
  if(!company) {
    company=lineup(positions)
    companies.set(positions,company)
  }
  const find=(name:string)=>company.get(name)??stock.get(name)!
  return {lead:find(names[0]),partner:find(names[1])}
}

export function doubleActs():Clip[] {
  const clips:Clip[]=[]
  for(const [first,others] of Object.entries(rivals)) {
    for(const second of Object.keys(others)){
      clips.push({
        group:'rivals',id:'rival-'+first.toLowerCase()+'-'+second.toLowerCase(),
        role:stock.get(first)!.role,partner:stock.get(second)!.role,
        name:first+' & '+second,duo:[first,second],react:'talk',answer:'talk',
      })
    }
  }
  return clips
}
