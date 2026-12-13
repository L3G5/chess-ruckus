import type {Seat} from '../../src/online/table'

const numbers=[1,2,3] as const
type NumberTag=typeof numbers[number]
export type GuestList=Partial<Record<Seat,NumberTag>>

/** Only the three public table numbers travel with the position. This
 * table belongs to the host and has no names, pictures or profile data. */
export class GuestLabels {
  private readonly labels=new Map<string,NumberTag>()

  assign(member:string,preferred?:NumberTag){
    if(this.labels.has(member))return
    const used=new Set(this.labels.values())
    const tag=preferred&&numbers.includes(preferred)&&!used.has(preferred)?
      preferred:numbers.find(n=>!used.has(n))
    if(tag)this.labels.set(member,tag)
  }
  forget(member:string){this.labels.delete(member)}

  publicList(members:ReadonlyMap<Seat,string>):GuestList{
    const list:GuestList={}
    for(const [seat,member] of members){
      const n=this.labels.get(member)
      if(n)list[seat]=n
    }
    return list
  }
}

export function validGuestList(list:GuestList|undefined,host:Seat,occupied:readonly Seat[]){
  if(list===undefined)return true // Rooms already running in older tabs.
  if(!list||typeof list!=='object'||Array.isArray(list))return false
  const guests=occupied.filter(s=>s!==host)
  const used=new Set(Object.values(list))
  return used.size===guests.length&&Object.keys(list).length===guests.length&&
    guests.every(s=>numbers.includes(list[s]!))
}
