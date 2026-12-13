import type {Act} from '../choreography/duet'
import type {MoveSpec,Pose,Side} from '../choreography/model'
import {accent,arc,beat,blink,both,emote,finish,glove,hand,opposite,ramp,random,TAU} from '../choreography/motion'

export const catchHand=.292, step=.353, gallery=.459, balcony=.522, spin=.566, land=.795
export const lower=(t:number)=>ramp(t,.412,gallery)*(1-ramp(t,.619,.69))
export const upper=(t:number)=>ramp(t,.478,balcony)*(1-ramp(t,.588,.642))
export const floorHeight=.215
export const sash=(style:MoveSpec['style'])=>style==='court'?.224:style==='festival'?.274:.205

// The two hands share a mark in board space. Account for the shape of
// each plinth and the way its shoulder pitches as the weight shifts.
function reach(p:Pose,spec:MoveSpec,victim:boolean,side:Side,amount:number,x:number,y:number,z:number,roll:number){
  if(!amount)return
  const wood=spec.style==='court', plush=spec.style==='festival'
  const size=wood||plush||victim?1:1.07
  const socket=wood?victim?.307:.349:plush?.3:.31
  const pitch=wood?p.pitch-.08*Math.sin(p.pitch):p.pitch
  const a=Math.sin(pitch),b=Math.cos(pitch)
  const height=y-finish({...p},victim?'r':'k').lift
  const stretch=1+(p.stretch-1)*(plush?1:wood?.68:.73)
  const width=Math.sqrt(stretch)/size
  hand(p,side,amount,width*x-socket,(height*b+z*a)/(stretch*size)-(plush?.381:.37),
    width*(z*b-height*a)-(plush?.097:.1),roll,'open')
}

export const twirl:Act=['Wrong way round',({p,s,spec,t,victim})=>{
  const near=spec.cameraSide?(victim?opposite(spec.cameraSide):spec.cameraSide):s
  const far=opposite(near)
  // With a framed face on a low carved turret the near shoulder is
  // occupied. Accept the invitation with the opposite pair of hands.
  const reverse=spec.photo&&spec.style==='court'
  const clasp=reverse?far:near
  const wood=spec.style==='court',plush=spec.style==='festival',human=!wood&&!plush
  const portrait=spec.photo&&(wood||plush)
  const packed=spec.crowded&&spec.distance>1.1
  const surprise=random(spec.seed,4)
  const flourish=random(spec.seed,6)
  const invite=accent(t,.016,.147,.269)
  const approach=ramp(t,.058,.274)
  const bow=accent(t,.213,catchHand,.344)
  const sweep=accent(t,catchHand,step,.421)
  const climb=lower(t)+upper(t)
  const wind=beat(t,.481,.546,.56,.619)
  const gap=packed?(plush?1.219:1.132):plush?.998:wood?.965:.925
  const sideStep=(packed?-.014:spec.crowded?.028:.067)*(bow-sweep)
  const facing=ramp(t,.011,.203)
  p.aim=facing
  p.side=near*(sideStep-(packed&&human?.016*accent(t,.202,.242,.303):0))
  p.roll=0
  p.left.compact=p.right.compact=true
  if(victim){
    // A practiced invitation. Set the king's hand in motion, release
    // it on the upswing and show him the waist with the other elbow.
    const cue=beat(t,.058,.178,.29,.41)
    const frame=beat(t,.355,.405,.539,.609)
    const whirl=ramp(t,.547,.714)
    const fly=ramp(t,.556,.608)
    const gone=ramp(t,.646,.742)
    p.scale=1-gone
    p.lift=.087*arc(t,catchHand,.391)+floorHeight*climb*p.scale
    p.pitch=-.061*invite-.075*bow+.067*sweep
    p.stretch=1+.063*invite-.106*bow+.046*sweep
    p.yaw=near*(-(human?.083:.29)*wind+1.89*TAU*whirl)
    p.headYaw=near*((portrait?.26:.67)*facing+.143*invite-.08*sweep+(wood?.62:.38)*wind-(portrait?.26:.54)*fly)
    p.headRoll=near*(.174*invite-.19*bow+.232*sweep-.23*wind+.37*fly)
    p.headPitch=-.173*invite-.125*bow+.139*sweep+.151*climb-.331*fly
    p.lookX=near*(-.52*cue-.62*wind+(.51+.405*flourish)*fly)
    p.lookY=.51*invite-.42*sweep-.39*climb+.56*fly
    if(!reverse)hand(p,far,cue,.088,.195,.035,-.827,'open')
    hand(p,far,frame,plush?.092:.035,-.019,.027,-1.21,'open')
    hand(p,near,reverse?beat(t,.041,.171,.543,.599):frame,.126,.214,-.28,-.376,'open')
    hand(p,clasp,accent(t,.349,.374,.411),packed?.133:.16,.013,-.017,-.31)
    both(p,fly,spec.crowded?.025:.13,.118,-.088,-1.12,'open')
    hand(p,near,fly,.022,.142,-.104)
    if(plush){
      hand(p,near,accent(t,.544,.581,.614),.032,-.027,-.041)
      hand(p,far,accent(t,.559,.591,.622),.021,.019,-.009)
      if(packed)hand(p,near,fly,.009,.013,.016,.193)
    }
    if(spec.crowded||wood||plush)hand(p,far,fly,spec.crowded?0:-.105,.025,.034,.344)
    hand(p,far,fly,.004,-.117,-.079)
    blink(p,sweep)
    emote(p,'smile',facing)
    emote(p,'smug',wind)
    emote(p,'shock',fly)
  }else{
    // One last formal bow. Try the sash at the height it occupied
    // a moment ago. A startled glance up precedes each correction.
    const stoop=beat(t,.348,.409,.443,.494)
    const high=beat(t,.458,.51,.548,.62)
    const lost=beat(t,.546,.61,.658,.729)
    const turn=ramp(t,.593,.793)
    const empty=beat(t,.7,land,.848,.974)
    const inspect=accent(t,.79,.862,.976)
    const cross=ramp(t,.681,land)
    const hop=arc(t,.681,land)
    const stop=accent(t,.746,land,.872)
    const distance=Math.max(1,spec.distance)
    p.advance=approach*(1-gap/distance)+gap/distance*cross
    p.forward=-(packed?.101:.143)*beat(t,.559,.626,.672,land)
    p.aim*=1-ramp(t,.713,.826)
    p.lift=.049*arc(t,.126,.249)+.078*arc(t,.307,.39)+(packed?(plush?.564:.401):.138)*hop
    p.stretch=1-.098*invite-.087*bow+.06*sweep-.091*stoop+.092*high-.114*stop
    p.pitch=.104*invite+.078*bow-.073*sweep+.135*stoop-.061*high-.114*lost+.084*inspect
    p.yaw=near*(.26*lost-TAU*turn)
    p.headYaw=near*(.691*facing-.237*invite-.153*bow-.194*stoop+.14*wind+.375*lost-.691*turn-.28*inspect)
    p.headPitch=.25*invite+.164*bow-.132*sweep+.505*stoop-.159*high-.3*lost+.309*inspect
    p.headRoll=near*(-.22*invite+.097*bow+.125*sweep-.23*high+(.142+.274*surprise)*inspect)
    p.lookX=near*(-.612*facing+.898*wind+.618*turn)
    p.lookY=-.65*invite-.41*bow-.831*stoop+.587*high+.611*lost-.768*inspect
    const atWaist=beat(t,.35,.409,.543,.601)
    const check=accent(t,.407,.438,.468)+accent(t,.47,.501,.534)
    const thickness=plush?.108:wood?.103:.069
    const radius=sash(spec.style)+thickness
    // The wrist pulls away from each rising ledge and tries the bow
    // again one storey higher. A turn of the buckle shortens the reach.
    const bowDepth=radius*(human?.765:.825)+(plush?.046:human?-.005:0)
    const follow=gap-bowDepth-.083*check+(plush?.032:human?.003:.018)*wind
    reach(p,spec,false,near,atWaist,radius*(human?.694:.588),.287+floorHeight*climb,
      follow,wood?-.938:-.33)
    if(!reverse)hand(p,far,beat(t,.064,.206,.533,.618),.037,plush?.013:.067,-.206,-.437,'open')
    if(!reverse)hand(p,far,accent(t,.281,.354,.415),spec.crowded?-.04:.076,.073,.045,spec.crowded?.15:-.46)
    both(p,lost,packed?.033:.036,packed?.061:.195,packed?-.25:.133,-1.111,'open')
    if(!spec.crowded&&wood)hand(p,near,lost,-.014,-.081,.018,.13)
    if(!spec.crowded&&plush)hand(p,near,lost,.044,-.031,.049,-.109)
    if(spec.crowded&&!packed){
      hand(p,far,lost,-.073,-.099,.005,.549)
      hand(p,near,lost,-.011,-.061,.019,.136)
    }
    if(packed)hand(p,near,accent(t,.536,.577,.629),-.037,-.134,-.155,-.149)
    if(plush&&packed)hand(p,near,accent(t,.411,.45,.518),-.021,-.006,-.01)
    if(human)both(p,accent(t,.638,.712,.765),-.072,-.114,.107)
    both(p,empty,.039,.115,.235,-.446,'open')
    if(packed)both(p,accent(t,.701,.76,.794),plush?-.022:-.083,-.126,-.124)
    if(plush){
      if(packed)both(p,accent(t,.696,.743,.79),.007,-.061,-.015,-.971)
      hand(p,far,accent(t,.069,.122,.214),.01,-.086,-.023)
      if(t>.192&&t<.541)glove(p,far).gesture='fist'
      hand(p,near,accent(t,.136,.215,.279),.017,-.054,-.023)
      if(packed)hand(p,near,accent(t,.726,.768,.795),-.019,-.073,-.053)
    }
    both(p,inspect,.08,-.045,-.12,-.72)
    hand(p,near,inspect,.012,.121*flourish-.036,.033,-.147*surprise)
    blink(p,invite+stop)
    emote(p,'smug',invite+bow+sweep)
    emote(p,'oops',stoop+high)
    emote(p,'shock',lost)
    emote(p,'sad',empty)
  }
  const together=beat(t,victim?.064:.138,victim?.222:catchHand,.355,.407)
  const edge=wood?.054:plush?.076:(packed?.042:.046)+.002*sweep
  const slip=(victim?1:-1)*(human?.012:.04)*sweep
  reach(p,spec,victim,clasp,together,reverse&&spec.crowded?.042:packed?.158:plush?.324:.276,.486+.169*sweep+(victim?.073:-.019),
    gap*.5-edge+slip-.041*invite,victim?-2.18-.304*sweep:-.31-.324*sweep)
  if(!victim&&together>.57)glove(p,clasp).gesture='fist'
  if(!victim&&portrait&&t>.33&&t<.609)glove(p,near).gesture='fist'
  if(wood&&spec.photo&&victim){
    p.headYaw=near*(.734*facing+.132*invite)
    p.headPitch=-.88*beat(t,.306,.418,.556,.608)
  }
  if(spec.photo){
    p.headPitch*=.41
    p.headRoll*=.66
  }
}]
