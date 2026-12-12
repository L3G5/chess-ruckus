/**
 * A capture eases into slow motion around contact and picks up again as the
 * winner lands. Both endpoints and the midpoint stay fixed. The derivative is
 * always positive, so stepping through the clip never jumps or goes backwards.
 */
const cycle = Math.PI * 2
export function actionTime(clock:number, slow=false) {
  if (!slow || clock<=0 || clock>=1) return clock
  return clock + .61 * Math.sin(cycle * clock) / cycle
}

/** Map an authored gesture or sound back onto the same elapsed-time clock. */
export function clockTime(beat:number, slow=false) {
  if (!slow || beat<=0 || beat>=1 || beat===.5) return beat
  let lo=0, hi=1
  for(let i=0;i<20;i++){
    const mid=(lo+hi)*.5
    if(actionTime(mid,true)<beat) lo=mid
    else hi=mid
  }
  return (lo+hi)*.5
}

export function captureWeight(clock:number) {
  const t=Math.min(1,Math.max(0,Math.min(clock/.32,(1-clock)/.30)))
  return t*t*(3-2*t)
}
