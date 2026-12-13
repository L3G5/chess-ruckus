import type { Act } from '../choreography/duet'
import type { Pose, Side } from '../choreography/model'
import { accent, arc, beat, blink, clamp, emote, finish, hand, opposite, ramp, random } from '../choreography/motion'
import { duckAt, encore, gap, land, latch, light, peekAt, pull, reply, shade, sidestep, spring, stepAt, top, wave } from './marks'

// Move the fist with the stopper even when the rook leans or the
// victim's feet leave the board. Invert the torso transform in YXZ order.
function grip(p:Pose,near:Side,t:number,wood:boolean,plush:boolean,retreat:number){
  const reach=beat(t,.06,latch,.681,.721)
  if(!reach)return
  const at=pull(t)
  const scale=Math.max(.8,p.scale)
  const h=1+(p.stretch-1)*(wood?.68:plush?1:.73)
  const x=(near*at.x-p.side)/scale
  const y=(at.y-finish({...p},'r').lift)/scale
  const z=(at.z-(p.forward??0)-retreat)/scale
  const pitch=wood?p.pitch-.08*Math.sin(p.pitch):p.pitch
  const roll=wood?p.roll-.08*Math.sin(p.roll):p.roll
  const across=x*Math.cos(p.yaw)-z*Math.sin(p.yaw)
  const along=x*Math.sin(p.yaw)+z*Math.cos(p.yaw)
  const up=y*Math.cos(pitch)+along*Math.sin(pitch)
  hand(p,near,reach,
    near*(across*Math.cos(roll)+up*Math.sin(roll))*Math.sqrt(h)-(wood?.307:plush?.3:.31),
    (up*Math.cos(roll)-across*Math.sin(roll))/h-(plush?.381:.37),
    (along*Math.cos(pitch)-y*Math.sin(pitch))*Math.sqrt(h)-(plush?.097:.1),
    -1.27,'fist')
}

export const blind:Act=['Panic room',({p,t,s,spec,victim})=>{
  const near=spec.cameraSide?(victim?opposite(spec.cameraSide):spec.cameraSide):s
  const far=opposite(near)
  const wood=!spec.style||spec.style==='court'
  const plush=spec.style==='festival'
  const human=!wood&&!plush
  const flair=random(spec.seed,4)
  const walk=ramp(t,.018,.174)
  const retreat=Math.max(0,(gap-spec.distance)/2)*walk
  const {knock,tug,kick,drop}=shade(t)
  p.left.compact=p.right.compact=true
  if(victim){
    // The rook keeps one hand on the pull while the other objects.
    const reach=beat(t,.072,latch,.254,.347)
    const doubt=beat(t,.343,.43,.49,.549)
    const point=beat(t,.432,.507,.565,.623)
    const zip=ramp(t,spring,top)
    const out=ramp(t,.67,.754)
    const fly=beat(t,.606,.661,.721,.762)
    p.aim=walk
    p.scale=1-out
    p.forward=-retreat+.045*reach-.028*doubt
    p.yaw=near*(-.083*reach+.122*drop+.104*doubt+.71*point-.153*fly+.483*out)
    p.pitch=.056*reach+.067*knock-.078*doubt+.071*point+.059*tug-.085*fly
    p.roll=near*(-.037*reach+.056*doubt+.145*fly)
    p.lift=.044*arc(t,.064,.174)+.493*zip+.132*ramp(t,top,.751)
    p.stretch=1+.102*reach-.079*knock-.053*point-.091*tug+.132*fly
    p.headYaw=near*(-.146*reach+.118*drop+.286*doubt+(wood&&spec.photo?.362:-.412)*point+.302*fly)
    p.headPitch=-.295*reach+.067*knock-.331*doubt-.195*point+.21*tug+.334*fly
    if(wood&&spec.photo)p.headPitch-=.48*accent(t,.416,.461,.5)+1.31*accent(t,.541,.595,.64)
    p.headRoll=near*(.121*knock+(.207+.088*flair)*doubt-.206*point+.132*fly)
    p.lookX=near*(.62*reach+.5*doubt-.742*point-.58*fly)
    p.lookY=.771*reach-.655*knock+.81*doubt+.739*point-.94*fly
    grip(p,near,t,wood,plush,retreat)
    hand(p,far,reach,.052,-.068,-.123,-.49)
    hand(p,far,doubt*(1-point),.061,-.029,-.113,-.157)
    hand(p,far,point,plush?.091:.082,.318,.119,-.735,'point',.088)
    hand(p,far,accent(t,.553,.596,.621),.11,-.106,-.026)
    hand(p,near,accent(t,.078,.133,.189)+accent(t,.682,.71,.739),plush?.12:.091,-.034,-.043)
    hand(p,far,fly,.097,plush?-.048:.049,-.107,-.917,'open')
    blink(p,Math.max(knock,tug))
    emote(p,'smile',reach)
    emote(p,'smug',knock)
    emote(p,'oops',doubt)
    emote(p,'angry',point)
    emote(p,'shock',fly)
  }else{
    // One public duty he cannot resist. Catch the wrist below the
    // blind, then let one last, much smaller greeting slip through.
    const peek=peekAt(t)
    const duck=duckAt(t)
    const turn=beat(t,.289,.406,.748,.89)
    const salute=beat(t,.359,.434,.523,.596)
    const wave1=accent(t,.41,wave,.475)
    const wave2=accent(t,.471,reply,.53)
    const stop=beat(t,.514,.577,.633,.699)
    const again=beat(t,.668,.712,.746,.828)
    const twitch=accent(t,.706,encore,.747)
    const step=ramp(t,stepAt,land)
    const start=accent(t,.012,.059,.115)
    const thud=accent(t,.748,.804,.877)
    const reset=accent(t,.791,.873,.963)
    p.advance=clamp(1-gap/Math.max(1,spec.distance))*walk*(1-step)+step
    p.aim=beat(t,.017,.141,.803,.942)
    p.forward=-retreat*(1-step)
    p.side=-near*sidestep(t)
    p.roll=near*(.123*peek-.032*kick)
    p.yaw=near*(.456*peek+1.298*turn+.15*reset)
    p.pitch=-.036*peek-.038*duck-.047*kick+.053*thud-(plush?.115:0)*arc(t,stepAt,land)
    p.lift=.067*arc(t,.059,.174)+.172*arc(t,stepAt,land)
    p.stretch=1-.089*start+.057*peek-(plush?.156:.202)*duck-.088*knock+.038*salute-.047*stop+.05*kick-.113*thud
    p.headYaw=near*(.544*peek-.55*duck+.638*salute-.682*stop-.316*kick+.276*again+.425*reset)
    p.headPitch=-.092*peek+.147*knock-.171*salute+.257*stop-.282*kick-.037*again+.11*reset
    p.headRoll=near*(.223*peek+.196*knock-(.117+.09*flair)*salute+.178*stop-.168*kick+.264*reset)
    p.lookX=near*(-.681*peek-.748*duck+.687*salute-.867*stop-.79*kick+.805*again)
    p.lookY=.617*peek-.731*knock+.34*salute-.641*stop+.836*kick-.84*reset
    if(plush)hand(p,far,accent(t,.052,.09,.129),.024,-.025,-.009)
    hand(p,far,peek,plush?.035:.057,plush?.044:.133,plush?.014:.067,-.405,'open')
    hand(p,near,peek,.014,-.091,-.127,-.16)
    hand(p,near,duck,human?.049:-.049,human?-.107:-.025,human?-.129:-.038,human?-.765:-.132)
    hand(p,far,accent(t,.357,.39,.426),.078,-.036,-.019)
    if(spec.crowded)hand(p,far,salute,.026,.211,-.096)
    hand(p,far,salute,.241+.09*wave1-.059*wave2,human?.67:.775,.061,
      -.56+1.206*wave1+.928*wave2,'open',.173)
    hand(p,far,stop,.139,.361,.135,-.162,'fist')
    hand(p,near,stop,wood?-.757:human?-.766:-.693,human?.269:.159,human?.207:.174,.794,'fist')
    if(human)hand(p,near,accent(t,.625,.654,.689),.011,-.042,-.011)
    if(plush){
      const pass=accent(t,.515,.544,.588)+accent(t,.633,.668,.698)
      hand(p,near,pass,.01,-.141,-.093)
      hand(p,far,accent(t,.633,.663,.712)+accent(t,.76,.793,.828),.089,-.069,-.136)
    }
    hand(p,far,again,.106+.06*twitch,.454,.063,-.62+1.112*twitch,'open',.095)
    hand(p,near,again,.053,-.076,-.087,-.418)
    blink(p,Math.max(start,knock,tug,thud))
    emote(p,'scared',peek+duck)
    emote(p,'smug',accent(t,.316,light,.42))
    emote(p,'smile',salute)
    emote(p,'oops',stop)
    emote(p,'shock',kick)
    emote(p,'smile',again)
    emote(p,'oops',reset)
  }
  if(spec.photo){
    p.headPitch*=plush?.25:human?.58:.41
    p.headRoll*=.51
    p.headYaw*=.57
  }
}]
