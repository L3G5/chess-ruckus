import {storyAsides} from '../ru-story-moves/lines'
import type { Role } from '../choreography'
import type { Era } from '../eras'
import {say,type Script} from '../writers-room/scripts'
import {lines as court} from '../ru-quiet-court/lines'
import {lines as house} from '../ru-quiet-house/lines'
import {lines as ranks} from '../ru-quiet-ranks/lines'
import type { Book } from './model'

// A common observation and a joke belonging to the selected cast. Ebony
// and Fantasy share the original company, just as they do in the bios.
const part:Record<Era,1|2|3>={court:1,festival:1,medieval:2,modern:3}
const books={...court,...house,...ranks,...storyAsides} satisfies Book<Role>
const scripts=new Map(Object.entries(books).map(([id,lines])=>[id,lines.map(([,en])=>say(en))]))
export const moveTranslations=Object.fromEntries(Object.values(books).flatMap(lines=>
  lines.map(([ru,en])=>[en,ru])))

export function moveAsides(role:Role,variant:number|undefined,era:Era):Script[]{
  if(variant===undefined)return []
  const lines=scripts.get(role+variant)
  return lines?[lines[0],lines[part[era]]]:[]
}
