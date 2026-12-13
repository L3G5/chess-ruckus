import type { Act } from '../choreography/duet'
import { accent, arc, beat, blink, emote, glove, hand, opposite, ramp, random } from '../choreography/motion'

// The pupil joins the second wave exactly, then takes over the whole show.
export const first=.193, copy=.305, dip=.411, pop=.49, sweep=.554, bow=.621, land=.795
export const inflate=(t:number)=>beat(t,.421,pop,.749,.889)
export const flourish=(t:number)=>accent(t,.419,pop,sweep)-accent(t,pop,sweep,.624)+
 .85*accent(t,sweep,.624,.69)-.76*accent(t,.624,.69,.756)+.45*accent(t,.69,.756,.823)
export const wrist=(t:number)=>-.259+.401*flourish(t)

export const royalWave:Act=['The understudy',({p,s,t,spec,victim})=>{
  const near=spec.cameraSide?(victim?opposite(spec.cameraSide):spec.cameraSide):s
  const far=opposite(near)
  const plush=spec.style==='festival'
  const photo=!!spec.photo
  const human=spec.style==='modern'||spec.style==='medieval'
  const size=random(spec.seed,4)
  const entrance=ramp(t,.007,.111)
  const turn=entrance*(victim?1:1-ramp(t,.696,.799))
  const left=accent(t,.123,first,.247)-accent(t,first,.247,copy)
  const together=accent(t,.247,copy,.361)-accent(t,copy,.361,.416)
  const tick=left+together
  const wind=accent(t,.361,dip,.482)
  const show=inflate(t)
  const big=flourish(t)
  p.aim=turn
  p.yaw=near*Math.PI/2*turn
  p.side=0
  p.left.compact=p.right.compact=true
  if(victim){
    // A wrist so delicate the shoulder hardly moves. Notice the pupil
    // first, then the size of the glove. Finish with a very deep curtsy.
    const teach=beat(t,.049,.146,.441,.542)
    const peek=beat(t,.25,.356,.422,.469)
    const flinch=accent(t,.458,.505,.563)
    const sink=ramp(t,.537,bow)
    const lower=ramp(t,.636,.744)
    const turnBack=ramp(t,.49,.566)
    p.scale=1-lower
    p.pitch=-.063*teach-.088*flinch+.269*sink
    p.roll=near*(.055*teach-.167*flinch-.052*sink)
    p.stretch=1+.057*teach+.071*flinch-.351*sink
    p.lift=.079*arc(t,.469,.55)
    p.yaw-=near*.276*turnBack
    p.headPitch=-.162*teach+.222*peek-.31*flinch+.372*sink
    p.headYaw=-near*(.525*peek+.534*turnBack)
    p.headRoll=near*(.142*teach-.208*peek-.231*flinch)
    p.lookX=-near*(.84*peek+.79*turnBack)
    p.lookY=-.61*peek+.72*flinch-.81*sink
    hand(p,near,teach,(plush?.207:.102)-.056*tick,.397+.017*tick,.028,-.21+.531*tick,'open',.171)
    hand(p,far,teach,-.179,-.041,.154,.871)
    if(plush)hand(p,far,accent(t,.451,.49,.534),.147,-.11,0)
    if(plush)hand(p,near,accent(t,.034,.089,.153),.179,.005,0)
    for(const side of [near,far]){
      hand(p,side,flinch,plush?.155:.032,.134,.019,-.417,'open',.109)
      hand(p,side,turnBack,plush?.105:.051,.028,-.044,-.957,'open')
    }
    blink(p,accent(t,.351,.374,.399)+sink)
    emote(p,'smug',teach)
    emote(p,'oops',peek)
    emote(p,'shock',flinch+turnBack)
  }else{
    const study=beat(t,.022,.108,.218,.303)
    const imitate=beat(t,.182,.27,.374,.425)
    const star=beat(t,.403,.479,.788,.945)
    const proud=beat(t,.458,.514,.835,.972)
    const skip=arc(t,.676,land)
    const foot=accent(t,.761,land,.87)
    p.advance=ramp(t,.676,land)
    p.pitch=.094*study-.048*imitate+.108*wind-.063*proud+.022*foot
    p.roll=near*(.079*study-.054*imitate+.067*wind-.096*proud+.106*big)
    p.stretch=1-.097*study+.074*imitate-.185*wind+.101*proud-.143*foot
    // Stand on tiptoe for the imitation when the front rank is full.
    const tiptoe=spec.crowded?(plush?.253:.097):0
    const bounce=spec.crowded&&plush?.376*arc(t,.418,.674):(.104+.43*tiptoe)*arc(t,.418,.565)
    p.lift=tiptoe*arc(t,.216,.401)+bounce+.131*skip
    p.headYaw=-near*(.802*study+.217*imitate+.337*wind-.13*proud)
    p.headPitch=-.329*study-.158*imitate+.306*wind-.239*proud
    p.headRoll=-near*(.216*study+.128*imitate-.166*wind+(.088+.119*size)*proud)
    p.lookX=-near*(.89*study+.54*imitate+.55*wind-.216*proud)
    p.lookY=.87*study-.75*wind+.493*proud
    hand(p,far,study,photo?.147:.011,photo?-.041:.021,.031,-.362)
    hand(p,near,study,-.023,-.064,-.032,-.183)
    hand(p,far,imitate,(photo?.192:plush?.158:.1)-.056*together,.396+.017*together,.035,-.21+.531*together,'open',.179)
    hand(p,near,imitate+star,photo?-.149:-.171,photo?-.121:-.047,.146,.857)
    hand(p,far,wind,.052,-.086,.043,-.59)
    hand(p,far,star,(plush?.281:human?.237:.23)+.037*big,.377-.018*big,.016,wrist(t),'open',.179)
    // A closed fist springs open on the pop. This reads as a second
    // wave on the promotion track too, where the foam costume stays off.
    const palm=glove(p,far)
    if(show>.018&&show<.79)palm.gesture='fist'
    palm.scale*=1-.367*ramp(show,0,.32)
    blink(p,wind+foot)
    emote(p,'oops',study)
    emote(p,'smile',imitate+star)
    emote(p,'smug',proud)
  }
  if(photo){
    p.headYaw*=human?.74:.57
    p.headPitch*=human?.54:plush?.23:.32
    p.headRoll*=.59
  }
}]
