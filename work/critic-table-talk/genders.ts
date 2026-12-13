import {startingBoards} from '../../src/game/match'
import {defaults} from '../../src/game/options'
import {companyFor} from '../writers-room/cast'
import {appearance} from '../../src/art/player'
import {ru} from '../../src/i18n'
const boards=startingBoards({...defaults(),variant:'bughouse'})
const cast=companyFor(boards)
for (const board of boards){
 for (const p of board.board.filter(Boolean)) {
   const actor=cast.get(p!.id)!
   const person=appearance(p!,'modern')
   console.log(p!.id,p!.role,actor.name,ru(actor.name),person.feminine?'F':'M')
 }
}
