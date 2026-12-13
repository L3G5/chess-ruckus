import type {Act} from '../choreography/duet'
import {accent,arc,beat,blink,clamp,emote,hand,opposite,phase,ramp,random} from '../choreography/motion'

export const first=.246,feet=.368,second=.421,takeoff=.426,peak=.509,bounce=.592
export const rebound=.61,gone=.719,rattle=.739,land=.795,answer=.846
export const pocket={side:.223,forward:.565,height:.573}
export const call=(t:number)=>accent(t,.197,first,.295)+accent(t,.367,second,.487)
export const last=(t:number)=>accent(t,.805,answer,.91)
export const receive=(t:number)=>beat(t,.616,.681,gone,.765)

export const rollCall:Act=['Drill practice',({p,s,t,victim,spec})=>{
  const near=spec.cameraSide?(victim?opposite(spec.cameraSide):spec.cameraSide):s
  const far=opposite(near)
  const felt=spec.style==='festival',wood=!spec.style||spec.style==='court'
  const height=random(spec.seed,7),pride=random(spec.seed,5)
  const signal=call(t)
  const small=arc(t,.258,feet)
  const high=arc(t,takeoff,bounce)
  const action=beat(t,.053,.18,.91,.994)
  p.left.compact=p.right.compact=true
  p.aim=victim?ramp(t,.026,.172):beat(t,.022,.158,.912,.996)
  p.side=p.pitch=p.roll=p.lift=0
  p.stretch=1
  p.headPitch=p.headYaw=0

  if(victim){
    // A tiny jump to eye level. The second time, hang at attention
    // above the coach and sign in again on the way down.
    const lazy=accent(t,.015,.152,.233)
    const ready=accent(t,.203,.252,.286)
    const squash=accent(t,.319,.379,takeoff)
    const down=accent(t,.551,.601,.633)
    const salute=beat(t,.209,.27,.326,.373)+ramp(t,.38,.457)
    const face=beat(t,.277,.341,.418,.491)
    const up=accent(t,.374,.424,.484)
    const peek=beat(t,.477,.517,.558,bounce)
    const flight=phase(t,rebound,gone)
    const out=ramp(t,rebound,.71)
    const rise=arc(flight)
    p.scale=1-(.82*ramp(t,.638,.706)+.18*ramp(t,.705,gone))
    p.lift=(.269+.083*height)*small+(1.21+.13*height)*high+(1.013+.075*height)*rise+pocket.height*flight
    const retreat=.083*action+(felt&&spec.photo?.136:felt?.088:.055)*beat(t,.553,.583,.614,.643)
    p.forward=-(retreat+(felt&&spec.photo?.044:0)*(squash+ready))*(1-out)+(1-pocket.forward)*out
    // Keep a sliver of daylight next to the whistle on a long file.
    p.side=near*(pocket.side*out-.127*high-.198*beat(t,rebound,.641,.652,.701))
    p.yaw=near*(.817*p.aim-.149*lazy+.201*small+.335*peek+.253*out)
    p.pitch=.118*lazy-.081*small-.112*up+.026*peek
    p.roll=near*(-.165*lazy+.072*squash+.032*down)
    p.stretch=1-.111*lazy-.224*ready-.276*squash-.346*down+.105*small+.257*high+.161*rise
    p.headYaw=near*(.161*lazy+.125*salute+.192*peek+.243*face)
    p.headPitch=.191*lazy-.297*small-.261*up+(.38+.149*pride)*peek+.288*rise
    p.headRoll=near*(.325*lazy+.217*face-.163*peek)
    p.lookX=-near*(.734*action+.211*peek)
    p.lookY=signal+.51*small-1.24*peek-.78*rise
    hand(p,near,lazy,.021,-.059,.036,-.379)
    hand(p,far,lazy,.08,-.064,-.132,-.68,'open')
    // Fingers flat by the temple. Keep the elbow out at the bottom
    // so even a very short pawn can be seen reporting for duty.
    hand(p,near,salute,wood?.139:felt?.125:.046,wood?.354:felt?.396:.373,-.026,1.021,'open',.043)
    hand(p,near,arc(salute),wood?.095:felt?.083:.023,.008,-.032,-.343)
    hand(p,near,small+high,.023,.019,.011,.064)
    hand(p,far,salute,.026,-.107,-.171,-.22,'fist')
    hand(p,far,face,.064,.133,.031,-1.082,'open')
    blink(p,Math.max(squash,down,ready))
    emote(p,'sad',lazy)
    emote(p,'angry',salute)
    emote(p,'oops',face)
    emote(p,'shock',peek+rise)
    if(spec.photo){
      p.headRoll*=.5
      p.headPitch*=.64
      p.headYaw*=.68
      hand(p,near,salute,wood?.048:.014,.024,-.069)
    }
    return
  }

  // Stop exactly one square short. The coach lifts the chin a little
  // and the student lifts EVERYTHING. Keep the whistle under the return.
  const stride=clamp(1-1/Math.max(.01,spec.distance))
  const walk=arc(t,.04,.203)
  const chin=beat(t,.142,.209,.319,.386)
  const more=beat(t,.354,.422,.51,.612)
  const look=beat(t,.408,.482,.535,.603)
  const drop=accent(t,.537,.603,.649)
  const wait=beat(t,.565,.655,.746,.798)
  const swallow=accent(t,.7,rattle,.781)
  const settle=accent(t,.757,land,.836)
  const leap=arc(t,.835,.924)
  const yelp=last(t)
  const unsure=beat(t,.771,.814,.821,.865)
  const jolt=beat(t,.813,.866,.922,.982)
  const audience=beat(t,.722,.796,.916,.99)
  const astonished=accent(t,.885,.933,.993)
  p.advance=stride*ramp(t,.034,.186)+(1-stride)*ramp(t,gone,land)
  p.lift=(.139+.09*stride)*walk+.128*arc(t,gone,land)+(.262+.097*height)*leap
  p.yaw=near*(.309*action+.151*chin+.057*more+.117*look+(spec.photo?.017:.108)*wait+.406*audience)
  p.pitch=-.063*walk-.08*signal-.095*look+.045*drop
  p.stretch=1+.084*chin+.094*signal-.086*look-.101*drop-.133*swallow-.109*settle+.149*leap-.135*astonished
  p.headPitch=.145*walk-.175*signal-.427*look+.251*drop-.113*wait+.159*swallow+.239*unsure-.315*leap
  p.headRoll=near*(.06*chin+.093*small-.199*look+.165*swallow+.278*astonished)
  p.headYaw=near*(.273*action-.118*signal+.069*small+.171*look+.149*audience)
  p.lookY=-.61*chin+.633*small+1.192*high-.687*drop-.802*swallow-.671*unsure+.794*leap
  p.lookX=-near*(.614*action+.233*signal-.689*audience)
  const salute=chin+jolt
  hand(p,near,salute,wood?.176:felt?.205:.087,wood?.438:felt?.493:.418,-.062,1.011,'open',.045)
  hand(p,near,arc(salute),wood?.074:felt?.063:.03,.01,-.046,-.454)
  hand(p,far,action,.022,-.082,-.128,-.244)
  const point=more+wait
  hand(p,near,point,felt?.132:.092,.016,-.081,-.366,'open')
  hand(p,near,more,.04,.457,-.125,.347,'point')
  hand(p,far,look,.078,.187,-.048,-.294,'open')
  if(wood||felt)hand(p,near,arc(more),.079,.01,-.031,-.177)
  hand(p,near,wait,.018,.077,-.057,-.446,'open')
  hand(p,near,unsure,.031,-.058,-.077,-.879,'open')
  hand(p,near,swallow,-.034,-.017,.012,.122,'fist')
  // Keep the human arm unfolded between the order and the answer.
  if(!felt&&!wood){
    const sweep=beat(t,.502,.563,.617,.652)+beat(t,.732,.764,.795,.836)
    hand(p,near,sweep,.012,.017,-.141,-.127)
  }
  hand(p,far,yelp,.028,.053,-.03)
  blink(p,Math.max(signal*.47,drop,swallow,settle,yelp))
  emote(p,'angry',action)
  emote(p,'smug',small)
  emote(p,'oops',look+wait)
  emote(p,'shock',swallow+unsure)
  emote(p,'angry',jolt)
  emote(p,'oops',astonished)
  if(spec.photo){
    hand(p,near,salute,wood?.049:.012,wood?.062:.036,-.043)
    p.headRoll*=.53
    p.headPitch*=.48
    p.headYaw*=.76
  }
}]
