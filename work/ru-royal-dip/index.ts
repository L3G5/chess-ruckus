import type { Act } from '../choreography/duet'
import type { MoveSpec, Pose, Side } from '../choreography/model'
import { accent, beat, blink, clamp, finish, hand, opposite, ramp, random } from '../choreography/motion'

/** The lower rim takes the weight on small inclinations and the wider
 * bead rolls onto the board during the fall. Carved torsos lean a little
 * less than the authored pitch. */
function sole(p:Pose, spec:MoveSpec, victim:boolean) {
  const angle=Math.abs(p.pitch)
  if (angle<.001) return
  const wood=spec.style==='court'
  const sin=Math.sin(angle)
  const a=wood?angle-.08*sin:angle
  const forward=Math.sin(a)
  const up=Math.cos(a)
  const base=wood?(victim?.332:.353)/.32:spec.style==='festival'?(victim?.98:.973):1
  const rim=(r:number,y:number)=>r*base*forward-y*up
  const high=wood?Math.max(rim(.275,0),rim(.305,.035),rim(.32,.093)):
    spec.style==='festival'?Math.max(rim(.321,.016),rim(.358,.066)):
    (victim?1:1.027)*Math.max(rim(.309,.006),rim(.336,.037),rim(.349,.063))
  p.sole=clamp((high+.006)/sin,.21,.359)
}

/** Both dancers aim along the line of travel. Turn the moving clasp from
 * board space back into each dancer's shoulder frame, including the height
 * gained by rocking onto the rim of the base. */
function clasp(p:Pose, spec:MoveSpec, side:Side, victim:boolean, weight:number,
               rise:number, dip:number, gap:number) {
  if (!weight) return
  const wood=spec.style==='court'
  const plush=spec.style==='festival'
  const size=wood||plush||victim?1:1.027
  const radius=wood?.057+(spec.photo&&!spec.crowded?.015:.01)*dip:plush?.081:.033-.003*dip
  const socket=wood?victim?.304:.325:plush?.30:.31
  const pitch=wood?p.pitch-.08*Math.sin(p.pitch):p.pitch
  const h=finish({...p, scale:1},victim?'n':'q').lift
  const angle=(victim?-1:1)*dip*.86
  const sin=Math.sin(pitch), cos=Math.cos(pitch)
  // The lead hand sweeps up, then across the floor as the knight dips.
  const y=.565+.173*rise+.102*dip+radius*Math.sin(angle)-h
  const drift=spec.photo&&wood?.081*(1-dip):0
  const z=gap*.5+(victim?-1:1)*(.301*dip-drift)-radius*Math.cos(angle)
  const x=(plush?.35:.285)+.044*dip+(spec.photo?.018:0)
  hand(p,side,weight,x/size-socket,
    (y*cos+z*sin)/size-(plush?.381:.37),
    (z*cos-y*sin)/size-(plush?.097:.1),
    -.13-.26*dip,'open')
}

export const royalEscort:Act=['Royal escort', ({ p, s, t, spec, victim }) => {
  const front=spec.cameraSide ? (victim?opposite(spec.cameraSide):spec.cameraSide) : s
  const back=opposite(front)
  const crowded=spec.crowded!==false
  const stride=random(spec.seed,1)
  const human=spec.style==='medieval'||spec.style==='modern'
  const plush=spec.style==='festival'
  const tight=crowded&&plush
  const invitation=accent(t,.035,.173,.305)
  const take=accent(t,.241,.324,.396)
  const rise=accent(t,.32,.401,.484)
  const dip=beat(t,.405,.502,.553,victim?.746:.669)
  const applause=accent(t,.499,.55,.611)
  const reach=beat(t,victim?.092:.164,.321,.551,victim?.62:.605)
  const gap=.946+.022*stride-.172*dip+(spec.photo?.031*(1-dip):0)
  // Pull the knight farther inside the pair when the next square is occupied.
  const step=crowded?.195:.065
  const sway=crowded?-.031*rise-.018*take:.043*take-.066*rise+.017*dip

  p.lift=0
  p.stretch=1
  p.side=front*(sway-(tight&&spec.photo?.019*dip:0))
  if(crowded) p.left.compact=p.right.compact=true
  if (victim) {
    // Too keen to impress. A gallant bow and an extravagant free arm.
    const drop=ramp(t,.556,.654)
    p.aim=ramp(t,.025,.225)
    p.forward=step*beat(t,.405,.502,.654,.769)
    p.pitch=.134*invitation-.056*take+.084*rise-(crowded?.891:1.19)*ramp(t,.405,.502)
    p.pitch+=drop*((spec.style==='court'?-1.465:-1.52)-p.pitch)+.121*accent(t,.654,.683,.728)
    sole(p,spec,true)
    p.headPitch=.325*invitation+.104*take+.338*dip+.091*drop
    p.headYaw=front*(.21*invitation+.198*take+.04*rise+.261*dip+.39*drop)
    p.headRoll=front*(.125*rise-.17*dip)
    if(spec.photo){
      p.headYaw*=.39
      if(plush) p.headPitch-=.088*take
    }
    p.lookX=front*(.088*take+.143*dip+.755*drop)
    p.lookY=-.47*invitation+.392*rise-.34*drop
    p.face=t<.555?'smile':'shock'
    blink(p,Math.max(invitation,beat(t,.421,.472,.535,.559)))
    clasp(p,spec,front,true,reach,rise,dip,gap)
    hand(p,back,invitation,plush?.045:-.125,.061,.164,.864)
    hand(p,back,beat(t,.247,.395,.583,.659),plush?.059:-.006,.052+.087*dip,.111+.223*dip,-.93+.667*dip,'open')
    if(spec.photo&&spec.style==='court'){
      hand(p,back,beat(t,.06,.155,.31,.447),-.113,-.093,.151)
      hand(p,front,accent(t,.079,.199,.311),-.048,-.062,.11)
    }
    // He takes the applause a fraction too early.
    hand(p,back,applause,.006,-.093,.01,-.718)
    // The knight reaches for the hand that's already taking a bow.
    hand(p,front,ramp(t,.551,.62),.087,.024,.367,-1.06,'open')
    hand(p,back,ramp(t,.579,.662),.078,.03,.281,-1.048,'open')
    p.scale=1-ramp(t,crowded?.579:.633,.778)
  } else {
    const approach=ramp(t,.038,.319)
    const withdraw=ramp(t,.551,.652)
    const finishStep=ramp(t,.685,.864)
    const bow=accent(t,.741,.864,.985)
    const curtain=beat(t,.564,.678,.761,.94)
    p.advance=approach*(1-(gap+step*dip)/Math.max(1,spec.distance)*(1-finishStep))
    if(tight) p.side-=front*.031*accent(t,.551,.587,.648)
    p.aim=beat(t,.02,.241,.59,.726)
    p.pitch=-.073*invitation+.064*take-.092*rise+.621*dip*(1-withdraw)-(tight?.041:.105)*curtain+.205*bow
    // A portrait projects beyond the chin. Leave room for the raised plinth.
    if(spec.photo) p.pitch-=(plush?.244:human?.092:.145)*dip*(1-withdraw)
    sole(p,spec,false)
    p.headYaw=front*(.242*invitation+.165*take+.195*rise+.27*dip-.307*curtain)
    if (!plush) p.headYaw+=front*.241*applause
    if(spec.photo)p.headYaw*=.36
    p.headPitch=.183*invitation+.115*take-.068*rise-.125*dip-.102*curtain+.147*bow
    if(spec.photo)p.headPitch-=.107*(invitation+take)
    p.headRoll=front*(.121*rise-.13*dip+.165*curtain)
    p.lookX=front*(.154*invitation-.357*dip+.839*accent(t,.521,.559,.697))
    p.lookY=-.241*take+.38*rise-.426*dip+.112*curtain
    p.face='smug'
    blink(p,bow)
    clasp(p,spec,front,false,reach,rise,dip,gap)
    if(human) hand(p,back,beat(t,.082,.258,.58,.69),-.104,-.094,.076,.483)
    else if(tight){
      hand(p,back,beat(t,.103,.308,.585,.677),.076,.032-.1*dip,-.307-.189*dip,-.34)
      hand(p,back,beat(t,.423,.502,.537,.589),0,0,0,-.318,'open')
    } else {
      hand(p,back,beat(t,.093,.32,.554,.677),plush?.078:.039,.02+.054*rise-.116*dip,-.065-.43*dip,crowded?-.263:-.724,'open')
      hand(p,back,accent(t,.55,.595,.713),crowded?.026:.121,.044,-.021,-.116)
    }
    // She accepts the applause with the same hand that was supporting him.
    const flourish=beat(t,.551,.618,.756,.943)
    const flick=accent(t,.626,.718,.854)
    hand(p,front,flourish,crowded?(plush?.065:.003):.083,.385,tight?.142:.041,crowded?.32:-.073,'open')
    hand(p,front,flick,crowded?.041:.093,-.086,.04,crowded?-.519:-.974)
    hand(p,front,accent(t,.752,.823,.95),plush?.073:.038,-.048,.094)
    if(!crowded)hand(p,front,accent(t,.57,.59,.64),.065,0,.081)
    if(tight&&spec.photo)hand(p,front,accent(t,.55,.616,.697),.013,-.026,-.083,-.126)
    hand(p,back,beat(t,.588,.721,.86,.971),plush?.012:-.132,.082,.185,.832)
  }
}]
