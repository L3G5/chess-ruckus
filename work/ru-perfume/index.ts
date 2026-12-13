import type { Act } from '../choreography/duet'
import { accent, arc, beat, blink, both, emote, hand, opposite, ramp, random } from '../choreography/motion'

export const sample=.317, refill=.389, squeeze=.439, swoon=.5, first=.58, second=.655, land=.864
export const pressure=(t:number)=>.56*accent(t,.264,sample,.369)+beat(t,.401,squeeze,.489,.554)

export const perfume:Act=['Eau de stable',({p,s,t,spec,victim})=>{
  const near=spec.cameraSide?(victim?opposite(spec.cameraSide):spec.cameraSide):s
  const far=opposite(near)
  const plush=spec.style==='festival',wood=spec.style==='court'
  const photo=!!spec.photo
  const big=plush||wood
  const close=spec.crowded&&spec.distance<1.2
  const flourish=random(spec.seed,4)
  const entrance=ramp(t,.012,.151)
  const bow=accent(t,.126,.249,.34)
  const puff=pressure(t)
  const sniff=accent(t,.285,.347,refill)
  const fan=accent(t,.33,refill,.457)
  const spray=beat(t,.4,.458,.5,.575)
  const tip=accent(t,.441,swoon,.576)
  p.side=0
  p.aim=entrance
  p.left.compact=p.right.compact=true
  if(victim){
    // Sniff politely. Both hands say "enough". The queen thinks
    // it's a request for seconds. Faint, then run for fresh air.
    const flee=ramp(t,.525,.635)
    const lean=accent(t,.524,first,.62)-accent(t,.62,second,.727)
    const run=beat(t,.537,.581,.684,.737)
    const caught=accent(t,.602,second,.749)
    const faint=beat(t,.474,.507,.528,.587)
    const exit=ramp(t,.643,.749)
    const look=beat(t,.137,.239,.5,.574)
    const airborne=arc(t,.535,.617)+.83*arc(t,.617,.696)
    p.scale=1-exit
    p.forward=-(close?.071:spec.crowded?0:.102)*look+(spec.crowded?(close?-.023:.056):-.271)*flee
    p.lift=.072*arc(t,.325,.405)+.115*arc(t,.429,.534)+.216*airborne
    p.pitch=(close?-.12:photo&&plush?-.079:.074)*bow-.161*sniff-(spec.crowded?.247:.524)*tip+(spec.crowded?-.01:.174)*run-(spec.crowded?.18:.49)*caught
    p.yaw=near*(.223*entrance+.135*fan+2.486*flee)
    p.roll=near*(-.058*bow+.073*fan-.144*tip+.087*lean)
    p.stretch=1-.079*bow+.137*sniff-.102*fan+.116*spray-.183*faint+.096*lean
    p.headYaw=near*((photo&&plush?.65:.343)*look+.246*fan+.321*spray-.501*flee+.213*caught)
    if(wood&&photo){
      // The archival horse portrait already counterturns in its mask.
      p.aim=0
      p.pitch*=.479
      p.yaw=near*(-.254*look+.941*flee)
      p.headYaw=near*(.124*fan-.073*flee)
    }
    p.headPitch=.184*bow-.361*sniff+.152*fan-.382*spray+.518*faint-.246*run+.433*caught
    p.headRoll=near*(.16*sniff-.219*fan+(.32+.21*flourish)*faint-.159*lean)
    p.lookX=near*(-.62*look+.282*fan-.213*run)
    p.lookY=-.431*bow+.508*sniff+.663*spray-.25*run+.537*caught
    both(p,bow,-.032,.04,.127,-.412)
    const wave=beat(t,.293,.358,.469,.549)
    const flap=accent(t,.321,.367,.411)-accent(t,.411,.438,.485)
    for(const h of [near,far]){
      const k=h===near?1:-1
      const reach=big&&photo?.034:.14
      hand(p,h,wave,(big?.068:.054)+k*.036*flap,reach+k*.084*flap,
        (big&&photo?.089:.14)+k*.082*flap,-.819+k*.461*flap,'open',.103)
      hand(p,h,faint,spec.crowded?.024:.108,(big?k*.081-.116:k*.122-.071),
        spec.crowded?-.041:-.177,big?-.796:k*.569-.459,'open')
      hand(p,h,run,.039,k*lean*.061+(big?-.032:.076),.203*lean*k,big?-.739-.314*k*lean:-.72*k*lean,'open')
    }
    if(!big)both(p,caught,.061,.157,.038,-.476,'open')
    if(big){
      hand(p,near,beat(t,.274,.312,.424,.495),.004,-.055,-.212,-.219)
      if(photo)hand(p,near,ramp(t,.633,.7),.038,-.137,-.162,-.31)
      if(close)hand(p,far,beat(t,.524,.589,.647,.696),-.086,-.13,.031,-.019)
      if(photo&&wood){
        hand(p,far,beat(t,.284,.308,.331,.358),-.018,-.126,-.13,-.179)
        hand(p,far,ramp(t,.648,.7),.019,-.123,-.142,-.287)
      }
      if(plush&&spec.crowded)hand(p,far,fan,-.062,-.041,-.073)
    }
    blink(p,sniff+faint)
    emote(p,'smile',bow)
    emote(p,'oops',sniff+fan)
    emote(p,'shock',spray+faint)
    emote(p,'scared',run)
    emote(p,'shock',caught)
  }else{
    // Give a tiny sample and wind up at the sight of those two
    // outstretched hands. Inspect the tester as the client bolts.
    const hold=beat(t,.027,.164,.652,.735)
    const ready=accent(t,.328,refill,squeeze)
    const inspect=beat(t,.517,.593,.642,.725)
    const pass=ramp(t,.675,land)
    const stop=accent(t,.773,land,.961)
    const pleased=beat(t,spec.crowded?.801:.714,.856,.885,.997)
    const distance=Math.max(spec.distance,.01)
    const gap=close?1.279:spec.crowded&&distance<1.9?1.662:1.949
    const mark=Math.max(0,1-gap/distance)
    p.advance=mark*ramp(t,.026,.249)+(1-mark)*pass
    p.forward=-Math.max(0,gap-distance)*beat(t,.019,.214,.675,land)
    p.aim*=1-ramp(t,.71,.862)
    p.lift=.09*arc(t,.042,.245)+(spec.crowded?(plush?.538:.331):.168)*arc(t,.675,land)
    p.pitch=-.073*hold-.049*ready+.074*puff+.067*inspect-.091*pleased*(1-stop)
    p.yaw=near*(.109*hold-.041*puff+.023*inspect)
    p.roll=near*(-.056*bow+.055*ready-.043*spray+.061*inspect)
    p.stretch=1-.083*bow+.067*ready-.079*puff+.053*tip-.051*inspect-.127*stop
    p.headYaw=near*((big&&photo?1.157:.83)*hold-.063*bow+.207*inspect-.166*pleased)
    p.headPitch=.194*bow-.139*ready+.105*puff+.426*inspect-.218*pleased
    p.headRoll=near*(.094*bow-.182*ready+.362*inspect-.184*pleased)
    p.lookX=near*(-.814*hold+.344*inspect-.329*pleased)
    p.lookY=-.472*bow+.461*sniff-.62*inspect+.54*pleased
    const reach=plush?.378:wood?.342:.31
    hand(p,far,hold,-.134,.269,reach,-.185)
    hand(p,far,puff,.012,-.023,.023,-.104)
    hand(p,far,ready,.014,.048,.019,.12)
    hand(p,far,inspect,.03,-.076,close?-.088:-.011)
    hand(p,near,hold,photo&&big?.108:.055,.024,.143,-.292)
    hand(p,near,puff,.019,-.025,.044,-.187)
    hand(p,near,ready,.019,.027,.017,.171)
    hand(p,near,inspect,.027,-.031,.023,-.173)
    both(p,pleased,.041,plush?.027:.077,.101,-.547,'open')
    hand(p,near,pleased,plush?.052:.024,plush?.067:.117,.019,-.316,'open')
    if(plush){
      hand(p,far,accent(t,.026,.087,.166),.036,-.068,.071)
      both(p,beat(t,.649,.687,.723,.788),.067,-.11,.027)
      if(spec.crowded)both(p,accent(t,.746,.821,.86),.053,-.061,.023)
      else both(p,accent(t,.731,.801,.86),.067,-.074,.033)
      both(p,accent(t,.883,.938,.995),.047,-.071,.061)
    }
    blink(p,sniff+stop)
    emote(p,'smile',hold)
    emote(p,'smug',ready+spray+pleased)
    emote(p,'oops',inspect)
  }
  if(photo){
    p.headPitch*=.39
    p.headRoll*=.54
  }
}]
