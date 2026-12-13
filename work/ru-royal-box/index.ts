import type { Act } from '../choreography/duet'
import type { Pose, Side } from '../choreography/model'
import { accent, arc, beat, blink, clamp, emote, finish, hand, opposite, ramp, random } from '../choreography/motion'
import { again, cushionEdge, gap, land, open, press, snap, sweep } from './marks'

// Move the fist in a circular arc with the cushion. Undo the lean so
// the usher can dip his head to the seated guest without letting go.
function pressDown(p:Pose,near:Side,t:number,wood:boolean,plush:boolean){
  const weight=beat(t,.094,.202,.296,.358)+beat(t,.548,.59,.705,.752)
  if(!weight)return
  const at=cushionEdge(t,plush,wood)
  const high=1+(p.stretch-1)*(wood?.68:plush?1:.73)
  const pitch=wood?p.pitch-.08*Math.sin(p.pitch):p.pitch
  const y=at.y-finish({...p},'r').lift
  const x=near*at.x*Math.cos(p.yaw)-at.z*Math.sin(p.yaw)
  const z=near*at.x*Math.sin(p.yaw)+at.z*Math.cos(p.yaw)
  hand(p,near,weight,
    near*x*Math.sqrt(high)-(wood?.307:plush?.3:.31),
    (y*Math.cos(pitch)+z*Math.sin(pitch))/high-(plush?.381:.37),
    (z*Math.cos(pitch)-y*Math.sin(pitch))*Math.sqrt(high)-(plush?.097:.1),
    1.46,'fist')
}

export const royalBox:Act=['Maximum occupancy',({p,s,t,spec,victim})=>{
  const near=spec.cameraSide?(victim?opposite(spec.cameraSide):spec.cameraSide):s
  const far=opposite(near)
  const wood=!spec.style||spec.style==='court'
  const plush=spec.style==='festival'
  const human=!wood&&!plush
  const crowded=spec.crowded!==false
  const flair=random(spec.seed,4)
  const space=Math.max(0,(gap-spec.distance)/2)
  const arrive=ramp(t,.026,.198)
  const clack=accent(t,.541,snap,.596)
  const jerk=accent(t,.596,press,.664)
  const serve=accent(t,.218,open,.337)
  p.left.compact=p.right.compact=true
  p.side=p.roll=0
  if(victim){
    // The diva steps aside, ushers her own title in and starts to
    // waft away. The empty seat jumps up. Who authorized that?
    const consider=beat(t,.142,.237,.31,.398)
    const makeRoom=beat(t,.288,.405,.511,.56)
    const offer=beat(t,.374,sweep,.508,.558)
    const turn=beat(t,.511,.557,.565,.597)
    const scold=beat(t,.551,.595,.65,.694)
    const exit=ramp(t,.655,.752)
    const leave=ramp(t,.645,.737)
    p.aim=arrive
    p.forward=-space*arrive-(crowded?.043:.127)*makeRoom+.047*turn-(crowded?.177:.335)*exit
    p.yaw=near*(.351*arrive+.567*makeRoom-.374*offer+.906*turn+.192*scold+1.63*leave)
    p.pitch=-.057*consider-.07*makeRoom+.045*offer-.032*turn+.017*scold
    p.roll=near*(.072*consider+.11*makeRoom+.041*clack+.034*scold)
    p.stretch=1+.068*consider-.066*offer+.071*turn-.059*jerk
    p.lift=.069*arc(t,.306,.425)+.073*arc(t,.51,.595)+.153*arc(t,.654,.751)
    p.scale=1-exit
    p.headYaw=near*(.62*consider+.505*makeRoom-.317*offer+.649*turn+.184*scold-.295*leave)
    p.headPitch=.192*consider-.326*makeRoom+.288*offer-.214*turn-.285*clack+.208*scold
    p.headRoll=near*(-.268*consider+.224*makeRoom-.114*offer+.296*scold)
    p.lookX=near*(-.711*consider+.816*makeRoom-.801*offer+.666*turn-.83*scold)
    p.lookY=-.662*consider+.313*makeRoom-.82*offer+.647*turn-.942*scold
    hand(p,far,consider,.044,-.069,.075,-.076)
    hand(p,near,consider,plush?.161:.038,plush?-.012:.217,-.096,-.391,'open')
    hand(p,far,makeRoom,.034,-.046,-.09,-.409)
    hand(p,near,makeRoom*(1-offer),.131,plush?.067:.173+.066*flair,-.099,-.792,'open')
    hand(p,near,offer,-.147,.451,.511,1.744,'open')
    hand(p,near,turn,.041,-.043,-.133,-.462)
    hand(p,far,turn,-.017,-.117,-.168,-.374)
    hand(p,near,scold,-.121,.282,.402,.159+.66*jerk,'point',.08)
    hand(p,far,scold,.017,-.071,-.056,-.459)
    hand(p,far,leave,.071,plush?-.097:.084,-.166,-.73,plush?'fist':'open')
    // Travel below the cameo rim on the way in and out.
    const reach=accent(t,.388,.44,.493)+accent(t,.51,.537,.56)
      +accent(t,.56,.579,.595)+accent(t,.65,.676,.694)
    hand(p,near,reach,plush?.101:.08,plush?-.224:-.217,.118)
    if(plush)hand(p,near,accent(t,.149,.179,.219)+accent(t,.67,.701,.731),.062,-.078,-.095)
    blink(p,serve+accent(t,.478,.511,.537)+jerk)
    emote(p,'oops',consider)
    emote(p,'smile',makeRoom+offer)
    emote(p,'smug',turn)
    emote(p,'shock',clack)
    emote(p,'angry',scold)
  }else{
    // One seat. He studies the empty air, lunges for the spring,
    // holds the cushion down and gives the guest a proper bow.
    const step=ramp(t,.711,land)
    const start=accent(t,.006,.055,.114)
    const one=beat(t,.186,.286,.387,.453)
    const doubt=beat(t,.353,.465,.529,.56)
    const surprise=beat(t,.514,snap,.596,.636)
    const bow=accent(t,.632,.691,.735)
    const up=accent(t,.726,again,.818)
    const nod=accent(t,.808,.874,.977)
    const thud=accent(t,.753,.802,.87)
    p.advance=clamp(1-gap/Math.max(1,spec.distance))*arrive*(1-step)+step
    p.forward=-space*arrive*(1-step)
    p.aim=beat(t,.019,.119,.786,.93)
    p.lift=.052*arc(t,.061,.192)+.106*arc(t,.711,land)
    p.yaw=near*(.121*one+.39*doubt+.132*surprise+.243*bow+.43*up+.439*nod)
    p.pitch=-.103*start+.068*serve-.067*one+.039*doubt-.117*surprise+.061*jerk+.052*bow-.115*up+.114*nod
    p.stretch=1-.076*start+.073*one-.086*doubt+.076*surprise-.077*jerk-.096*thud
    p.headYaw=near*(.218*serve+.57*one+.421*doubt+.244*surprise+.356*bow+.283*up)
    p.headPitch=.179*serve-.251*one+.229*doubt-.264*surprise+.112*jerk+.583*bow-.261*up+.294*nod
    p.headRoll=near*(.103*serve-.143*one+(.27+.111*flair)*doubt-.248*surprise+.224*up)
    p.lookX=near*(.72*serve-.617*one+.681*doubt-.724*surprise+.837*bow)
    p.lookY=-.772*serve+.881*one-.756*doubt+.71*surprise-.774*bow
    pressDown(p,near,t,wood,plush)
    hand(p,far,one,.037,-.062,.056,-.265)
    hand(p,near,beat(t,.31,.363,.406,.457),plush&&spec.photo?.131:.102,.221,.051,-.246,'point',.132)
    hand(p,near,doubt,.019,-.087,-.098,-.456)
    hand(p,far,doubt,.017,.035,.008,-.673,'open')
    hand(p,far,surprise,.048,.108,-.077,-.554,'open')
    hand(p,far,bow,-.049,-.051,.127,-.721)
    hand(p,near,up,.053,.031,-.092,-.421,'fist')
    hand(p,far,beat(t,.733,.785,.821,.868),.057,-.021,-.12,-.4)

    const path=accent(t,.109,.158,.201)+accent(t,.296,.334,.374)+accent(t,.539,.567,.59)+accent(t,.705,.737,.76)
    hand(p,near,path,.153,-.053,-.039)
    if(plush||wood){
      const brace=accent(t,.186,.224,.272)+accent(t,.591,.613,.638)
      hand(p,far,brace,.044,-.023,.067)
    }
    blink(p,Math.max(start,serve,jerk,bow,nod))
    emote(p,'smile',one)
    emote(p,'oops',doubt)
    emote(p,'shock',surprise)
    emote(p,'scared',jerk)
    emote(p,'smile',bow+nod)
    emote(p,'oops',up)
  }
  if(spec.photo){
    p.headPitch*=plush?.27:human?.58:.39
    p.headRoll*=.51
    p.headYaw*=.61
  }
}]
