import {clockTime} from '../../work/choreography/timing'
import {streetPoster,streetScene} from '../../work/russian-comedy/street'
import type { Role } from '../../work/chess'
import type { Clip } from './catalogue'

// Choose a point where the prop, action and expression read together.
// A move stops here only after it has played through to the landing.
const poses:Record<Role,readonly number[]>={
  p:[.43,.36,.42,.30,.55,.731,.32,.50,.49,.38,.447,.63,.578,.427,.554],
  n:[.44,.445,.50,.44,.55,.43,.638,.36,.571,.59,.50,.46,.426,.483,.43],
  b:[.38,.48,.503,.673,.47,.51,.49,.48,.554,.45,.52,.732,.519,.541,.533],
  r:[.318,.44,.691,.43,.46,.53,.569,.51,.646,.46,.50,.57,.573,.527,.823],
  q:[.423,.477,.43,.39,.628,.38,.45,.43,.45,.47,.47,.661,.562,.742,.559],
  k:[.44,.49,.572,.46,.50,.542,.41,.613,.46,.48,.63,.55,.678,.597,.477],
}

// Times on the slowed viewing clock. Show the pancake in flight, the
// accordion open and the pigeon just before it chooses its landing spot.
const still:Record<string,number>={
  pp:.508,pn:.442,pb:.345,pr:.502,pq:.361,
  np:.309,nn:.323,nb:.394,nr:.423,nq:.307,
  bp:.353,bn:.443,bb:.387,br:.433,bq:.461,
  rp:.561,rn:.409,rb:.538,rr:.392,rq:.368,
  qp:.432,qn:.306,qb:.314,qr:.405,qq:.353,
  kp:.41,kn:.322,kb:.402,kr:.479,kq:.403,
}

// Elapsed time in the slowed first take. For example the ruler is
// already folded on the answer and the hall is still on its feet.
const captureStills:Record<string,number>={
  'kxq-encore':.396,
  'kxb-encore':.495,
  'kxn-encore':.660,
  'kxp-encore':.5,
  'qxq-encore':.418,
  'qxb-encore':.660,
  'qxp-encore':.635,'qxr-encore':.5,
  'pxb-encore':.407,'pxn-encore':.238,'pxr-encore':.68,'pxq-encore':.37,'nxp-encore':.37,'nxn-encore':.696,'nxb-encore':.716,'nxr-encore':.45,'nxq-encore':.65,'qxn-encore':.5,
  'bxn-encore':.319,'bxb-encore':.719,'bxr-encore':.908,'bxq-encore':.704,'rxp-encore':.523,'rxn-encore':.467,
  'rxb-encore':.631,'rxr-encore':.754,'rxq-encore':.573,
  pxq:.475,nxn:.423,bxp:.61,'bxp-encore':.588,qxp:.685,'kxr-encore':.575,
  pxp:.5,'pxp-encore':.586,pxn:.5,pxb:.239,pxr:.345,nxp:.475,nxb:.55,nxr:.451,nxq:.374,
  rxp:.69,bxn:.721,bxb:.436,bxr:.608,bxq:.445,rxn:.55,rxb:.535,rxr:.594,rxq:.47,
  qxn:.5,qxb:.535,qxr:.631,qxq:.67,
  kxp:.604,kxn:.465,kxb:.5,kxr:.423,kxq:.408,
}

export function posterPose(clip:Clip,slow=false) {
  if(clip.spectator)return .607
  if(typeof clip.ensemble==='string')return {
    stalemate:.462,threefold:.643,'fifty-move':.32,insufficient:.48,
  }[clip.ensemble]
  if(clip.ensemble!==undefined)return [.46,.39,.53,.74,.54][clip.ensemble]
  if(clip.interlude)return still[clip.role+clip.partner]
  if(clip.group==='captures'&&captureStills[clip.id])return captureStills[clip.id]
  if(clip.group==='moves')return poses[clip.role][clip.variant!]
  if(clip.duo)return .26
  if(clip.solo)return .32
  const story=streetScene(clip.react,clip.gag)
  if(story)return streetPoster[story.id]
  if(clip.react==='slap')return .42
  if(clip.react==='mock'||clip.react==='rude')return .34
  // The pawn disappears at .78. Let the chosen figure unfold before
  // freezing the poster, including at phone size.
  if(clip.special==='promotion')return clockTime(.88,slow)
  return .48
}

export function interval(clip:Clip,loop:boolean){
  if(clip.group==='moves')return loop?230:360
  if(clip.solo||clip.special)return loop?340:620
  if(clip.duo)return loop?580:830
  return loop?480:780
}
