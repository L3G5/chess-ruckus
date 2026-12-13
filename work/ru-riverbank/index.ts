import type { Act } from '../choreography/duet'
import { accent, arc, beat, blink, both, emote, hand, opposite, ramp, random, TAU } from '../choreography/motion'

export const cast=.244, grab=.394, haul=.474, first=.537, second=.618, land=.795
export const pull=(t:number)=>accent(t,.424,haul,.561)
export const flop=(t:number)=>accent(t,.468,first,.578)-.73*accent(t,.578,second,.671)
export const crank=(t:number)=>TAU*(.41*ramp(t,.219,.337)+1.32*ramp(t,.392,.536)+.77*ramp(t,.537,.636))

export const riverbank:Act=['Fishing for compliments',({p,s,spec,t,victim})=>{
  const near=spec.cameraSide?(victim?opposite(spec.cameraSide):spec.cameraSide):s
  const far=opposite(near)
  const photo=!!spec.photo
  const extra=photo&&(!spec.style||spec.style==='festival'||spec.style==='court')
  const plush=spec.style==='festival'
  const mood=random(spec.seed,4)
  const turn=ramp(t,.011,.143)
  const wind=accent(t,.056,.16,cast)
  const drop=accent(t,.147,cast,.338)
  const study=beat(t,.118,.252,.408,.458)
  const bite=accent(t,.35,grab,.453)
  const tug=pull(t)
  const splash=flop(t)
  const dangling=beat(t,.438,.509,.644,.707)
  p.left.compact=p.right.compact=true
  p.aim=turn
  p.side=0
  if(victim){
    // Try to take the little goldfish home. Hang on to it, even
    // when the other end of the line goes up and the floor doesn't.
    const reach=ramp(t,.233,grab)
    const protest=ramp(t,.467,.537)
    const wave=accent(t,.494,.535,.572)+accent(t,.575,.617,.655)
    const vanish=ramp(t,.636,.739)
    p.scale=1-vanish
    p.stretch=1-.125*bite+.137*tug-.053*splash
    p.lift=.431*arc(t,.439,.689)+.095*arc(t,.581,.664)
    p.pitch=.047*study-.106*tug-.125*splash
    p.roll=near*(.049*drop-.061*bite-.396*splash)
    p.yaw=near*(.356*turn+.871*protest)
    p.headPitch=-.266*drop+.215*bite-.305*tug-.242*splash
    p.headRoll=near*(.214*study-.311*splash)
    p.headYaw=near*(.394*turn-.112*protest)
    p.lookX=near*(-.48*study-.27*tug+.51*protest)
    p.lookY=.72*drop-.431*bite+.72*tug+.245*protest
    hand(p,far,reach,-.094,.033,extra?.478:.423,-.226)
    hand(p,far,dangling,.298,.069,extra?-.38:-.325)
    hand(p,far,splash,-.036,-.114,.013)
    hand(p,far,study*(1-reach),.012,.123,.075,-.177,'open')
    hand(p,near,study,.012,-.02,-.115,-.653)
    hand(p,near,accent(t,.46,.49,.536),extra?.112:.068,-.036,-.044)
    hand(p,near,protest,.151,plush?.21:.26,-.078,-.782,'open',.16)
    hand(p,near,wave,.022,.063,-.092,.748)
    blink(p,bite)
    emote(p,'smile',study)
    emote(p,'shock',tug)
    emote(p,'scared',protest)
  }else{
    // Brace against the line. Look into the camera during the
    // verdict, then show how long the catch was by the time we landed.
    const distance=Math.max(spec.distance,.01)
    const stop=Math.max(0,1-1.94/distance)
    const cross=ramp(t,.666,land)
    const jump=arc(t,.666,land)
    const landing=accent(t,.739,land,.869)
    const move=ramp(t,.024,.25)
    const hold=beat(t,.003,.127,.655,.735)
    const address=beat(t,.515,.591,.657,.724)
    const boast=beat(t,spec.crowded?.751:.706,.795,.865,.984)
    const exaggerate=beat(t,.787,.843,.89,.969)
    p.advance=stop*move+(1-stop)*cross
    p.forward=-Math.max(0,1.94-distance)*beat(t,.009,.159,.666,land)
    p.aim*=1-ramp(t,spec.crowded?.742:.655,spec.crowded?.821:.78)
    p.lift=.069*arc(t,.024,.25)+(spec.crowded?(plush?.526:.356):.169)*jump
    p.pitch=-.081*wind+.087*drop+.06*bite-.189*tug-.039*dangling+.054*landing-.075*boast
    p.roll=near*(.049*wind-.034*drop-.06*tug+.061*boast)
    p.stretch=1-.118*wind-.08*drop-.136*bite+.078*tug-.137*landing+.055*boast+.082*exaggerate
    p.headYaw=near*((extra?.998:.585)*hold+(extra?.26:.513)*address-.056*wind-.174*boast)
    p.headPitch=-.149*wind+.344*study-.321*tug-.13*splash-.152*boast
    p.headRoll=near*(.163*drop-.108*tug-.202*address+(.114+.16*mood)*boast)
    p.lookX=-near*(.841*study+.725*tug-.161*address)
    p.lookY=.434*wind-.828*study+.752*tug+.346*splash+.28*boast
    hand(p,near,hold,-.179,.043,extra?.352:.283,-.326)
    hand(p,near,wind,.021,.093,.032,.173)
    hand(p,near,drop,.004,-.049,.022,-.297)
    hand(p,near,tug,.013,.113,.027,.223)
    hand(p,near,dangling,.009,.042,.014)
    const reel=crank(t)
    hand(p,far,hold,-.221,.114+.077*Math.sin(reel),(extra?.54:.467)+.076*Math.cos(reel),-1.044)
    hand(p,far,wind,-.021,.093,.032)
    hand(p,far,drop,-.004,-.049,.022)
    hand(p,far,tug,-.013,.068,.066)
    hand(p,far,dangling,-.009,.037,.014)
    hand(p,far,address,.271,.124,-.276,.312,'open',.212)
    if(plush&&spec.crowded){
      both(p,beat(t,.686,.722,.752,.781),-.117,-.054,.088)
    }else both(p,accent(t,.68,.741,.787),.12,-.069,.027)
    if(extra&&!spec.crowded)both(p,accent(t,.722,.754,.79),.068,-.076,.026)
    both(p,boast,extra?.112:.064,.163,.117,-.132,'open',.169)
    both(p,exaggerate,spec.crowded?(extra?.107:.149):.205,.031,-.081,-.347)
    if(plush&&spec.crowded)hand(p,far,beat(t,.795,.81,.894,.969),-.049,.005,-.016)
    blink(p,wind+landing)
    emote(p,'smile',study)
    emote(p,'shock',tug+dangling)
    emote(p,'smug',address+boast)
  }
  if(photo){
    p.headPitch*=.31
    p.headRoll*=.63
  }
}]
