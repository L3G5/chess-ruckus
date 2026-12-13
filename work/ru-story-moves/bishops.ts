import type {Routine} from '../choreography/routines'
import {accent,arc,beat,blink,emote,hand,opposite,ramp} from '../choreography/motion'

// Check the level. Correct the slope. Overshoot. Finally leave the
// wallpaper alone, and get the entire bishop parallel to the stripes.
export const slope=(t:number)=>accent(t,.068,.259,.449)-accent(t,.316,.526,.714)+beat(t,.586,.717,.879,.986)
export const spirit:Routine=['Trust the bubble',859,({p,t,s,land})=>{
  const hold=beat(t,.025,.175,.852,.994)
  const tilt=slope(t),correct=accent(t,.309,.46,.635)
  const straight=beat(t,.607,.733,.895,.989)
  const study=accent(t,.077,.267,.386)
  const pull=beat(t,.145,.312,.548,.734)
  p.aim=p.faceFront=hold
  p.advance=.21*ramp(t,.132,.268)+.61*ramp(t,.316,.547)+.18*ramp(t,.621,.789)
  p.side=s*(.11*study-.168*correct+.042*straight)
  p.lift=.051*arc(t,.136,.268)+.188*arc(t,.317,.547)+.082*arc(t,.628,.789)
  p.pitch+=.144*study-.062*pull+.032*land
  p.roll+=s*(-.129*tilt+.42*straight)
  p.headYaw=s*(.21*study-.316*correct+.099*straight)
  p.headRoll+=s*(-.306*tilt+.651*straight)
  p.headPitch+=.173*hold-.174*straight
  p.lookX=s*(.756*slope(t-.065)-.678*straight)
  p.lookY=-.689*hold+.841*straight
  p.stretch+=.077*pull-.104*study+.063*straight
  for(const k of [s,opposite(s)])hand(p,k,hold,
    -.061+.139*pull+.114*straight,.068+.127*tilt*s*k,.272+.018*pull,-.444,'fist')
  emote(p,'angry',study)
  emote(p,'shock',correct)
  emote(p,'smug',straight)
  blink(p,accent(t,.316,.367,.426)+accent(t,.562,.62,.674))
}]

// An expert in fragile cargo. When the cup comes down upside down,
// another hop turns it the right way up. Wait for the last little chink.
export const saucerHit=.526,cupSafe=.798
export const tiptoe=(t:number)=>arc(t,.132,.232)+arc(t,.238,.322)
export const tabletop=(t:number)=>arc(t,.322,saucerHit)
export const rightCup=(t:number)=>arc(t,.567,cupSafe)
export const teaTime:Routine=['No breakages',891,({p,t,s,prep,recover})=>{
  const show=beat(t,.032,.181,.875,.992)
  const creep=tiptoe(t),flip=tabletop(t),jump=rightCup(t)
  const fright=accent(t,.278,.414,.549)
  const stare=accent(t,.478,.543,.621)
  const stumble=accent(t,.715,.805,.883)
  const sigh=accent(t,.815,.893,.989)
  p.aim=p.faceFront=.971*show
  p.advance=.134*ramp(t,.129,.232)+.105*ramp(t,.236,.32)+.291*ramp(t,.331,.526)+.47*ramp(t,.563,.789)
  p.side=s*(.042*creep+.098*flip-.114*jump)
  p.lift=.082*creep+.137*flip+.262*arc(t,.567,.789)
  p.pitch+=.131*prep-.145*fright+.116*stare-.114*jump+.149*stumble
  p.roll+=s*(.05*creep-.152*fright+.067*stare+.157*jump-.064*stumble)
  p.stretch+=-.034*creep+.093*fright-.117*stare+.105*jump-.092*stumble-.097*sigh
  p.headPitch+=.103*show-.284*fright-.29*jump+.177*stare+.16*stumble
  p.headYaw=s*(.284*show+.255*flip+.178*jump)
  p.headRoll-=s*(.339*stare-.193*recover)
  p.lookX=.752*s*show
  p.lookY=-.677*show+1.217*flip+1.399*jump-.16*stare
  hand(p,s,show,.11+.084*flip+.1*jump,.043+.038*creep+.063*stare-.068*stumble,.165+.067*jump,-.107,'open')
  hand(p,opposite(s),show,.044+.187*flip+.147*jump,.038+.216*flip+.142*jump,.186,-.29-1.24*(flip+jump),'open')
  emote(p,'oops',creep)
  emote(p,'shock',fright)
  emote(p,'sad',stare)
  emote(p,'scared',jump)
  emote(p,'smile',sigh)
  blink(p,accent(t,.769,.812,.849)+.885*sigh)
}]

// One ring, a fine-toothed comb and a beautifully trained moustache.
// The performer bows with the trainer after the jump.
export const spring=.302,crossRing=.68,onRing=.716
export const curlBow=(t:number)=>accent(t,.739,.835,.933)
export const barberAct:Routine=['The trained moustache',903,({p,t,s,land})=>{
  const show=beat(t,.025,.178,.869,.991)
  const cue=accent(t,.112,.226,.328)
  const fly=arc(t,spring,onRing)
  const first=arc(t,.143,.296),second=arc(t,.479,.789)
  const bow=curlBow(t)
  const watch=ramp(t,.333,.649)
  const lean=beat(t,.303,.43,.527,.706)
  p.aim=p.faceFront=show
  p.advance=.353*ramp(t,.136,.297)+.106*ramp(t,.309,.466)+.541*ramp(t,.479,.789)
  p.side=s*(.113*first-.093*lean+.162*second)
  p.lift=.205*first+.074*arc(t,.305,.468)+.212*second
  p.pitch+=-.116*cue-.148*lean+.245*bow
  p.roll+=s*(-.177*first+.09*lean-.168*second+.04*land)
  p.headYaw=s*(.267-.581*watch)*show
  p.headPitch+=.108*show-.324*fly+.184*bow
  p.headRoll+=s*(.139*cue-.218*second)
  p.lookX=s*(.791-1.599*watch)*show
  p.lookY=-.451*cue+.785*fly-.436*bow
  p.stretch+=.088*first+.055*lean+.113*second-.132*bow
  hand(p,s,show,.092+.041*fly,.021+.133*cue-.026*bow,.221-.019*fly,-.148+.432*cue,'fist')
  hand(p,opposite(s),show,.079+.081*lean,.017+.144*lean-.042*bow,.239+.066*lean,-.152,t<.593?'fist':'open')
  emote(p,'smug',cue)
  emote(p,'oops',lean)
  emote(p,'smile',second+bow)
  blink(p,accent(t,.743,.817,.864))
}]
