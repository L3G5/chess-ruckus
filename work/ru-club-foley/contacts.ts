import { clubPose } from '../ru-club-acting'
import type { clubBits } from '../ru-club'

export const landings = [
  ['twins',5,0,[1.27,1.48]],
  ['rim',1,0,[1.51]],
  ['stable',2,0,[.46]], ['stable',2,1,[.87,1.03,1.17]],
  ['fianchetto',5,0,[1.435]],
  ['pin',3,1,[.33,.66,.97,1.15,1.31]],
  ['openFile',5,1,[.99,1.23,1.44]],
  ['opposition',1,0,[1.23]],
  ['early',2,0,[1.18,1.42]],
] as const

export function height(key:keyof typeof clubBits,row:number,seat:0|1,t:number,seed:number) {
  const line = t<1 ? 0 : 1
  return clubPose(key,row,seat,line,t-line,seat?-1:1,seed).lift
}
