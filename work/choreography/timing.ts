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

/** Hold the closer angle while the winner performs the final reaction.
 * The pullback still gets a third of a second at ordinary live speed. */
export function captureWeight(clock:number,story=false,late?:'slow'|'normal') {
  const release=late==='slow'?.15:late==='normal'?.23:story?.19:.30
  const t=Math.min(1,Math.max(0,Math.min(clock/(story?.26:.32),(1-clock)/release)))
  return t*t*(3-2*t)
}

// The wheel and folded speech have their last shared beat at .617.
// Keep every earlier gesture in sync, then let the pawn reach the last
// rank in double time to leave space for the new costume.
export function promotionGesture(t:number){
  return t<=.617?t:Math.min(1,.617+2*(t-.617))
}

export function promotionCue(t:number){
  return t<=.617?t:.617+(t-.617)*.5
}
