import type {Act} from '../choreography/duet'
import {TAU,accent,arc,beat,blink,both,clamp,emote,hand,opposite,phase,ramp,random,wave} from '../choreography/motion'

export const setDown=.243,reverse=.277,touch=.395,press=.428,poise=.487
export const release=.609,gone=.679,again=.721,land=.795,bow=.91

// The cone slides in as the knight jumps. Its second customer is
// considerably heavier. Both bases follow its rim right down.
export const height=.594
export const closeIn=(t:number)=>ramp(t,.646,again)
export const stop=1.108
export function rubber(t:number){
  const dent=accent(t,touch,press,.474)
  return height*(1-.474*dent+.221*accent(t,press,poise,.569)+.089*accent(t,release,.661,again))*(1-ramp(t,again,land))
}

export const parking:Act=['Parallel parking',({p,s,t,spec,victim})=>{
  const near=spec.cameraSide?(victim?opposite(spec.cameraSide):spec.cameraSide):s
  const far=opposite(near)
  const angle=random(spec.seed,6),spring=random(spec.seed,3)
  const plush=spec.style==='festival',wood=!spec.style||spec.style==='court'
  const turn=ramp(t,.024,.141)
  p.left.compact=p.right.compact=true
  p.side=0
  p.aim=turn
  if(victim){
    // Check over one shoulder, then the other. A very polite reverse.
    const watch=beat(t,.055,.154,.187,.254)
    const back=beat(t,.145,.254,.351,.477)
    const dip=accent(t,.199,reverse,.312)
    const rise=arc(t,reverse,touch)
    const seat=accent(t,touch,press,.47)
    const ballet=ramp(t,press,poise)
    const spin=ramp(t,.499,.609)+.85*ramp(t,.609,.695)
    const salute=accent(t,.417,poise,.551)+.89*accent(t,.553,.613,.671)
    const jump=arc(t,release,.736)
    const out=ramp(t,release,gone)
    p.forward=-.073*beat(t,.089,.224,reverse,.379)-.211*out
    p.yaw=near*(.72*turn+2.249*back+.841*ballet-TAU*spin)
    p.headYaw=near*(.488*watch-1.094*back+.281*seat-.232*ballet+.473*wave(phase(t,.494,.612)))
    p.headPitch=.195*watch+.166*back-.19*rise+(plush&&spec.photo?-.057:.378)*seat-.283*salute
    p.headRoll=near*(.21*watch-.249*back+.197*seat+(.363+.118*angle)*salute)
    p.lookX=-near*clamp(.878*watch+.917*back+.678*seat-.544*salute,-1)
    p.lookY=clamp(-.229*watch-.788*back+.508*rise-.846*seat+.96*salute,-1)
    p.pitch=.09*watch-.11*dip-.141*rise
    p.roll=near*(.116*watch-.077*back)*(1-ramp(t,.313,touch))
    p.stretch=1+.054*watch-.214*dip+.184*rise-(plush&&spec.photo?.054:.189)*seat+.127*salute+.149*out
    p.lift=height*phase(t,reverse,touch)+(.564+.068*spring)*rise+(rubber(t)-height)
      +(.586+.095*spring)*jump
    p.scale=1-ramp(t,.616,gone)
    hand(p,near,watch,.103,wood&&spec.photo?-.081:.147,-.115,-.328,'open')
    hand(p,far,back,.146,.009,-.034,-.73,'open')
    hand(p,far,rise,.049,plush?.037:.184,-.048)
    hand(p,near,back,.029,-.027,.061,-1.192)
    both(p,seat,.104,-.137,-.044,-.526,'open')
    // One palm in the air and the other stretched out to the crowd.
    hand(p,near,ballet,.047,.031,-.054,-1.337,'open')
    hand(p,far,ballet,plush?.171:.145,.273,-.071,plush?.165:.384,'open')
    hand(p,near,salute,.069,.045,-.015,.113)
    hand(p,far,salute,.046,.263,.037,.21)
    if(wood&&spec.photo){
      // The cameo on a carved knight is carried at the side of
      // the muzzle. Sweep the wrist behind it before reaching up.
      hand(p,far,beat(t,.06,.136,.206,.252),.026,-.077,-.101)
      hand(p,far,beat(t,.403,.441,.669,.72),.112,-.108,-.181)
      p.headPitch-=.263*ballet
    }
    blink(p,Math.max(dip,seat))
    emote(p,'oops',watch+back)
    emote(p,'shock',rise+seat)
    emote(p,'smile',ballet)
  }else{
    const run=clamp(1-stop/Math.max(1,spec.distance))
    const present=beat(t,.047,.152,setDown,.307)
    const drop=accent(t,.164,setDown,.317)
    const direct=beat(t,setDown,.316,.401,.446)
    const signal=accent(t,.243,reverse,.32)+accent(t,.319,.357,touch)
    const warning=beat(t,.4,.473,.548,.599)
    const waveOff=wave(phase(t,.411,.583),2)
    const flinch=accent(t,.532,.588,.638)
    const prep=accent(t,.607,.641,.671)
    const leap=arc(t,.646,again)
    const follow=beat(t,.668,.743,.831,.898)
    const catchUp=ramp(t,.712,.855)
    const brake=accent(t,.75,land,.84)
    const courtesy=accent(t,.85,bow,.974)
    const freeze=accent(t,.907,.952,.992)
    // Nobody is more affronted by the dancing than the second dancer.
    p.advance=run*ramp(t,.027,.157)+(1-run)*closeIn(t)
    p.forward=-Math.max(0,stop-spec.distance)*beat(t,.026,.143,.646,again)
    p.aim*=1-ramp(t,.867,.998)
    p.yaw=near*(.218*direct+1.173*warning+.934*flinch+1.488*beat(t,.661,.737,.862,.991)-TAU*catchUp)
    p.pitch=-.066*direct-(plush?.075:.151)*warning+.108*prep+.274*courtesy-.092*freeze
    p.roll=near*(.062*signal-.127*flinch+.11*leap-.149*courtesy)
    p.headYaw=near*((spec.photo?.442:.963)*present+.351*direct-.104*signal+.137*warning+.47*flinch
      +.021*follow-.282*wave(phase(t,.728,.853))-.236*courtesy)
    p.headPitch=.153*present+.276*drop-.23*signal-.315*warning+.183*prep+.184*leap
      -.291*follow+.263*brake+.392*courtesy-.325*freeze
    p.headRoll=near*(-.152*present+.23*direct-.241*warning+.131*waveOff+.328*flinch
      +(.431+.107*angle)*follow-.323*courtesy+.169*freeze)
    p.lookX=-near*clamp(.83*present+.53*direct+.781*warning+.973*flinch-.549*follow-.722*freeze,-1)
    p.lookY=clamp(-.538*present-.331*drop+.582*direct+.899*warning-.792*leap+.726*follow-.631*courtesy+.788*freeze,-1)
    p.lift=(.09+.073*run)*arc(t,.027,.161)+height*phase(t,.646,again)+(.438+.061*spring)*leap
      +(t>again?rubber(t)-height:0)
    p.stretch=1+.084*present-.041*drop+.11*signal+.114*warning-.043*flinch-.124*prep
      +.092*leap-.25*brake+.092*follow-.112*courtesy+.12*freeze
    hand(p,near,present,.096,.288,.356,-.379)
    hand(p,near,accent(t,.022,.104,.16),.054,-.115,.089)
    if(!wood&&!plush)hand(p,near,beat(t,.004,.041,.073,.123),.025,.026,.067)
    hand(p,near,drop,-.061,-.095,-.015)
    hand(p,far,present,.027,-.021,-.078,-.634)
    hand(p,far,direct,.111,.206,.042,-.684,'open')
    hand(p,far,signal,.021,.134,.126,.538)
    hand(p,near,direct,.112,-.081,-.138,-.821,'point')
    both(p,warning,.157,.282,.033,-.324,'open',.098)
    hand(p,near,waveOff,.024,-.104,.044,-.474)
    hand(p,far,waveOff,-.026,.119,-.05,.481)
    hand(p,far,accent(t,.393,.428,.46),.119,-.049,-.084)
    both(p,flinch,.019,-.114,-.087,plush?-.287:-.532,'open')
    if(plush)hand(p,near,accent(t,.54,.566,.59),-.036,-.165,-.152,.122,undefined,-.13)
    both(p,prep,.019,.019,-.113)
    if(!wood&&!plush)both(p,beat(t,.596,.613,.691,.733),.031,-.021,-.016,-.87)
    hand(p,near,follow,.069,.082,-.066,-1.127,'open')
    if(plush)hand(p,near,brake,-.056,-.016,-.016,.344)
    hand(p,far,follow,.179,.513,-.052,.576,'open')
    hand(p,far,accent(t,.675,.703,.741)+accent(t,.83,.864,.891),.119,-.042,-.018)
    both(p,courtesy,.088,.038,-.129,-.734,'open')
    both(p,freeze,.064,.076,.019,-.313,'open')
    blink(p,Math.max(drop*.84,brake,courtesy))
    emote(p,'smug',present)
    emote(p,'angry',direct)
    emote(p,'scared',warning)
    emote(p,'oops',flinch+prep)
    emote(p,'shock',leap+follow)
    emote(p,'smug',courtesy)
    emote(p,'oops',freeze)
  }
  if(spec.photo){
    p.headPitch*=.58
    p.headRoll*=.57
    p.headYaw*=.73
  }
}]
