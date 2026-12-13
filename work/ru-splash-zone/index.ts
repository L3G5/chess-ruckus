import type {Act} from '../choreography/duet'
import {accent,arc,beat,blink,both,emote,hand,opposite,phase,ramp,random} from '../choreography/motion'

export const lift=.187, open=.257, first=.296, second=.378, full=.453
export const toss=.477, clink=.561, crush=.598, crest=.621, gone=.718, land=.749, check=.847

// Two vigorous shakes. Just as the bishop is sure it's safe, one little twitch.
function shake(t:number){
  return accent(t,.224,first,.334)-accent(t,.302,.342,.385)+accent(t,.346,second,.426)
    -.58*accent(t,.388,.426,.464)+.83*accent(t,.445,toss,.528)
}

export const splashZone:Act=['Splash zone',({p,t,s,spec,victim})=>{
  const near=spec.cameraSide?(victim?opposite(spec.cameraSide):spec.cameraSide):s
  const wood=!spec.style||spec.style==='court',plush=spec.style==='festival'
  const vigour=random(spec.seed,7),pitch=random(spec.seed,5)
  p.left.compact=p.right.compact=true
  if(victim){
    // Raise a flat opera hat. Catch the rain in it. Perfectly dry!
    const watch=ramp(t,.022,.171)
    const up=ramp(t,.064,lift)
    const snap=accent(t,lift,open,.314)
    const fill=ramp(t,.35,full)
    const proud=beat(t,.355,.422,.488,.539)
    const uhOh=ramp(t,.485,.549)
    const down=ramp(t,clink,crush)
    const recoil=accent(t,crush,.633,.701)
    const slip=ramp(t,.638,gone)
    const dip=accent(t,.344,.379,.408)+1.23*accent(t,.417,.453,.489)
    p.lift=.091*arc(t,lift,.324)+.108*arc(t,.488,clink)+.239*arc(t,crush,.689)
    p.aim=watch
    p.yaw=near*(1.378*watch+.079*proud-.034*uhOh+.154*slip)
    p.headYaw=near*(-.315*watch+.276*proud-.138*uhOh+.452*down)
    p.headPitch=-.232*watch+.316*proud-.147*uhOh+.331*down-.314*recoil
    p.headRoll=near*(.149*proud-.098*uhOh+.096*recoil)
    p.lookX=near*(-.84*watch+.707*proud+.436*uhOh)
    p.lookY=.74*watch-.727*proud+.244*uhOh-1.09*down
    p.stretch=1-.061*up+.087*snap-.039*fill-.075*dip+.09*uhOh-.398*down+.167*recoil
    p.scale=1-ramp(t,.627,gone)
    const stretch=1+(p.stretch-1)*(wood?.68:plush?1:.73)
    const width=.446*Math.sqrt(stretch)+.031*accent(t,.047,.12,.177)-(wood?.295:plush?.3:.31)
    const height=wood?.809:plush?.846:spec.style==='modern'?.666:.829
    both(p,up,width,height+.046*vigour-.024*fill+(!wood&&!plush?.22:0)*down,-.096-.126*down,-.431)
    blink(p,accent(t,lift,open,.296)+accent(t,.576,crush,.616))
    emote(p,'scared',watch)
    emote(p,'smug',proud)
    emote(p,'shock',uhOh)
    emote(p,'oops',down)
  }else{
    const bow=accent(t,0,.078,.151)
    const show=beat(t,.091,.216,.61,.733)
    const wind=accent(t,.137,.22,.277)
    const shakeOff=beat(t,.214,.271,.403,.443)
    const spin=shake(t)
    const look=beat(t,.461,.549,.632,.738)
    const recoil=accent(t,.555,.612,.696)
    const lean=beat(t,.676,.744,.903,.996)
    const bounce=accent(t,.715,land,.806)
    const inspect=beat(t,.746,check,.894,.984)
    const rise=phase(t,.077,.243)
    const fall=phase(t,.645,land)
    p.advance=.208*ramp(t,.11,.302)+.082*ramp(t,.277,.481)+.71*ramp(t,.618,land)
    p.lift=(1.34+.036*vigour)*(1-(1-rise)**2)*(1-fall**3.6)+.144*wind+.155*recoil
      +.074*accent(t,.254,first,.337)-.049*accent(t,.359,.4,.439)
    p.side=0
    p.aim=beat(t,.032,.196,.908,.997)
    p.yaw=near*(.903*show+.199*wind-(.205+.037*pitch)*spin+.156*recoil+1.301*lean)
    p.pitch=(plush&&spec.photo?.018:.16)*bow-.22*wind+.068*shakeOff+.143*look-.292*recoil
    p.roll=near*(.184*wind-.228*spin-.143*look+.294*recoil)
    p.stretch=1-.169*bow+.043*wind-.09*shakeOff+.049*look-.032*recoil-.14*bounce
    p.headYaw=near*(.219*wind-(.677+.119*vigour)*spin-.381*look+(plush?.513:.613)*inspect)
    p.headRoll=near*(.207*wind-.484*spin+.19*look+.298*recoil-.264*inspect)
    p.headPitch=.15*bow-.211*wind+.151*shakeOff+.113*look+.406*recoil+.42*inspect
    p.lookX=near*(-.718*show+.916*inspect)
    p.lookY=-.431*show-.448*recoil-.773*inspect
    both(p,show,.062,-.098,-.127,-.777)
    hand(p,near,shakeOff,.037,.113,.089,-.569,'open')
    hand(p,opposite(near),shakeOff,.01,-.034,.126,-.368)
    both(p,recoil,.106,spec.photo&&wood?.141:.247,spec.photo?-.136:.274,-.282,'open')
    // What else is in that ear?
    hand(p,near,inspect,plush?.143:.125,.061,wood&&spec.photo?.263:.085,-1.467,'open')
    if(wood&&spec.photo)hand(p,near,accent(t,.746,.787,.833)+accent(t,.884,.934,.987),.011,-.052,.033)
    hand(p,opposite(near),inspect,.117,.112,-.043,-1.44)
    blink(p,Math.max(shakeOff,accent(t,.444,toss,.507),bounce))
    emote(p,'smile',show)
    emote(p,'smug',shakeOff)
    emote(p,'oops',look)
    emote(p,'shock',recoil)
    emote(p,'sad',inspect)
    if(spec.photo){
      p.headPitch*=.58
      p.headRoll*=.67
      p.headYaw*=.71
    }
  }
}]
