import type {Role} from '../choreography/model'
import type {Routine} from '../choreography/routines'
import type {SerialId} from '../russian-comedy/serials'
import {iceCatch,skipping,weighIn} from './knights'

type Entry=readonly [id:SerialId,routine:Routine]
export const storyMoves:Record<Role,Entry[]>={
  p:[],
  n:[['scales',weighIn],['ice',iceCatch],['elastic',skipping]],
  b:[],
  r:[],
  q:[],
  k:[],
}
