import type { Score } from '../foley/score'
import type { MoveSpec } from '../choreography'

type Action=(s:Score,side:number,spec:MoveSpec)=>void

const plays:Record<string,Action>={
  pr(s,side,{crowded,special}){
    s.accent('knuckle',.293,.135,1.14,-side)
    s.accent('knock',.5,.303,.79,side)
    s.accent('gatePin',.536,.103,crowded?1.21:.93,side)
    if(!crowded&&!special)s.add('wood',.667,.248,.72,side)
  },
  qn(s,side){
    s.add('string',.192,.102,.5,-side)
    s.accent('tango',.32,.145,1,-side)
    s.accent('tango',.40,.116,1.5,side)
    s.add('string',.496,.058,.75,-side)
    s.accent('heel',.5,.215,1.02,side)
    s.accent('hic',.578,.137,1.09,side)
    s.add('wood',.654,.203,.89,side)
  },
  kq(s,side){
    s.accent('paper',.21,.15,1.06,-side)
    s.accent('nib',.377,.137,1.25,side)
    s.accent('nib',.416,.114,1.53,side/2)
    s.accent('nib',.449,.117,1.11,0)
    s.accent('nib',.485,.173,.84,-side)
    s.accent('cardFlip',.545,.216,.98,-side)
    s.accent('gasp',.597,.128,1.04,side)
    s.accent('air',.74,.123,1.27,-side)
  },
}

export function duetScore(spec:MoveSpec){
  if(spec.cheeky)return
  // A promotion plays the regular capture before the costume change.
  if(spec.special?spec.special!=='promotion':spec.interlude||spec.encore)return
  return plays[spec.role+(spec.captured??'')]
}
