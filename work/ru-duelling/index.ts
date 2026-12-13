import type { Act } from '../choreography/duet'
import { accent, arc, beat, blink, clamp, emote, glove, hand, opposite, ramp, random } from '../choreography/motion'
import { bow, curtain, gap, gone, green, land, pinch, pull, settle, steal, sweep, warm } from './marks'

export const duelling:Act=['Duelling divas', ({p,s,spec,t,victim})=>{
  const near=spec.cameraSide ? victim ? opposite(spec.cameraSide) : spec.cameraSide : s
  const far=opposite(near)
  const plush=spec.style==='festival'
  const wood=spec.style==='court'||!spec.style
  const bulky=wood||plush
  const crowded=spec.crowded!==false
  const diagonal=crowded&&!Number.isInteger(spec.distance)
  const close=plush&&crowded
  const {tug,bounce,dip,exit}=curtain(t)
  const flourish=random(spec.seed,3)
  p.left.compact=p.right.compact=true
  p.pitch=p.roll=p.side=p.lift=p.yaw=0
  p.stretch=1
  if(victim){
    const hear=accent(t,.044,warm,.191)
    const solo=beat(t,.105,.215,.357,.42)
    const reach=beat(t,.354,.426,.485,.543)
    const lost=beat(t,.397,.445,.541,.588)
    const notice=beat(t,.485,.543,.566,.603)
    const recover=ramp(t,green,.603)
    // She slides under the light and prepares the grand final note.
    p.aim=.31*hear+.36*reach
    p.forward=.056*solo+.014*reach-(crowded?.29:.59)*ramp(t,.673,.757)
    p.lift=.048*arc(t,.105,.211)+.113*arc(t,sweep,gone)
    p.stretch+=.042*solo-.096*lost-.202*dip
    p.pitch=-.079*solo+.09*reach-.093*notice+(spec.photo?.175:close?.236:.334)*dip
    p.roll=near*(.084*solo-(close?.021:.116)*(lost+notice)+.109*dip)
    p.headYaw=near*(.341*hear+.181*solo-.35*reach+(close?.162:.382)*notice+.21*dip)
    p.headPitch=-.287*hear-.185*solo+.242*reach-.441*notice+(close?.424:.549)*dip
    p.headRoll=near*(.26*hear-.146*solo+.271*lost-.232*notice)
    p.lookX=near*(.64*hear-.362*solo-.83*lost+.88*notice)
    p.lookY=.94*hear+.521*solo-.634*reach+.97*notice-.582*dip
    hand(p,near,solo,plush?.158:.086,.385+.091*flourish,.009,-.647,'open')
    if(plush)hand(p,near,accent(t,.138,.162,.193),.103,0,0)
    hand(p,far,solo,bulky?-.146:-.17,bulky?-.078:.093,bulky?.117:.159,-1.278,bulky?'fist':'open')
    hand(p,near,reach,close?.069:.064,.235,close?.243:.089,close?-.352:-1.23,'open')
    hand(p,far,reach,bulky?-.043:.025,bulky?-.088:.183,bulky?.079:.034,-1.014,bulky?'fist':'open')
    // The exit sign counts as a second spotlight. Take the applause.
    hand(p,near,notice,close?.067:.12,.291,close?.243:.047,close?-.138:-.285,'open')
    hand(p,far,notice,bulky?-.067:.062,bulky?-.089:.143,bulky?.051:.036,-1.361,bulky?'fist':'open')
    hand(p,near,recover,close?.022:.125,.171-(close?.246:.211)*dip,.002,close?-.231-.339*dip:-1.33,'open')
    hand(p,far,recover,-.174,plush?-.066:.078,.165,-1.21,'open')
    blink(p,accent(t,.198,.266,.349)+beat(t,.614,bow,.67,.71))
    emote(p,'smile',hear)
    emote(p,'smug',solo)
    emote(p,'shock',lost+reach)
    emote(p,'oops',notice)
    emote(p,'smile',recover)
    p.scale=1-exit
  }else{
    // A diagonal passes between two ranks. Start farther back, draw
    // the elbow in before turning, then clear the two nearest plinths.
    const mark=clamp(1-(diagonal?1.373:gap)/Math.max(1,spec.distance))
    const height=diagonal?(plush?.612:.278):.126
    const glance=spec.photo&&bulky?.135:close?.401:.674
    const collect=accent(t,.006,.052,.132)
    const eye=beat(t,.085,.178,.254,.318)
    const bend=beat(t,.188,.302,pull,.429)
    const pluck=beat(t,.191,pinch,.511,.581)
    const bask=beat(t,.358,.471,.523,.586)
    const aside=beat(t,.497,.554,close?.644:.619,.69)
    const accept=beat(t,.627,.688,.843,.955)
    const finish=accent(t,.792,land,.941)
    p.advance=mark*ramp(t,.035,.237)+(1-mark)*ramp(t,.709,land)
    p.aim=diagonal?beat(t,.053,.275,.367,steal):.836*beat(t,.053,.291,pull,steal)
    p.lift=.094*arc(t,.058,.227)+height*arc(t,.709,land)
    p.stretch-=.092*collect+.084*finish
    p.pitch=-.089*collect+.158*bend-.098*bounce+.09*finish
    p.roll=near*(.114*bask-.081*aside+.089*accept)
    p.headYaw=near*(.662*eye*(1-bend)+(diagonal?1.046:.829)*bend-.176*bask-glance*aside+.182*accept)
    p.headRoll=near*(.21*eye-.202*bend+.283*bask-.165*aside+.217*accept)
    p.headPitch=-.185*eye+.21*bend-.307*bask-.117*aside-.221*accept+.092*finish
    if(close)p.headPitch+=.285*(aside+accept)+.135*accent(t,.629,.671,.709)
    p.lookX=near*(.18*eye-.474*bend-.951*aside+.367*accept)
    p.lookY=.724*eye-.658*bend+.63*bask+.829*aside+.067*accept
    hand(p,near,eye,.036,bulky?-.114:.144,bulky?-.004:.076,-.298,bulky?'fist':'open')
    // One continuous movement turns the leading shoulder to the stalls,
    // carrying the hem of the light from her rival to her own chin.
    const turn=diagonal?ramp(t,.371,.456):tug
    const tuck=diagonal?.015*(1-tug)-.074*accent(t,.37,.4,.437):0
    hand(p,near,pluck,-.203+.268*turn,.158-.002*tug-.033*accent(t,pull,.402,.45),
      .398-.299*tug+tuck,-1.31+.686*tug,'fist',.092)
    if(diagonal&&bulky)hand(p,near,accent(t,.354,.393,.428),.003,-.063,.098)
    if(!diagonal&&spec.photo&&plush)hand(p,near,accent(t,.36,.387,.409),0,-.019,.026)
    hand(p,near,bounce,plush?.132:.076,.037,-.102,-.762)
    hand(p,far,bend,.028,plush?-.018:.049,-.097,-.697)
    hand(p,far,bask*(plush?1-aside:1),-.138,plush?-.084:.049,.111,-1.226,plush?'fist':'open')
    if(close)hand(p,far,accent(t,.504,.522,.546),0,0,-.103,.613)
    hand(p,near,aside,-.127,plush?-.122:.083,.178,-1.145,'open')
    hand(p,far,aside,plush?.112:.087,diagonal?.423:.312,spec.photo&&bulky?-.09:.071,diagonal||close?-.36:-1.016,'point',.122)
    hand(p,near,accept,plush?.166:.073,.376+.044*flourish,plush?-.042:.024,-.547,'open')
    hand(p,far,accept,close?-.01:-.17,plush?-.086:.084,close?-.095:.13,-1.219,plush?'fist':'open')
    blink(p,accent(t,.249,.272,.296)+beat(t,.442,steal,settle,.527))
    emote(p,'oops',eye)
    emote(p,'angry',bend)
    emote(p,'smug',bask+aside)
    emote(p,'smile',accept)
  }
  if(plush){
    // The velvet queens wear two thick plaits. Swing open hands clear
    // of the hair before the wrist rises, then tuck them in at the hip.
    for(const side of [near,far]){
      const h=glove(p,side)
      const clearance=ramp(h.y,-.059,.069)*(1-ramp(h.z,.104,.228))*beat(t,.018,.11,.91,.994)
      h.x+=side*Math.max(0,.163-side*h.x)*clearance
      if(close&&!victim&&side===far)h.x-=side*.032*accent(t,.501,.519,.54)
    }
  }
  if(spec.photo){
    p.headRoll*=.5
    p.headPitch*=.34
  }
}]
