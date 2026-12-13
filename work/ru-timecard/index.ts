import type {Act} from '../choreography/duet'
import {accent, arc, beat, blink, clamp, emote, hand, opposite, ramp, random, TAU} from '../choreography/motion'
import {show,lift,press,squash,drop,peel,land,gap,crush,pull,floorHit,hold} from './marks'

export const timecard:Act=['Timecard stamped',({p,s,spec,t,victim})=>{
  const near=spec.cameraSide?(victim?opposite(spec.cameraSide):spec.cameraSide):s
  const far=opposite(near)
  const wood=!spec.style||spec.style==='court'
  const plush=spec.style==='festival'
  const showMe=beat(t,.114,show,.258,.363)
  const wait=beat(t,.248,lift,.388,press)
  const flat=crush(t)
  const stuck=pull(t)
  const smack=floorHit(t)
  const curious=random(spec.seed,5)
  p.left.compact=p.right.compact=true
  if(victim){
    // The pawns never have the right papers. This one is the paperwork.
    const attention=beat(t,.013,.112,.167,.258)
    const brace=beat(t,.309,.39,.413,press)
    const present=beat(t,.106,.213,.289,.385)
    const flap=beat(t,.548,.592,.651,.695)
    const turn=ramp(t,drop,.773)
    const away=ramp(t,.671,.757)
    p.aim=ramp(t,.032,.205)
    p.stretch=1+.109*attention-.079*present+.038*brace-.508*flat-.284*smack
    p.forward=-.039*present-.018*brace-.312*away
    p.side=near*(spec.crowded===false?.37:.228)*away
    p.lift=.18*stuck+.041*arc(t,drop,.751)
    p.yaw=near*(.284*present-.129*brace+TAU*turn)
    p.roll=near*(-.076*attention+.136*present-.054*brace+.091*smack-.361*away)
    p.pitch=-.098*attention+.061*present-.092*brace+.031*smack
    p.scale=1-away
    p.headYaw=near*(.217*attention+.298*present+.518*flap+.295*smack+.388*flat)
    p.headPitch=-.143*attention+.224*present-.451*brace+.036*flat+.124*flap+.253*smack
    p.headRoll=near*((.13+.147*curious)*present-.169*brace+.102*flap)
    p.lookX=near*(.921*present-.299*brace+.466*flap)
    p.lookY=.885*brace-.58*flat+.922*flap-.891*smack
    hand(p,near,attention,.067,.052,-.139,-.19)
    hand(p,near,present,spec.photo?.068:.037,.041,.072,-1.791,'open')
    hand(p,far,present,.035,-.041,-.042,-.257)
    for(const side of [near,far]){
      const high=side===near
      hand(p,side,brace,.072,.213,-.117,-1.108,'open')
      hand(p,side,flat,wood?.056:.014,.059,-.084,-1.489,'open')
      hand(p,side,flap,high?.122:.016,high?-.146:.068,-.093,-1.773,'open')
      hand(p,side,smack,.039,high?.157:.029,-.042,-.97,'open')
    }
    blink(p,beat(t,.431,press,.514,.558)+smack)
    emote(p,'smile',attention+present)
    emote(p,'scared',brace)
    emote(p,'oops',flat)
    emote(p,'shock',flap+smack)
  }else{
    const stop=gap+(plush?.099:0)
    const run=ramp(t,.063,.318)
    const step=ramp(t,.70,land)
    const launch=accent(t,.005,.061,.132)
    const lean=beat(t,.286,.442,.564,.67)
    const yank=accent(t,.559,peel,.677)
    const read=beat(t,.573,.617,.713,.782)
    const next=beat(t,.692,.783,.823,.949)
    const landed=accent(t,.744,land,.907)
    p.advance=clamp(1-stop/Math.max(1,spec.distance))*run*(1-step)+step
    p.aim=beat(t,.013,.131,.802,.936)
    p.stretch=1-.089*launch+.058*showMe+.11*wait-.114*flat+.085*yank-.118*landed
    p.lift=.064*arc(t,.052,.286)+.109*arc(t,.557,.659)+.058*arc(t,.704,land)
    p.yaw=near*(-.113*showMe-.194*wait-.227*lean-.243*read+.084*next)
    p.pitch=-.105*launch+.041*showMe+.059*wait+.189*lean-.031*yank+.063*read-.073*next
    p.roll=near*(.037*showMe-.043*wait-.017*lean+.031*yank-.023*read+.033*next)
    p.headPitch=.099*showMe-.262*wait+.312*flat-.106*yank+.349*read-.142*next
    p.headYaw=near*(.437*showMe+.588*wait+.604*lean+.61*read+.411*next)
    p.headRoll=near*(.133*showMe-.062*lean+(.289+.152*curious)*read-.176*next)
    p.lookX=near*(.59*showMe+.679*wait-.186*lean+.133*read+.967*next)
    p.lookY=-.537*showMe+.953*wait-.635*flat-.783*read+.127*next
    hold(p,t,near,spec)
    if(!wood&&!plush)hand(p,far,beat(t,.011,.063,.126,.215),.021,.043,.114,-.63)
    hand(p,far,showMe,plush?.042:-.044,spec.photo&&plush?.106:.163,spec.photo?.106:.174,-1.46,'point')
    hand(p,far,wait,plush?.049:.101,.116,-.134,-1.024,'open')
    hand(p,far,lean,.026,-.078,-.119,-.192)
    hand(p,far,read,plush?.023:.082,.121,.076,-.827,'open')
    hand(p,far,next,spec.photo?.013:-.102,.153,plush?.232:.34,-1.423,'point')
    blink(p,launch+accent(t,.426,squash,.55)+landed)
    emote(p,'angry',showMe+wait)
    emote(p,'smug',flat)
    emote(p,'oops',yank+read)
    emote(p,'angry',next)
  }
  if(spec.photo){
    p.headPitch*=wood?.39:.58
    p.headRoll*=.52
    p.headYaw*=victim?.231:.072
  }
}]
