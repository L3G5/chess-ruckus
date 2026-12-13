import type { Score } from '../foley/score'
import type { MoveSpec } from '../choreography'

type Action=(s:Score,side:number,spec:MoveSpec)=>void

const plays:Record<string,Action>={
  pb(s,side,{special}){
    for(const [i,t] of [.215,.26,.302].entries()){
      s.accent('crease',t,.135+i*.017,1.49-i*.23,(1-i)*side)
    }
    s.accent('pagesShut',.414,.226,1.29,0)
    s.accent('crease',.5,.207,.81,side)
    s.accent('pagesShut',.617,.319,.89,-side)
    s.accent('ribbon',special?.6535:.69,.09,1.46,-side)
  },
  np(s,side){
    s.add('wood',.065,.101,1.22,-side)
    s.accent('buckle',.236,.076,.86,-side)
    s.accent('glove',.337,.182,1.43,side)
    s.accent('leather',.365,.174,.99,side)
    s.accent('leather',.472,.145,1.36,0)
    s.accent('buckle',.512,.215,1.23,side)
    s.add('cork',.514,.127,1.05,-side)
    s.add('wood',.675,.209,1.29,side)
  },
  nr(s,side){
    s.accent('latch',.279,.182,.9,side)
    s.add('wood',.39,.218,1.11,0)
    // The turnstile turns into a merry-go-round with each tooth.
    s.accent('carousel',.412,.123,1,-side)
    s.accent('carousel',.461,.113,1.25,side*.5)
    s.accent('carousel',.50,.121,1.5,side)
    s.accent('latch',.545,.158,1.32,-side)
    s.add('spring',.547,.081,1.62,-side)
    s.accent('latch',.644,.165,.72,side)
  },
  nq(s,side,{crowded}){
    s.add('wood',.065,.116,1.22,-side)
    s.accent('glove',.33,.157,1.17,0)
    s.accent('cabHorn',.388,.132,1.16,-side)
    s.accent('cabTurn',.5,.181,1.02,-side)
    if(!crowded)s.add('wood',.664,.181,.86,side)
  },
  bn(s,side){
    s.accent('hic',.216,.211,1.06,side)
    const hic=s.hits.at(-1)!
    s.accent('fright',.5,.216,.93,-side)
    s.accent('air',.632,.114,1.71,side)
    s.accent('hic',.833,.24,1.06,-side)
    // Catch the very same hiccup. Only its position and volume change.
    const {take,rate,attack}=hic
    Object.assign(s.hits.at(-1)!,{take,rate,attack})
    s.accent('lipTap',.875,.146,1.22,-side)
  },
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
  // Both the door and the last fold happen before the costume change.
  if(spec.special?spec.special!=='promotion'||(spec.captured!=='r'&&spec.captured!=='b'):spec.interlude||spec.encore)return
  return plays[spec.role+(spec.captured??'')]
}
