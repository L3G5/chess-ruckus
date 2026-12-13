import type {Act} from '../choreography/duet'
import {accent, arc, beat, blink, both, emote, hand, opposite, ramp, random} from '../choreography/motion'

export const on=.234, offer=.354, duck=.434, low=.487, jump=.548, high=.584, gone=.663, knock=.699, land=.795
export const gap=1.57
export const turn=(t:number)=>1.12*beat(t,.127,.234,.395,.488)
export const chase=(t:number)=>({
  live:beat(t,.103,on,.719,.761),
  out:beat(t,.253,offer,.723,.756),
  down:beat(t,.438,low,.51,.579),
  up:beat(t,.511,high,.601,.681),
  floor:beat(t,.61,knock,.716,.761),
})

export const source:Act=['Anonymous source',({p,s,spec,t,victim})=>{
  const near=spec.cameraSide?(victim?opposite(spec.cameraSide):spec.cameraSide):s
  const far=opposite(near)
  const plush=spec.style==='festival'
  const photo=!!spec.photo
  const wood=!spec.style||spec.style==='court'
  const broad=photo&&(wood||plush)
  const shift=random(spec.seed,3)
  const point=beat(t,.139,.257,.374,.451)
  const flinch=accent(t,.312,.357,.414)
  const hide=beat(t,.367,duck,.489,.533)
  const spring=arc(t,jump-.059,jump+.059)
  p.left.compact=p.right.compact=true
  p.side=p.roll=p.pitch=p.lift=0
  p.stretch=1
  if(victim){
    // Are we alone? A look both ways. Duck under the microphone,
    // see it duck too, and take the fastest available route upstairs.
    const glance=accent(t,.08,.208,.294)
    const caught=beat(t,.308,.367,.452,.488)
    const escape=ramp(t,.479,.54)
    const vanish=ramp(t,.593,gone)
    const surrender=accent(t,.555,.605,.65)
    p.scale=1-vanish
    p.aim=ramp(t,.017,.145)
    p.yaw=near*(.594*point+1.152*ramp(t,.369,.55))
    p.headYaw=near*(.514*point+.951*glance+.318*flinch+.672*hide+.25*escape)
    p.pitch=-.116*flinch-.091*spring
    p.roll=near*(.09*glance-.112*flinch+.147*spring)
    p.stretch=1+.074*glance-(photo?.256:plush?.317:.411)*hide+.133*spring-.256*surrender
    p.lift=.485*spring
    p.headPitch=-.18*glance-.246*flinch-.441*hide+.27*spring
    p.headRoll=near*(.228*glance-.306*flinch+.289*hide-.293*spring)
    p.lookX=near*(.741*glance-.803*caught-.894*escape)
    p.lookY=.841*hide-.801*spring
    hand(p,far,point,.08,.124,-.193,-.596,'point')
    hand(p,near,point,.091,.046,-.143,-.444)
    if(photo&&wood)hand(p,near,glance,.102,-.052,-.098)
    both(p,caught,plush?.061:.054,.125,-.113,-.474,'open')
    both(p,hide,.017,-.042,-.038,-.532)
    hand(p,near,hide,.023,.019,-.053)
    if(plush)hand(p,near,beat(t,.346,.403,.462,.492),-.082,-.019,.082)
    hand(p,far,hide,-.067,.026,-.079)
    hand(p,near,escape,plush?.147:.119,.287,-.125,-.697,'open',.136)
    hand(p,far,escape,plush?.119:.075,.209,-.164,-.592,'open',.136)
    hand(p,near,accent(t,.52,jump,.585),.026,.076,-.031,.39)
    blink(p,accent(t,.39,.408,.427)+surrender)
    emote(p,'smile',point)
    emote(p,'scared',caught+hide)
    emote(p,'shock',escape)
  }else{
    const q=chase(t)
    const hold=beat(t,0,.131,.711,.768)
    const aside=beat(t,.126,.224,.329,.409)
    const off=beat(t,.369,.456,.652,.739)
    const empty=beat(t,.761,.809,.873,.966)
    const advance=Math.max(0,1-gap/Math.max(.1,spec.distance))
    const cross=ramp(t,.72,land)
    p.advance=advance*ramp(t,.02,.238)+(1-advance)*cross
    p.forward=-Math.max(0,gap-spec.distance)*beat(t,.01,.153,.72,land)
    p.aim=beat(t,.01,.135,spec.crowded?.753:.716,.819)
    p.lift=.083*arc(t,.041,.217)+(spec.crowded?.341:.137)*arc(t,.72,land)
    p.stretch=1-.083*accent(t,.017,.062,.118)-.087*accent(t,.758,land,.854)
    p.pitch=-.056*accent(t,.012,.057,.133)-.077*empty
    const angle=turn(t)
    p.yaw=near*angle
    p.headYaw=near*(1.015*hold+.452*aside+.382*q.floor+.121*empty-angle)
    p.headRoll=near*(-.163*aside+.114*off-.163*q.up-.22*q.floor+(.204+.18*shift)*empty)
    p.headPitch=-.171*aside+.236*q.down-.261*q.up+.395*q.floor-.121*empty
    p.lookX=near*(.421*aside-.81*off-.321*q.floor+.528*empty)
    p.lookY=.281*aside-.71*q.down+.88*q.up-.961*q.floor
    // The finger directs the public away. The other hand follows the source.
    // Measure in the diagonal frame and undo the turn to put the fist
    // at the same height and distance even while addressing the audience.
    const x=.094-.028*q.out
    const z=(broad?.522:.448)+.068*q.out+.046*q.floor
    const width=plush?.3:wood?.295:.31
    hand(p,far,hold,x*Math.cos(angle)+z*Math.sin(angle)-width,.143,
      z*Math.cos(angle)-x*Math.sin(angle)-.1,.119,'fist')
    hand(p,far,q.out,0,.071,0,.72)
    hand(p,far,q.down,.013,-.193,.014,.558)
    hand(p,far,q.up,.003,.166,-.024,-.631)
    hand(p,far,q.floor,.026,-.15,.006,.511)
    hand(p,near,point,.112,.205,-.038,-1.362,'point',.157)
    if(broad)hand(p,near,accent(t,.143,.183,.234),.036,-.021,-.054)
    hand(p,near,off,.026,-.107,-.079,-.448)
    hand(p,near,q.floor,.025,.047,-.162,-.487,'open')
    hand(p,near,accent(t,.72,.758,.795),-.081,-.093,.009)
    // Pass the cheek and neighbouring hats with both hands tucked in.
    if(plush&&spec.crowded)hand(p,far,accent(t,.732,.757,.782),-.083,-.038,.057)
    if(plush||broad)hand(p,near,accent(t,.664,.719,.757),.023,-.147,-.043)
    if(!wood&&!plush)hand(p,near,accent(t,0,.044,.139)+accent(t,.709,.765,.795),.092,.044,-.052)
    hand(p,near,empty,.084,.258,-.023,-.786,'open',.114)
    hand(p,far,empty,-.059,.016,.085,-.224)
    blink(p,accent(t,.363,.376,.401)+accent(t,.698,.72,.745))
    emote(p,'smug',point)
    emote(p,'smile',off)
    emote(p,'shock',q.up)
    emote(p,'oops',q.floor+empty)
  }
  if(photo){
    p.headPitch*=.31
    p.headRoll*=.53
  }
}]
