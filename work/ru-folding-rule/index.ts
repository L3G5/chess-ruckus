import type { Act } from '../choreography/duet'
import type { Pose, Side } from '../choreography/model'
import { accent, arc, beat, blink, clamp, emote, finish, hand, opposite, ramp, random } from '../choreography/motion'
import { catchAt, corner, gap, grip, land, rule, show, snap } from './marks'

// Invert the torso pose to place the closed palm behind the wood. This
// allows the knight to keep his grip as his weight shifts onto the rim.
function hold(p:Pose,near:Side,t:number,knight:boolean,wood:boolean,plush:boolean){
  const weight=knight?beat(t,.294,catchAt,.573,.623):beat(t,.028,.12,.784,.873)
  if(!weight)return
  const q=rule(t,!wood&&!plush)
  const at=grip(q,knight,plush?.071-.016*accent(t,.406,.453,.488):wood?.047:.053)
  const height=1+(p.stretch-1)*(wood?.68:plush?1:.73)
  const x=near*at.x-p.side
  const y=at.y-finish({...p},knight?'n':'r').lift
  const z=knight?gap-at.z-(p.forward??0):at.z
  const pitch=wood?p.pitch-.08*Math.sin(p.pitch):p.pitch
  const roll=wood?p.roll-.08*Math.sin(p.roll):p.roll
  const across=x*Math.cos(p.yaw)-z*Math.sin(p.yaw)
  const along=x*Math.sin(p.yaw)+z*Math.cos(p.yaw)
  const up=y*Math.cos(pitch)+along*Math.sin(pitch)
  const width=wood?knight?.304:.307:plush?.3:.31
  hand(p,near,weight,
    near*(across*Math.cos(roll)+up*Math.sin(roll))*Math.sqrt(height)-width,
    (up*Math.cos(roll)-across*Math.sin(roll))/height-(plush?.381:.37),
    (along*Math.cos(pitch)-y*Math.sin(pitch))*Math.sqrt(height)-(plush?.097:.1),
    knight?-1.08-.311*Math.sin(q.angle):-1.076,'fist')
}

export const straightLine:Act=['Walk a straight line',({p,t,s,spec,victim})=>{
  const near=spec.cameraSide?(victim?opposite(spec.cameraSide):spec.cameraSide):s
  const far=opposite(near)
  const wood=!spec.style||spec.style==='court'
  const plush=spec.style==='festival'
  const human=!wood&&!plush
  const busy=spec.crowded!==false
  const flourish=random(spec.seed,4)
  const fold=beat(t,.409,corner,.555,snap)
  const correction=accent(t,.551,snap,.667)
  const tap=accent(t,.236,show,.323)
  p.left.compact=p.right.compact=true
  if(victim){
    // A brave attempt at standing straight. He finds the hinge, makes
    // his case and stays attached a fraction too long on the way back.
    const sway=accent(t,.013,.124,.214)-.77*accent(t,.174,.244,.333)
    const obedient=beat(t,.187,.287,.357,.44)
    const idea=beat(t,.285,.372,.422,corner)
    const pleased=beat(t,.433,.481,.55,.588)
    const stumble=beat(t,.571,.623,.64,.701)
    const right=accent(t,.622,.683,.748)
    const fall=ramp(t,.686,.766)
    const exit=ramp(t,.656,.748)
    const turn=ramp(t,.59,.722)
    const balance=beat(t,.039,.151,.293,.379)
    p.aim=ramp(t,.021,.191)
    p.yaw=near*(.227*obedient+.18*idea+.243*fold+.352*stumble+.611*turn)
    p.pitch=.163*sway-.067*obedient+.095*idea-.146*fold-(busy?.276:.39)*stumble+.208*right
    p.roll=near*(.189*sway+.062*idea-.079*fold+.17*stumble-.239*right+.894*fall)
    p.stretch=1+.089*obedient-.079*idea+.084*pleased-.123*right
    p.forward=-(wood&&spec.photo?.105:0)*idea-.037*stumble-.165*right-.045*accent(t,.012,.121,.227)-(busy?.195:.391)*exit
    p.lift=.088*arc(t,.589,.663)+.045*arc(t,.668,.739)
    p.scale=1-exit
    p.headYaw=near*(.203*sway+.263*obedient+.028*idea+(human?.678:.306)*pleased-.213*stumble-.417*right)
    if(plush)p.headYaw-=near*.473*beat(t,.38,.431,.578,.621)
    p.headPitch=.103*sway-.148*obedient+(plush?.165:.311)*idea-.163*pleased-.285*stumble+.221*right
    p.headRoll=near*(-.24*sway+.193*idea-(.234+.102*flourish)*pleased+.361*stumble-.185*right)
    p.lookX=near*(-.715*idea+.774*pleased-.741*stumble)
    p.lookY=-.754*idea+.361*pleased+.933*stumble
    hand(p,near,balance,busy?.097:.179,.128*sway+.112,-.091,-1.113,'open')
    hand(p,far,balance,busy?plush?-.022:.072:.153,.142-.135*sway,.051,-1.406,'open')
    hand(p,far,idea,.034,-.061,.072,-.415)
    hand(p,far,pleased,.054,.239,-.126,-.188,'point')
    hold(p,near,t,true,wood,plush)
    const flail=beat(t,.573,.623,.752,.79)
    hand(p,near,flail,busy?plush?.019:.013:.082,plush?.125:.302,plush?-.239:-.237,-.612,'open')
    hand(p,far,flail,busy?.041:.102,.327,-.183,-.812,'open')
    if(wood&&spec.photo){
      const tuck=ramp(t,.012,.071)
      hand(p,far,tuck,.023,-.098,-.233)
      hand(p,near,balance,.006,-.131,-.182)
      hand(p,near,flail,.036,-.153,-.148)
    }
    blink(p,tap+correction+right)
    emote(p,'oops',balance)
    emote(p,'angry',obedient)
    emote(p,'smile',idea)
    emote(p,'smug',pleased)
    emote(p,'shock',stumble)
    emote(p,'scared',right)
  }else{
    // Inspect the full length. Give it one firm shake. When the end
    // comes up a second time, the inspector goes crooked too.
    const run=ramp(t,.048,.249)
    const step=ramp(t,.701,land)
    const launch=accent(t,.009,.056,.12)
    const order=beat(t,.12,.239,.353,.408)
    const trace=beat(t,.281,.36,.415,.497)
    const inspect=beat(t,.438,.512,.547,.588)
    const check=beat(t,.623,.692,.741,.833)
    const surprise=beat(t,.684,.728,.835,.956)
    const landOn=accent(t,.756,.803,.901)
    p.advance=clamp(1-gap/Math.max(spec.distance,1))*run*(1-step)+step
    p.forward=Math.min(0,spec.distance-gap)*run*(1-step)
    p.aim=beat(t,.011,.118,.814,.94)
    p.lift=.049*arc(t,.058,.249)+.102*arc(t,.701,land)
    p.stretch=1-.093*launch+.062*order-.065*trace+.062*inspect-.068*correction-.101*landOn
    p.yaw=near*(.225*order+.292*inspect+.176*correction+.343*check+.298*surprise)
    p.pitch=-.104*launch-.041*order+.123*trace+.148*inspect-.136*correction+.144*check-.098*surprise
    p.roll=near*(.046*tap-.117*inspect+.072*correction-.174*surprise)
    p.headYaw=near*(.295*order+.136*trace+.239*inspect+.526*check+.393*surprise)
    p.headPitch=-.137*order+.313*trace-.351*inspect+.121*correction+.385*check-.326*surprise
    p.headRoll=near*(-.055*order-.121*trace+.26*inspect-.228*check+(.327+.121*flourish)*surprise)
    p.lookX=near*(.638*order-.811*trace+.875*inspect-.831*check+.534*surprise)
    p.lookY=-.72*trace+.846*inspect-.974*check+.784*surprise
    if(wood&&spec.photo)p.headYaw=near*(.346*order+.109*inspect-.206*check-.383*surprise)
    hold(p,near,t,false,wood,plush)
    hand(p,far,order,spec.photo?.05:-.104,.174,spec.photo?.126:.293,-1.416,'point')
    hand(p,far,inspect,.019,-.052,-.132,-.346)
    hand(p,far,correction,plush?.013:.078,plush?.055:.131,-.091,-1.054,'open')
    hand(p,far,surprise,.051,.135,spec.photo?-.109:.067,-.992,'open')
    blink(p,launch+tap+correction+landOn)
    emote(p,'angry',order+trace)
    emote(p,'oops',inspect)
    emote(p,'angry',correction)
    emote(p,'smug',check)
    emote(p,'shock',surprise)
  }
  if(spec.photo){
    p.headRoll*=.48
    p.headPitch*=plush?.24:human?.61:.39
    p.headYaw*=plush?.44:.61
  }
}]
