import type {Routine} from '../choreography/routines'
import {accent,arc,beat,blink,emote,hand,opposite,ramp,wave} from '../choreography/motion'

export const seal=.213,firstPull=.338,lastPull=.559,snap=.738
export const tug=(t:number)=>.44*beat(t,seal,firstPull,.631,snap)+.56*beat(t,.416,lastPull,.619,snap)

// Two tugs at the same envelope. She reads from the wrong end,
// runs out of arms, then catches the reply under her chin.
export const lovePost:Routine=['Just Two Words',869,({p,t,s})=>{
  const reach=beat(t,.011,.149,.861,.996)
  const read=beat(t,.048,.184,.375,.547)
  const pull=tug(t),first=arc(t,.144,firstPull),last=arc(t,.415,.634)
  const jerk=accent(t,.257,firstPull,.412)
  const proud=beat(t,.455,.566,.624,.742)
  const squeeze=accent(t,.651,snap,.823)
  const delight=beat(t,.733,.809,.866,.965)
  p.aim=p.faceFront=reach
  p.advance=.264*ramp(t,.144,firstPull)+.609*ramp(t,.415,.634)+.127*ramp(t,.671,.789)
  p.lift=.074*first+.19*last+.041*arc(t,.671,.789)
  p.side=s*(.082*first-.144*last+.053*squeeze)
  p.pitch+=.111*read-.195*proud+.081*squeeze-.147*delight
  p.roll+=s*(.113*jerk-.212*proud+.078*squeeze)
  p.headPitch+=.172*read+.053*jerk-.15*proud+.163*squeeze
  p.headRoll+=s*(-.114*read+.203*proud+.236*delight)
  p.headYaw=s*(.116*read-.248*jerk+.304*proud)
  p.lookX=s*(.4*read-.879*jerk+.776*proud)
  p.lookY=-.763*read-.499*pull-.649*squeeze
  p.stretch+=-.056*read+.082*jerk+.112*proud-.152*squeeze+.082*delight
  hand(p,s,reach,-.161+.324*pull,.008+.141*proud-.048*jerk+.048*delight,.303-.075*pull,-.419+.301*pull,'fist')
  hand(p,opposite(s),reach,-.16+.316*pull,.019+.117*jerk+.018*proud+.048*delight,.292-.068*pull,-.389+.182*pull,'fist')
  emote(p,'smug',read)
  emote(p,'oops',jerk)
  emote(p,'smile',proud)
  emote(p,'shock',squeeze)
  emote(p,'smug',delight)
  blink(p,Math.max(accent(t,.681,snap,.796),.92*delight))
}]

export const toe=.218,heel=.357,maskUp=.464,revealFace=.632,coronet=.707,curtsy=.841
export const hide=(t:number)=>beat(t,.276,maskUp,.509,revealFace)
export const salute=(t:number)=>accent(t,.748,curtsy,.95)

// The Queen goes to a great deal of trouble to tiptoe in secret.
// Her mask gives a much smaller, very public performance of its own.
export const incognito:Routine=['Hush About the Crown',886,({p,t,s})=>{
  const hold=beat(t,.019,.137,.876,.993)
  const first=arc(t,.119,toe),second=arc(t,.239,heel)
  const hush=beat(t,.059,.184,.339,.483)
  const turn=hide(t),sweep=arc(t,.387,.754)
  const reveal=beat(t,.516,revealFace,.797,.923)
  const notice=accent(t,.651,.728,.814),bow=salute(t)
  p.aim=p.faceFront=hold
  p.advance=.154*ramp(t,.119,toe)+.154*ramp(t,.239,heel)+.692*ramp(t,.387,.765)
  p.lift=.078*first+.093*second+.17*sweep
  p.side=s*(.087*first-.118*second+.127*sweep)
  p.roll+=s*(-.124*first+.156*second-.103*turn+.191*notice)
  p.pitch+=.119*hush-.132*turn-.136*notice+.163*bow
  p.stretch+=-.122*hush+.083*turn+.136*notice-.118*bow
  p.headYaw=s*(-.302*first+.235*second+.291*notice-.133*bow)
  p.headPitch+=.073*hush-.126*turn-.103*notice+.291*bow
  p.headRoll+=s*(-.176*hush+.087*turn-.234*notice)
  p.lookX=s*(-.76*first+.813*second+.975*reveal-.713*bow)
  p.lookY=.42*turn+.54*notice-.606*bow
  hand(p,s,hold,.055+.099*reveal-.048*turn,.011+.115*turn+.068*reveal-.051*bow,
    .203+.131*turn,-.205-.119*turn,'fist')
  hand(p,opposite(s),hold,.071+.079*reveal,.029+.087*hush+.173*notice+.022*bow,.117+.052*hush,
    -.572+.303*hush-.743*reveal,hush>.3?'point':'open')
  emote(p,'oops',hush)
  emote(p,'smug',turn)
  emote(p,'shock',notice)
  emote(p,'smile',bow)
  blink(p,accent(t,.317,.359,.398)+accent(t,.797,curtsy,.888))
}]

export const fanOpen=.232,flutter=.322,gust=.433,launch=.442,catchPillow=.679,swoon=.739,peek=.827
export const breeze=(t:number)=>beat(t,.229,.298,.445,.511)*wave(t-flutter,1/(gust-flutter),.25)
export const flight=(t:number)=>arc(t,launch,catchPillow)
export const nestle=(t:number)=>beat(t,.603,swoon,.843,.966)
export const slump=(t:number)=>beat(t,.582,swoon,.846,.977)

// Two strokes of the fan lift the cushion off the waiting hand.
// She takes care of the landing, then checks for an audience.
export const practiceSwoon:Routine=['Swoon to Go',884,({p,t,s})=>{
  const present=beat(t,.022,.144,.866,.991)
  const fan=breeze(t),flourish=accent(t,.132,fanOpen,.296)
  const toss=accent(t,.347,launch,.541),fly=flight(t)
  const sink=slump(t),catchIt=accent(t,.611,catchPillow,.732)
  const check=accent(t,.765,peek,.918)
  const first=arc(t,.129,.345),glide=arc(t,.373,.714)
  p.aim=p.faceFront=present
  p.advance=.304*ramp(t,.129,.345)+.696*ramp(t,.373,.766)
  p.side=s*(.098*first-.146*glide+.094*sink)
  p.lift=.135*first+.123*glide
  p.roll+=s*(.096*flourish-.113*toss-.128*fly+.346*sink-.089*check)
  p.pitch+=-.091*flourish+.076*toss-.211*fly-.168*sink+.111*check
  p.stretch+=.077*flourish+.069*toss+.111*fly-.067*catchIt-.164*sink+.139*check
  p.headYaw=s*(.217*flourish-.224*fly-.074*sink+.226*check)
  p.headPitch+=.121*flourish-.346*fly-.156*sink+.238*check
  p.headRoll+=s*(.107*fan-.168*fly+.439*sink-.137*check)
  p.lookX=s*(.551*flourish-.817*fly-.24*check)
  p.lookY=-.446*flourish+.932*fly-.312*check
  hand(p,s,present,.181+.028*fan-.012*sink,.066+.136*flourish+.049*fan-.107*sink,
    .171+.062*fan,-.362-.223*flourish-.686*sink,'fist')
  hand(p,opposite(s),present,.091+.048*fly+.021*sink,.007+.094*toss-.068*catchIt+.159*sink,
    .174+.041*sink,-1.29+.223*toss+1.384*nestle(t),'open')
  emote(p,'smug',flourish+Math.abs(fan))
  emote(p,'oops',toss)
  emote(p,'shock',fly)
  emote(p,'sad',sink)
  emote(p,'smile',check)
  blink(p,sink*(1-check))
}]
