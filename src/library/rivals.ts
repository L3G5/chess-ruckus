import { createPosition, type Piece, type Position } from '../../work/chess'
import { character } from '../../work/russian-comedy/personal'
import { companyFor } from '../../work/writers-room/cast'
import { productionFor, type Era } from '../../work/eras'
import { say } from '../../work/writers-room/scripts'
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

const stages=[createPosition(),createPosition('bughouse',518,'B')]
const stock=lineup(stages)
const cast=companyFor(stages)
const companies=new WeakMap<Position[],Map<string,Piece>>()

export function actorColor(name:string){return stock.get(name)?.color}

export function performer(name:string,positions:Position[]) {
  let company=companies.get(positions)
  if(!company) {
    company=lineup(positions)
    companies.set(positions,company)
  }
  return company.get(name)??stock.get(name)!
}

export function scenePartners(names:[string,string],positions:Position[]) {
  return {lead:performer(names[0],positions),partner:performer(names[1],positions)}
}

export function auditions():Clip[] {
  return [...stock].map(([name,p])=>({
    group:'solos', id:'solo-'+name.toLowerCase(), name, solo:name, role:p.role, react:'talk',
  }))
}

export function personalPlays():Clip[]{
  const clips:Clip[]=[]
  for(const [name,p] of stock){
    if(!character(name))continue
    // A touring actor keeps the same company even in a one-board game.
    // Give everyone one reply as well as a turn in the spotlight.
    const company=[...stock].filter(([,piece])=>piece.color===p.color&&piece.id[0]===p.id[0])
    const i=company.findIndex(([actor])=>actor===name)
    const [friend,partner]=company[(i+5)%company.length]
    clips.push({group:'solos',id:'who-'+name.toLowerCase(),role:p.role,name,
      personal:name,friend,partner:partner.role})
  }
  return clips
}

export function audition(name:string,era:Era){
  const person=productionFor(era).performer(cast.get(stock.get(name)!.id)!)
  return {bio:person.bio,lines:[person.sample,person.move,person.takes,person.exits].map(s=>say(s))}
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
