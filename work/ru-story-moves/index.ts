import {guard,express,prints} from './rooks'
import {birdSchool,hereKitty,allRise} from '../ru-king-stories/walks'
import {incognito,lovePost,practiceSwoon} from '../ru-queen-stories/walks'
import {barberAct,spirit,teaTime} from './bishops'
import type {Role} from '../choreography/model'
import type {Routine} from '../choreography/routines'
import type {SerialId} from '../russian-comedy/serials'
import {followCrumbs,ironDash,saltLunch} from './pawns'
import {iceCatch,skipping,weighIn} from './knights'

type Entry=readonly [id:SerialId,routine:Routine]
export const storyMoves:Record<Role,Entry[]>={
  p:[['iron',ironDash],['salt',saltLunch],['crumbs',followCrumbs]],
  n:[['scales',weighIn],['ice',iceCatch],['elastic',skipping]],
  b:[['paper',spirit],['china',teaTime],['barber',barberAct]],
  r:[['dog',guard],['stork',express],['paint',prints]],
  q:[['letter',lovePost],['disguise',incognito],['faint',practiceSwoon]],
  k:[['parrot',birdSchool],['crest',hereKitty],['tooth',allRise]],
}
