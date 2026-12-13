import type {Act} from '../choreography/duet'
import {accent,beat,blink,both,emote,hand,opposite,phase,ramp,random} from '../choreography/motion'

export const tower=.243, warn=.333, low=.461, kick=.515, slam=.581, cellar=.667
export const gone=.716, land=.749, found=.854

export const drawbridge:Act=['Drawbridge limbo',({p,s,spec,t,victim})=>{
  const near=spec.cameraSide?(victim?opposite(spec.cameraSide):spec.cameraSide):s
  const far=opposite(near)
  const wood=!spec.style||spec.style==='court',soft=spec.style==='festival'
  const photo=!!spec.photo
  const gusto=random(spec.seed,4),pride=random(spec.seed,5)
  const raise=ramp(t,.063,tower)
  const drop=ramp(t,slam,cellar)
  const duck=beat(t,.298,low,.523,.659)
  const hit=accent(t,.474,kick,.567)
  const shut=accent(t,.525,slam,.619)
  p.left.compact=p.right.compact=true
  p.side=0
  if(victim){
    // The toll keeper takes the rope and lets it out a little at a time.
    // A flick of the horse's toe sends the whole castle down to the cellar.
    const pay=beat(t,.094,.205,.31,.391)
    const shock=ramp(t,.507,.551)
    const sink=accent(t,.607,cellar,.696)
    p.aim=ramp(t,.032,.17)
    p.yaw=near*(.326*p.aim+.392*shock)
    p.pitch=p.roll=0
    p.stretch=1+.091*pay-.239*duck+.049*hit+.13*shut-.352*sink
    // Save the last two courses of masonry for the guard's challenge.
    const challenge=.36*ramp(t,.298,low)-.25*ramp(t,.506,.57)
    p.lift=(1.391+.022*pride+challenge)*raise*(1-drop)
    p.scale=1-.38*ramp(t,.596,cellar)-.62*ramp(t,cellar,gone)
    p.headPitch=(photo?.421:1)*(-.268*pay-.047*duck-.48*shock+.612*drop)
    p.headRoll=near*(.139*pay-.139*duck+(.231+.13*gusto)*shut)
    p.headYaw=near*(.637*p.aim-.176*pay+.044*shock)
    p.lookX=-near*(.785*raise-.66*drop)
    p.lookY=.527*pay-.753*duck+.69*shock-1.34*drop
    both(p,raise,.142,.093,.031,-.305)
    hand(p,near,pay,soft?.145:.104,.186,-.076,-.156,'point')
    hand(p,far,raise,.082,.019,.113,-.097)
    // The folded arms on both uniformed guards come apart one at a time.
    if(!wood&&!soft)hand(p,far,accent(t,.06,.108,.155),.024,.019,.064)
    both(p,duck,.013,-.152,.023,-.796)
    hand(p,far,beat(t,.139,.233,.52,.568),.041,.158,.031,.411)
    if(wood)hand(p,far,accent(t,.207,.231,tower),0,0,-.055)
    hand(p,far,duck,.027,.251,.037,.502)
    both(p,shock,.033,.399,-.317,.847,'open')
    hand(p,near,shut,.081,.128,-.016,-1.24)
    hand(p,far,shut,-.071,-.104,-.121,-.33)
    both(p,drop,-.055,-.108,-.086,-.769)
    if(soft)hand(p,far,drop,.034,-.041,-.044)
    blink(p,Math.max(shut,sink))
    emote(p,'smug',raise)
    emote(p,'angry',duck)
    emote(p,'shock',shock)
    emote(p,'oops',drop)
  }else{
    // Feet first. The backbend keeps deepening after the hands appear
    // to have cleared the bridge. One last clink with the shiny shoe.
    const bow=accent(t,.002,.082,.171)
    const leap=phase(t,.088,.269)
    const fall=phase(t,.624,land)
    const high=beat(t,.124,.255,.318,.42)
    const check=accent(t,.213,warn,.388)
    const spring=accent(t,.58,.649,.718)
    const stop=accent(t,.696,land,.814)
    const hold=beat(t,.565,.704,.89,.964)
    const show=accent(t,.741,found,.94)
    p.advance=.229*ramp(t,.128,.329)+.25*ramp(t,.321,.512)+.521*ramp(t,.599,land)
    p.lift=(1-(1-leap)**2)*(1.362+.044*gusto+.078*high-.117*duck+.197*hit+.158*spring)*(1-fall**3.25)
    p.aim=beat(t,.052,.182,.879,.998)
    p.yaw=near*(.272*high+.276*duck+1.374*hold)
    p.pitch=-.081*bow+.203*high-.241*check-1.23*duck-.248*hit+.213*spring
    p.roll=near*(.137*high-.123*check)
    p.stretch=1-.139*bow+.088*high-.173*duck+.10*shut+.078*spring-.148*stop+.104*show
    p.headPitch=(photo?.49:1)*(.153*high-.178*check+.662*duck+.235*hit+.536*spring+.122*hold-.21*show)
    p.headYaw=near*(.432*high+.526*duck-.202*hold+.48*show)
    p.headRoll=near*(.141*check+.093*hit-(.167+.201*pride)*show)
    p.lookX=-near*(.438*high+.78*duck-.943*show)
    p.lookY=.734*high-.189*duck-.736*spring-.324*hold+1.027*show
    both(p,high,.081,.164,.071,-.771,'open')
    hand(p,near,check,.085,.174,.018,.778)
    if(wood&&photo)both(p,beat(t,.093,.146,.342,.418),.112,-.183,-.293)
    both(p,duck,.153,-.259,-.073,-1.136,'open')
    hand(p,near,hit,.009,.107,.113,.648)
    hand(p,far,hit,.034,.148,-.074,-.352)
    hand(p,near,hold,.101,.145,.083,-.881)
    // The carved horse wears a portrait on one cheek. Catch the key outside it.
    if(wood&&photo)hand(p,near,hold,.067,-.052,-.198)
    hand(p,near,show,.057,.176,-.067,.519)
    hand(p,far,hold,.037,-.031,-.042,-.481)
    hand(p,far,show,.087,.091,-.03,-.596,'open')
    blink(p,Math.max(bow,hit,stop))
    emote(p,'smile',high)
    emote(p,'scared',check)
    emote(p,'angry',duck)
    emote(p,'smug',shut+spring)
    emote(p,'oops',hold)
    emote(p,'smile',show)
  }
}]
