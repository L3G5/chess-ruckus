import type {Act} from '../choreography/duet'
import {accent,arc,beat,blink,both,clamp,emote,hand,opposite,phase,ramp,random,wave} from '../choreography/motion'

export const offer=.207,wind=.326,throwAt=.398,launch=.417,bonk=.533
export const catchAt=.672,gone=.749,open=.752,land=.795,extra=.864

export const unroll=(t:number)=>ramp(t,catchAt+.005,open)

export const launchWindow:Act=['Launch window',({p,s,t,victim,spec})=>{
  const near=spec.cameraSide?(victim?opposite(spec.cameraSide):spec.cameraSide):s
  const far=opposite(near)
  const plush=spec.style==='festival',wood=!spec.style||spec.style==='court'
  const pitch=random(spec.seed,7),height=random(spec.seed,5)
  p.left.compact=p.right.compact=true
  p.side=0
  if(victim){
    // "Top floor!" He indicates the height, then tries to catch the
    // paper with great dignity. It catches him on the way out instead.
    const ask=beat(t,.046,.167,.276,.366)
    const point=accent(t,.129,.203,.257)+.82*accent(t,.232,.288,.369)
    const catchIt=beat(t,.24,.332,.396,.463)
    const coil=accent(t,.314,throwAt,.461)
    const rattle=wave(phase(t,.289,launch),2)
    const soar=ramp(t,.401,.478)
    const reach=beat(t,.437,.52,.553,.617)
    const hit=accent(t,bonk-.012,bonk+.013,.579)
    const look=ramp(t,.551,.623)
    const flap=wave(phase(t,.55,.732),1.8)
    const up=phase(t,launch,.504)
    const out=phase(t,bonk,gone)
    p.scale=1-ramp(t,.628,gone)
    p.aim=ramp(t,.022,.139)
    p.yaw=near*(.606*p.aim+.26*ask+.106*point-.372*catchIt+.422*soar-.232*look+.178*flap)
    p.lift=(1.31+.087*height)*up*(2-up)+out*(1.026+.037*height)+.16*arc(t,bonk,.651)
    p.pitch=-.054*ask+.05*catchIt-.09*accent(t,launch,.46,.505)+.147*look
    p.roll=near*(.036*rattle+.083*ask-.063*catchIt-.129*accent(t,launch,.468,.515)+.19*flap)
    p.headPitch=-.223*point-.141*catchIt-.191*soar+.52*reach-.296*hit+.486*look
    p.headYaw=near*(.281*ask+.385*catchIt+.432*soar-.282*reach-.207*look)
    p.headRoll=near*((.179+.177*pitch)*ask-.146*point+.089*rattle+.281*hit-.343*look)
    p.lookX=-near*clamp(.923*ask+.524*catchIt+.71*reach+.776*look)
    p.lookY=clamp(.925*point+.21*catchIt+.42*soar-1.36*reach-1.53*look,-1,1)
    p.stretch=1+.055*point-.217*coil+.184*accent(t,launch,.458,.51)-.22*hit+.13*look
    hand(p,far,ask,plush?.169:.095,.31,-.057,-.294,'point')
    hand(p,far,point,plush?-.016:.016,.138,-.045,.166)
    // The captains start with crossed arms. Let the pointing wrist
    // clear the other one before offering the second palm.
    if(!plush&&!wood)hand(p,far,beat(t,.023,.054,.084,.138),.012,.007,.073)
    const uncross=!plush&&!wood?ramp(t,.117,.167):1
    hand(p,near,ask*uncross,.054,.018,-.126,-1.015,'open')
    both(p,catchIt,wood&&spec.photo?.079:.008,wood&&spec.photo?-.014:.071,.176,-1.221,'open')
    if(plush)hand(p,far,beat(t,.269,.29,.317,.341),.018,-.061,-.068,.186,'fist')
    both(p,soar,.13,-.124,-.071,-.385,'open')
    both(p,hit,.041,.343,-.016,-.453)
    hand(p,near,look,.12,.286,-.028,-.562)
    hand(p,far,look,.027,-.036,.248,-.91)
    hand(p,near,flap,.036,.244,.083)
    hand(p,far,flap,.047,-.228,-.071)
    blink(p,Math.max(coil,hit))
    emote(p,'smug',ask)
    emote(p,'smile',catchIt)
    emote(p,'scared',soar)
    emote(p,'shock',reach)
    emote(p,'oops',hit+look)
    if(spec.photo){
      p.headRoll*=.57
      p.headPitch*=.57
      p.headYaw*=.71
    }
    return
  }

  // The paperboy takes a running start down a long diagonal. Leave the
  // final square for the catch so he can step underneath the rebound.
  const run=clamp(1-Math.SQRT2/Math.max(1,spec.distance))
  const pass=arc(t,.047,.257),bow=accent(t,0,.061,.136)
  const show=beat(t,.104+.081*run,offer,.232,.311)
  const carry=beat(t,.067+.107*run,.179+.023*run,throwAt,.463)
  const cock=accent(t,.223,wind,throwAt)
  const flick=accent(t,wind,throwAt,.47)
  const dust=beat(t,.424,.476,.525,.61)
  const surprise=beat(t,.515,.563,.642,.709)
  const turn=beat(t,.544,.669,.904,.988)
  const ready=beat(t,.562,.646,.903,.972)
  const catchIt=accent(t,.635,catchAt,.713)
  const read=unroll(t)
  const stop=accent(t,.729,land,.838)
  const extraUp=accent(t,.769,extra,.928)
  const blinkAt=accent(t,.744,.778,.814)
  p.aim=beat(t,.021,.14,.903,.987)
  p.side-=near*.071*beat(t,.685,.733,.746,land)
  p.advance=run*ramp(t,.044,.18)+(1-run)*(.972*ramp(t,.613,.763)+.028*ramp(t,.739,land))
  p.lift=(.104+.144*run)*pass+.098*arc(t,.359,.47)+(.159+.028*height)*arc(t,.572,land)
  p.yaw=near*(-.317*show+.548*cock-.184*flick+.728*dust+.026*surprise+.03*turn+1.541*ramp(t,.684,.753)*turn)
  p.pitch=-.078*bow+.083*show-.149*cock+.143*flick-.19*dust-.021*surprise
  p.roll=near*(.055*pass-.087*cock+.042*flick-.069*dust)
  p.headYaw=near*(.977*show-.182*cock+.632*flick+.042*dust+.535*surprise+.326*extraUp)
  p.headPitch=.11*pass-.085*show+.152*cock-.213*flick-.421*dust-.266*surprise+.211*ready-.327*extraUp
  p.headRoll=near*(.176*show+.288*cock-.181*flick-.19*surprise+.108*ready-(.361+.179*pitch)*extraUp)
  p.lookX=near*clamp(-.762*show-.602*cock-.562*dust-.74*surprise+.181*ready+.626*extraUp,-1,1)
  p.lookY=clamp(.326*show-.55*cock+.53*flick+.94*dust+.73*surprise-.973*ready+1.381*extraUp,-1,1)
  p.stretch=1-.146*bow+.058*show-.15*cock+.091*flick-.147*dust+.103*surprise-.141*catchIt-.13*stop+.083*extraUp
  if(!plush&&!wood)both(p,beat(t,0,.015,.171,.204),.05,-.028,-.026)
  hand(p,near,carry,.026,.021,.048,-.478)
  hand(p,near,show,.051,.067,.016)
  hand(p,near,cock,plush?.056:.077,.151,-.121,.182)
  hand(p,near,flick,.028,-.061,.227,-.193)
  hand(p,far,show,.062,.112,-.018,-.296,'point')
  hand(p,far,cock,.074,.024,.095,-1.275,'open')
  hand(p,far,flick,.043,-.084,-.122,-1.12)
  both(p,dust,.105,.208,-.176,-.237,'open')
  hand(p,near,surprise,.053,.093,.052,-.483,'open')
  hand(p,far,surprise,.071,.098,.122,-1.001,'open')
  if(plush){
    both(p,run*beat(t,.023,.083,.165,.19),-.072,-.132,-.097)
    hand(p,near,beat(t,.356,.373,.382,throwAt),-.042,0,-.029)
    if(spec.photo){
      p.headYaw-=near*.245*beat(t,.156,.196,.369,.403)
      hand(p,near,accent(t,.332,.358,.379),.038,.012,-.041)
    }
    hand(p,near,beat(t,.472,.525,.562,.622),.025,-.053,-.014)
    // The round sleeves fit between the neighboring plinths if the
    // priest catches low and keeps both elbows against the vest.
    const skim=beat(t,.597,.642,.684,.72)
    p.lift*=1-.91*skim
    p.stretch+=.238*skim
    both(p,skim,-.052,-.061,-.023)
    if(spec.photo)p.headPitch-=.231*beat(t,.625,.68,.718,.768)
  }
  // Widen the grip with the paper. The two wrists also support the
  // raised corners after the printed rook starts its own flight.
  const half=wood?.295:plush?.3:.31
  const grip=.148+.243*read
  const y=.019-(plush?.072:wood?.063:.036)*read-.056*catchIt+.009*extraUp
  both(p,ready,grip-half,y,.306-.064*read,-.629)
  blink(p,Math.max(dust,catchIt,blinkAt))
  emote(p,'smile',carry)
  emote(p,'smug',cock)
  emote(p,'scared',dust)
  emote(p,'shock',surprise)
  emote(p,'oops',ready)
  emote(p,'shock',extraUp)
  if(spec.photo){
    p.headPitch*=.542
    p.headYaw*=.613
    p.headRoll*=.544
  }
}]
