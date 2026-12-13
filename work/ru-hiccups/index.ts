import type { Act } from '../choreography/duet'
import type { Pose, Side } from '../choreography/model'
import { accent, arc, beat, blink, both, emote, hand, opposite, ramp, random } from '../choreography/motion'

// The same little spasm travels from one actor to the other. A breath
// catches, the whole base leaves the board and the head follows it down.
function hic(p:Pose, near:Side, dt:number, height:number) {
  const air=arc(dt,-.012,.033)
  const tuck=accent(dt,-.029,-.012,.004)
  const pop=accent(dt,-.013,.006,.033)
  const land=accent(dt,.016,.033,.043)
  p.lift+=height*air
  p.stretch+=-.097*tuck+.165*pop-.082*land
  p.pitch+=.053*tuck-.102*pop+.091*land
  p.headPitch+=.192*tuck-.243*pop+.221*land
  p.headRoll+=near*.225*pop
  both(p,pop,.098,.108,-.051,-1.319,'open')
  blink(p,beat(dt,-.018,0,.012,.031))
  emote(p,'oops',tuck+pop+land)
}

export const hiccups:Act=['Loose lips', ({p,s,t,spec,victim})=>{
  const near=spec.cameraSide ? (victim?opposite(spec.cameraSide):spec.cameraSide) : s
  const far=opposite(near)
  const wood=spec.style==='court'
  const plush=spec.style==='festival'
  const busy=spec.crowded!==false
  const tight=plush&&busy
  const mounted=spec.photo&&(plush||wood)
  const jump=.122+.031*random(spec.seed,3)
  const high=.038*random(spec.seed,1)
  p.stretch=1
  if(busy)p.left.compact=p.right.compact=true

  if(victim){
    const listen=beat(t,.243,.329,.413,.514)
    const lean=accent(t,.328,.443,.503)
    const duck=accent(t,.494,.511,.541)
    const flee=ramp(t,.505,.563)
    const turnOut=beat(t,.061,.17,.246,.336)
    const peep=ramp(t,.584,.642)
    p.aim=ramp(t,.018,.18)
    p.yaw=near*.964*turnOut
    p.pitch=(tight?-.043:.052)*lean
    p.headYaw=near*(.347*p.aim-.245*listen+.244*flee+(plush?.281:.703)*peep-.172*turnOut)
    p.headPitch=.094*listen+.198*lean+.222*duck-.173*flee+.514*peep
    p.headRoll=near*(.229*listen-.221*lean)
    p.lookX=near*(.417*p.aim-.79*listen)
    p.lookY=.18*listen+.77*flee
    p.stretch-=.159*duck
    if(mounted)p.headYaw*=.41
    hand(p,near,listen,-.071,-.048,.126,.28)
    hand(p,far,lean,.041,-.091,.003,-.417,wood&&spec.photo?'fist':'open')
    emote(p,'smile',listen)
    hic(p,near,t-.216,jump)
    emote(p,'shock',ramp(t,.499,.509))

    // Keep the knight's centre on a parabola while the feet turn over
    // the head. The neighbouring crowns get a higher arc on a full board.
    const flight=arc(t,.512,.781)
    const flip=ramp(t,.519,.66)
    p.pitch-=3.412*flip+.247*ramp(t,.651,.766)
    const turn=wood?p.pitch-.08*Math.sin(p.pitch):p.pitch
    const cos=Math.cos(turn)
    p.scale=1-ramp(t,.65,.761)
    p.side=near*(busy?.116:.183)*flight
    p.forward=(busy?-.013:-.211)*flight-.496*Math.sin(turn)*p.scale*ramp(t,.519,.548)-.396*ramp(t,.649,.745)
    if(t>.512) {
      // finish() adds clearance below an inverted figure.
      p.sole=0
      p.lift=((busy?.938:.744)+high)*flight+(.496*(1-cos)-1.04*Math.max(0,-cos))*p.scale
    }
    // Bring the face into the gap between ranks at the top of the tip.
    if(busy)p.forward+=(tight?.397:.445)*accent(t,.577,.643,.738)
    if(tight)p.forward-=.054*accent(t,.532,.567,.602)
    const reach=accent(t,.541,.603,.704)
    hand(p,near,flee,plush?.158:.098,plush?-.046:.013,.166,-1.195,'open')
    hand(p,near,reach,.053,.074,.076,-.106)
    hand(p,far,flee,.112,.278,.106,-.523,'open')
    hand(p,far,reach,.03,.132,-.049,.16)
    if(wood&&spec.photo) {
      // The brass portrait ring projects beyond the carved muzzle.
      both(p,beat(t,.165,.202,.242,.289),-.018,busy?-.074:-.136,-.03)
      hand(p,far,listen,.021,-.045,-.092)
      hand(p,near,listen,.093,-.061,-.132)
      both(p,beat(t,.41,.465,.531,.62),.089,-.041,-.096)
      hand(p,far,flee,.005,0,-.161)
      hand(p,near,flee,.013,-.046,-.121)
    }
    return
  }

  // Two increasingly small steps. Gather the hands, then burst open.
  const watch=accent(t,.117,.236,.354)
  const creep=beat(t,.225,.347,.411,.499)
  const wind=accent(t,.392,.454,.499)
  const boo=beat(t,.449,.5,.516,.624)
  const check=accent(t,.534,.627,.749)
  const enter=arc(t,.656,.795)
  const clamp=beat(t,.849,.875,.929,.993)
  const silence=accent(t,.875,.918,.98)
  const gap=(plush?1.05:.978)+(spec.photo?(plush?.126:.051):0)+high*.5
  const line=1-gap/Math.max(1.4,spec.distance)
  const glide=.67*ramp(t,.091,.289)+.33*ramp(t,.283,.416)
  p.advance=line*glide+(1-line)*ramp(t,.656,.795)
  p.lift=.036*arc(t,.091,.289)+.021*arc(t,.283,.416)+.142*boo+(busy?.133:.071)*enter
  p.aim=beat(t,.054,.268,busy?.693:.609,.777)
  p.side=near*((busy?.009:.061)*watch+(tight?.031:0)*check)
  p.stretch+=-.149*creep-.126*wind+.146*boo-.05*check
  p.yaw=near*(.158*creep+.865*boo)
  p.pitch=(tight?.013:.093)*watch+(tight?.016:.154)*creep-.102*wind+.114*boo-.148*check+(tight?.133:.048)*enter
  p.headYaw=near*(.159*watch+.279*creep-.45*boo+.25*check)
  p.headPitch=.112*watch-.161*creep+.134*wind+.176*boo-.42*check+.044*silence
  p.headRoll=near*(.235*watch-.193*wind+.175*check-.141*clamp)
  p.lookX=near*(-.674*creep-.781*boo-.622*silence)
  p.lookY=.758*check-.262*clamp
  if(mounted) {
    p.headYaw*=.41
    p.headPitch-=.181*boo
    if(wood){
      hand(p,near,accent(t,.438,.471,.495),.088,-.069,-.041)
      hand(p,far,accent(t,.447,.472,.499),.01,-.078,-.041)
    }
  }
  if(busy&&(plush||wood)) {
    // Turn out to keep the far hand clear of the next spectator.
    const spread=beat(t,.445,.478,.568,.604)
    p.side+=near*(tight?.053:.054)*spread
    p.yaw+=near*.214*spread
    if(tight){
      p.roll-=near*(.135*beat(t,.648,.693,.727,.755)+.044*creep)
      p.yaw+=near*.271*accent(t,.639,.687,.728)
    }
  }
  blink(p,wind)
  emote(p,'smug',watch+creep+wind)
  emote(p,'angry',boo)
  emote(p,'smile',check+enter)
  hand(p,near,creep,-.092,mounted?.033:.131,.165,.345)
  hand(p,far,creep,-.08,.04,.153,.122)
  both(p,wind,-.069,-.079,.047,.211)
  both(p,boo,busy?.139:.259,.397+high,.068,-.685,'open',.108)
  if(busy){
    hand(p,far,check,-.126,-.031,.146,.189)
    hand(p,far,4*boo*(1-boo),-.025,-.126,-.058)
  } else hand(p,far,check,.033,.116,.114,-.723,'open')
  hand(p,near,check,-.061,-.027,.149,.46)
  if(tight) hand(p,near,accent(t,.66,.717,.763),-.093,-.034,.093,.345)

  // His cure worked. A moment of perfect composure, then the same jump.
  hic(p,near,t-.833,jump)
  // The fantasy portrait sits just over the scarf. Clear the raised
  // collar on the intake, then bring the palm round the cheek.
  if(plush&&spec.photo&&p.headPitch>0)p.headPitch*=.1
  const open=4*clamp*(1-clamp)
  // The medieval beard needs slightly more depth under the board camera.
  const chin=busy&&spec.style==='medieval'?.276:.26
  const lip=wood?(spec.photo?.418:.279):plush?(spec.photo?.499:.399):(spec.photo?.319:chin)
  hand(p,near,open,.021,-.062,.177)
  hand(p,near,clamp,wood||plush?-.226:-.189,wood?.295:plush?.253:.332,lip-.1,1.42,'open',wood?.272:.212)
  hand(p,far,clamp,-.115,.015,.183,.395)
  emote(p,'shock',clamp)
}]
