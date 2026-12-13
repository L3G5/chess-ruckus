import type {Act} from '../choreography/duet'
import {accent,arc,beat,blink,both,clamp,emote,hand,opposite,ramp,random} from '../choreography/motion'

export const tick=.212,tock=.311,ten=.407,snore=.473,wind=.498,toss=.533
export const slide=.61,catchIt=.626,ride=.707,gone=.728,land=.795,again=.839

// Both tracks use this compression. The centre seam sits .136 squares
// above the floor when full, with .116 more beneath the bishop's plinth.
export function flight(t:number){
  const press=accent(t,slide,catchIt,.664)
  const board=beat(t,.595,slide,.743,land)
  const thickness=1-.52*press
  return {press,board,thickness}
}

// The heads follow the pendulum a fraction late. The hypnotist's head
// keeps going when the horse has stopped.
export function pendulum(t:number){
  return accent(t,.117,tick,tock)-accent(t,tick,tock,ten)+.78*accent(t,tock,ten,.471)
}

export const hypnosis:Act=['Count backwards',({p,t,s,spec,victim})=>{
  const near=spec.cameraSide?(victim?opposite(spec.cameraSide):spec.cameraSide):s
  const far=opposite(near)
  const wood=!spec.style||spec.style==='court',plush=spec.style==='festival',photo=!!spec.photo
  const effort=random(spec.seed,7),droop=random(spec.seed,5)
  const swing=pendulum(t)
  const drift=pendulum(t-.017)
  const turn=ramp(t,.025,.152)
  const first=accent(t,.417,snore,.519)
  const draw=accent(t,.459,wind,toss)
  const lob=accent(t,wind,toss,.614)
  p.left.compact=p.right.compact=true
  p.side=0
  p.aim=turn
  if(victim){
    // Brought his own pillow. Nearly asleep when he hears that noise.
    const nap=beat(t,.32,.405,.446,.474)
    const listen=beat(t,.443,snore,.499,.554)
    const tuck=beat(t,.262,.361,.489,.596)
    const push=beat(t,.482,toss,.563,.648)
    const watch=beat(t,.037,.185,.302,.407)
    const glare=ramp(t,.483,.537)
    const up=arc(t,.507,.63)
    const stop=accent(t,.588,.63,.692)
    const sulk=ramp(t,.546,.673)
    p.yaw=near*(.723*turn+.846*tuck-1.221*push+.847*sulk)
    p.headYaw=near*(.111*turn-(.317+.138*effort)*drift*watch-.483*tuck+.318*nap-.349*listen+.186*push-.613*sulk)
    p.headRoll=near*((.227+.072*droop)*drift*watch-.289*nap+.248*listen-.147*draw+.187*push+.28*sulk)
    p.headPitch=.172*watch+.129*nap-.296*listen-.129*draw+.287*lob+.369*sulk
    p.lookX=near*clamp(-.748*watch-.281*drift-.828*listen-.821*glare,-1)
    p.lookY=clamp(-.677*watch+.837*lob+.594*listen-.295*sulk,-1)
    p.lift=(.135+.038*effort)*up+.052*arc(t,.63,.702)
    p.scale=1-ramp(t,.636,gone)
    p.stretch=1+.088*watch-.079*nap+.131*listen-.192*draw+.175*lob-.211*stop
    p.pitch=.042*watch+.023*nap-.11*listen-.068*draw+.085*lob-.066*sulk
    p.roll=near*(.079*drift*watch-.037*nap-.073*listen+.132*draw-.16*lob+.074*sulk)
    both(p,tuck,-.017,plush?-.056:-.034,plush?.289:wood?.3:.293,-.827)
    both(p,draw,.004,-.018,.017,.221)
    both(p,accent(t,.494,.52,.542),.002,.008,-.044)
    both(p,push,-.045,-.12,.149,-.31,'open',.084)
    both(p,beat(t,toss,.578,.61,.668),.084,wood&&photo?-.036:.124,-.219)
    both(p,sulk,.04,-.056,-.111,-.286)
    hand(p,near,sulk,-.031,.165,.058,-.806,'point')
    blink(p,nap)
    emote(p,'oops',watch)
    emote(p,'smile',nap)
    emote(p,'shock',listen)
    emote(p,'angry',glare)
  }else{
    const distance=Math.max(.01,spec.distance)
    const space=spec.crowded?1.665:1.858
    const stop=Math.max(0,1-space/distance)
    const run=ramp(t,.013,.225)
    const step=ramp(t,.651,land)
    const travel=spec.crowded&&distance>2?beat(t,.009,.052,.198,.255):0
    const hold=beat(t,.028,.171,.424,.529)
    const sleep=beat(t,.318,.451,.534,.572)
    const shock=beat(t,.524,.567,.611,.663)
    const {board,thickness,press}=flight(t)
    const crouch=accent(t,.489,.525,.559)
    const glide=beat(t,.605,.672,.854,.964)
    const snooze=beat(t,catchIt,.681,.87,.928)
    const breath=accent(t,land,again,.878)
    const startle=accent(t,.865,.921,.984)
    const squash=accent(t,.737,land,.839)
    const leap=arc(t,.639,land)
    const hop=arc(t,.524,catchIt)
    // Leave room for a full swing even on a one-square diagonal. On a
    // longer run the plinth and the Festival portrait clear the back rank.
    p.advance=stop*run+(1-stop)*step
    p.forward=-Math.max(0,space-distance)*beat(t,.018,.179,.651,land)
      -(spec.crowded?.141:0)*beat(t,.018,.179,.406,.474)
    p.aim*=1-ramp(t,.848,.995)
    p.yaw=near*(.127*turn+.013*swing+.732*beat(t,.445,.497,.532,.568)+.688*shock+1.36*glide)
      *(1-ramp(t,.86,.993))
    p.headYaw=near*(1.169*hold-.156*drift+.548*sleep-(photo?.313:0)*first-.211*shock-.212*glide-.284*startle)
    p.headRoll=near*((.309+.128*droop)*drift-.052*sleep+.123*shock-.618*snooze+.316*breath+.401*startle)
    p.headPitch=.213*hold-.051*sleep-.687*first+.563*shock+.497*snooze-.482*breath-.152*startle
    p.lookX=-near*(.846*hold+.151*drift+.649*shock-.581*startle)
    p.lookY=-.641*hold-.888*shock+.84*startle
    // He jumps to dodge the pillow. It catches him on the way down.
    // Sleep through the ride and the landing, then wake on the whistle.
    p.lift=.057*arc(t,.018,.225)+(plush&&photo?.649:.14)*travel+(.648+.086*effort)*hop+.252*board*thickness
      +(spec.crowded?(plush?.408:.243):.253)*leap
    p.stretch=1-.11*accent(t,.002,.068,.125)+.08*hold-.161*sleep+.224*first
      +.081*shock-.203*press-.152*squash+.156*breath+.114*startle-.118*crouch
    p.pitch=.043*hold-.075*first+.083*sleep-.151*hop
    p.roll=near*(.011*swing-.051*first+.137*hop)
    // The far arm frames the watch without crossing either face.
    hand(p,far,hold,-.247,.729,.646,-.219)
    hand(p,far,drift,.017,.012,-.011,.136)
    hand(p,near,hold,.013,-.09,-.108,-.963,(travel&&plush&&photo)?'fist':'open')
    hand(p,near,travel,plush&&photo?-.147:-.119,-.05,.032)
    if(plush&&photo)hand(p,far,travel*accent(t,.014,.061,.087),-.047,-.074,-.048)
    both(p,first,.039,-.037,-.066,-.166)
    both(p,beat(t,.465,.505,.553,.576),.058,.011,-.034)
    const close=plush&&spec.crowded
    both(p,shock,.059,.203,-.151,-.683,'open',close?.022:.144)
    hand(p,near,accent(t,.586,.621,.662),close?-.091:-.084,close?-.132:-.041,close?-.035:.021)
    both(p,glide,.004,-.017,-.088,-.913,'open')
    both(p,press,.061,-.054,.034)
    both(p,breath,.094,.085,.052,-.173,'open')
    both(p,startle,.075,.039,.011,-.431,'open')
    blink(p,Math.max(sleep,snooze))
    emote(p,'smug',hold)
    emote(p,'oops',sleep)
    emote(p,'shock',shock)
    emote(p,'smile',snooze)
    emote(p,'oops',breath)
    emote(p,'shock',startle)
  }
  if(photo){
    p.headPitch*=.48
    p.headRoll*=.64
    if(victim){
      p.headYaw*=.74
      if(plush)p.headYaw+=near*.654*beat(t,.041,.147,.296,.364)
    }
  }
}]
