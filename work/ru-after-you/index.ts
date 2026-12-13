import type {Act} from '../choreography/duet'
import {accent,arc,beat,blink,both,emote,glove,hand,opposite,ramp,random} from '../choreography/motion'

// The two hosts ring the same bell in turn. On the third bow it rings back.
export const appear=.207,first=.268,second=.395,fall=.457,crash=.542,release=.58
export const spring=.624,gone=.727,land=.795,nod=.874
export const tap=(t:number,guest:boolean)=>guest?accent(t,.235,first,.303):accent(t,.365,second,.427)
export const cross=(t:number)=>ramp(t,.652,land)

export const afterYou:Act=['After you',({p,s,spec,t,victim})=>{
  const near=spec.cameraSide?(victim?opposite(spec.cameraSide):spec.cameraSide):s
  const far=opposite(near)
  const wood=!spec.style||spec.style==='court',felt=spec.style==='festival'
  const human=!wood&&!felt
  const strength=random(spec.seed,4),pride=random(spec.seed,5)
  const firstBow=accent(t,.14,first,.349)
  const secondBow=accent(t,.292,second,.471)
  const bow=victim?firstBow:secondBow
  const ready=victim?beat(t,.097,.218,first,.347):beat(t,.232,.351,second,.472)
  const greet=beat(t,.047,.18,.417,.49)
  const prideUp=accent(t,.356,.438,.49)
  const stunned=beat(t,.467,.541,.634,.721)
  const up=accent(t,release,.642,.749)
  const final=beat(t,.708,.79,.908,.99)
  const tip=accent(t,.805,nod,.957)
  const touch=victim?beat(t,.173,.237,.29,.342):beat(t,.298,.364,.408,.455)
  const press=tap(t,victim)
  p.left.compact=p.right.compact=true
  p.aim=victim?ramp(t,.018,.136):ramp(t,.008,.06)
  p.side=p.roll=p.lift=0
  p.pitch=(victim?.271:felt&&spec.photo?.356:.459)*bow
  p.yaw=near*(.298*greet+.081*touch)
  p.headYaw=near*((.521+.124*pride)*greet-.091*bow)
  p.headRoll=near*.193*(victim?secondBow:firstBow)
  p.headPitch=.269*bow+.127*(victim?secondBow:firstBow)
  p.stretch=1-(victim?.091:.174)*bow
  p.lookX=-near*.731*greet
  p.lookY=-.701*bow

  // The button is half a diagonal ahead. Undo the bow and the width
  // change to keep the far glove over it. The other hand sweeps back.
  const pitch=wood?p.pitch-.08*Math.sin(p.pitch):p.pitch
  const scale=1+(p.stretch-1)*(wood?.68:felt?1:.73)
  const sole=wood?.288:felt?.328:.319
  p.sole=sole
  const width=Math.sqrt(scale)
  const out=.025+(spec.photo?.141:felt?.109:.042)*arc(touch)
  const depth=human?.637:.628, z=depth*Math.cos(p.yaw)-out*near*Math.sin(p.yaw)
  const lift=.13*arc(touch)+.084*(1-press)
  const height=.535-(victim?.099:.129)*press+(wood?.091:felt?.083:victim?.096:.104)
  const y=height+lift-sole*Math.sin(p.pitch)/Math.sqrt(p.stretch)
  const palmY=(Math.cos(pitch)*y+Math.sin(pitch)*z)/scale
  const palmZ=(Math.cos(pitch)*z-Math.sin(pitch)*y)*width
  hand(p,far,touch,(depth*Math.sin(p.yaw)*near+out*Math.cos(p.yaw))*width-(wood?.295:felt?.3:.31),
    palmY-(felt?.381:.37),palmZ-(felt?.097:.1),-.348)
  if(human&&touch)glove(p,far).grasp=touch
  if(felt&&!spec.photo&&!victim)hand(p,far,accent(t,.337,.37,second),.069,-.019,.012)
  hand(p,near,ready,.066,-.064,-.243,-1.069,'open')
  hand(p,near,1.03*bow,.038,.156,-.122,-.155)
  blink(p,accent(bow,.737,1,1.04))
  emote(p,'smile',greet)
  emote(p,'smug',ready)

  if(victim){
    // Chin up first. Then fling both hands back so there is nothing to
    // break the fall. Turn a cheek to the button and peek at the audience.
    const down=ramp(t,fall,crash)
    const flung=ramp(t,release,.705)
    const shrink=ramp(t,.631,gone)
    const swing=down*(1-flung)
    const recoil=arc(t,release,.776)
    p.pitch+=-.168*prideUp+1.564*swing-.454*flung
    p.yaw+=near*(.105*prideUp+.754*ramp(t,.624,.715))
    p.headPitch+=-.346*prideUp+.044*swing+.186*flung
    p.headYaw+=near*(.177*prideUp+1.548*swing+.32*flung)
    p.headRoll+=near*.267*flung
    p.stretch+=(.109+.062*pride)*prideUp+.059*flung
    p.scale=1-shrink
    // Roll the base back just enough to put the cheek on the red disc.
    p.forward=-(wood?.133:felt?.086:.069)*swing
    if(felt&&spec.photo)p.side=-near*.061*beat(t,.59,.604,.61,.639)
    p.sole+=(human?.107:felt?.014:.027)*swing
    p.lift=(1.061+.106*strength)*recoil+.123*flung+(spec.photo?.097:.037)*accent(t,.476,.501,.536)
    p.lookX+=near*(.231*prideUp-.542*flung)
    p.lookY+=.687*prideUp-.803*swing+.551*flung
    both(p,prideUp,.058,-.05,-.164,-.78,'open')
    both(p,swing,.03,-.126,-.343,-1.026,'open')
    if(felt)both(p,beat(t,.526,.571,.597,.633),-.042,-.067,0)
    hand(p,far,flung,.125,.358,.038,-.693,'open')
    hand(p,near,flung,.148,.053,-.16,-1.209,'open')
    blink(p,accent(t,.501,crash,.562))
    emote(p,'angry',prideUp)
    emote(p,'smile',down)
    emote(p,'oops',stunned)
    emote(p,'shock',flung)
  }else{
    // Stand one diagonal short of the guest until the spring releases.
    const mark=Math.max(0,1-Math.SQRT2/Math.max(.01,spec.distance))
    const advance=ramp(t,.056,.165)
    const hop=arc(t,.652,land)
    const drop=accent(t,.744,land,.838)
    p.advance=mark*advance+(1-mark)*cross(t)
    p.aim*=1-ramp(t,.918,.998)
    p.lift=(human?.237:.131)*Math.min(1,mark*2)*arc(t,.035,.186)+(.213+.054*strength)*hop
    p.pitch+=-.161*stunned+.241*tip
    p.yaw+=near*(.691*stunned+1.316*final)
    p.stretch+=.075*firstBow+.092*stunned-.151*drop-.074*tip
    p.headYaw+=near*(.185*stunned+.272*final)
    p.headPitch+=.446*stunned-.806*up-.429*drop+.213*tip
    p.headRoll+=near*(.174*stunned-.291*drop)
    p.lookY+=-.658*stunned+1.32*up+.946*drop-.432*tip
    p.lookX-=near*.661*stunned
    hand(p,near,stunned,.038,.213,-.011,-.572,'open')
    hand(p,far,stunned,.025,.054,-.082,-.658,'open')
    both(p,up,.018,.061,-.114,-.274)
    if(felt){
      const tuck=beat(t,.03,.067,.14,.167)*Math.min(1,mark*2)+beat(t,.685,.709,.743,.771)
      both(p,tuck,-.08,-.073,.054)
    }
    both(p,final,.018,-.058,-.044,-.361)
    hand(p,near,tip,.041,.022,.081,-.811,'open')
    hand(p,far,tip,.046,.131,-.147,-.841,'open')
    blink(p,Math.max(drop,tip))
    emote(p,'oops',stunned)
    emote(p,'shock',up+drop)
    emote(p,'smile',final-drop)
  }
  if(spec.photo){
    p.headPitch*=.574
    p.headRoll*=.616
    if(victim)p.headYaw*=.92+.08*ramp(t,.39,.46)
    else p.headYaw*=.93
  }
}]
