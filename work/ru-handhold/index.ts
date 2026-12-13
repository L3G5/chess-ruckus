import type {Act} from '../choreography/duet'
import {accent, arc, beat, blink, both, clamp, emote, hand, opposite, phase, ramp, random} from '../choreography/motion'
import {bar, bump, catchBar, journey, land, snap} from './marks'

export const allAboard:Act=['All aboard', ({p,s,spec,t,victim})=>{
  const near=spec.cameraSide ? victim?opposite(spec.cameraSide):spec.cameraSide : s
  const far=opposite(near)
  const plush=spec.style==='festival'
  const wood=!spec.style||spec.style==='court'
  const human=!wood&&!plush
  const busy=spec.crowded!==false
  const {arm,depth,angle,travel,load,yank,lift,height,high,ahead,reach,loose,fall,rebound}=journey(spec,t)
  const surprise=accent(t,snap,.547,.598)
  const check=beat(t,.547,.596,.627,.681)
  const stretch=accent(t,.216,.262,catchBar)
  p.left.compact=p.right.compact=true
  if(victim){
    // Board with both hands. He follows instructions to the very end.
    const turn=ramp(t,.029,.201)
    const jump=phase(t,.25,catchBar)
    const lead=beat(t,.099,.206,.233,catchBar)
    const grab=ramp(t,.18,catchBar)
    const hop=1-(1-jump)**2
    const impact=accent(t,.66,.683,.726)
    const look=beat(t,.098,.242,.371,.497)
    p.aim=turn
    p.yaw=near*Math.PI*.5*turn
    const swing=angle*(1-loose)+.111*surprise-.142*check
    p.roll=near*(wood?swing+.086*Math.sin(swing):swing)
    p.sole=.309*ramp(t,.603,.652)
    // As the hands carry on, the foot swings back underneath him.
    // Even on an edge file the plinth still finds the board.
    p.forward=-travel+(busy?.021:.409)*loose-(busy?.012:.017)*ramp(t,.582,bump)
    p.side=0
    p.lift=(lift*hop+.04*arc(t,snap,.591))*(1-fall*fall)+.067*rebound
    p.stretch=1-.126*accent(t,.121,.245,.294)-.09*impact
    p.scale=1-ramp(t,.68,land)
    p.headPitch=-.347*look-.222*yank-.163*surprise+.632*check+.175*impact
    p.headYaw=near*(-.463*look+.215*surprise-.433*check)
    p.headRoll=near*(-.31*yank-.236*loose)
    if(spec.photo){
      p.headYaw*=.16
      p.headPitch*=human?.48:.203
      if(wood)p.headPitch-=.142*ramp(t,0,.018)
      p.headRoll*=.4
    }
    p.lookX=near*(-.78*look+.627*surprise-.745*check)
    p.lookY=.834*look+.511*yank-1.49*check
    emote(p,'smile',turn)
    emote(p,'oops',load)
    emote(p,'shock',loose)
    emote(p,'scared',check+fall)
    blink(p,.92*load+impact)
    // Reach around the cheeks and wrap both hands over the bar.
    const x=human?bar/.87*Math.sqrt(1+(p.stretch-1)*.73)-.013:bar
    const y=human?arm/.87+.036:arm-(plush?.024:.022)
    const z=human?depth/.87-.046:depth-(plush?.052:.046)
    both(p,lead,.125,.059,-.049,-.38,'open')
    both(p,grab,x-(plush?.274:wood?.259:.31),y-(plush?.306:.37),z-(plush?.097:.1))
    p.left.grasp=p.right.grasp=ramp(t,.272,catchBar)
    return
  }

  const charge=accent(t,.009,.057,.13)
  const rise=phase(t,.065,.234)
  const fly=arc(t,.066,.286)
  const dive=ramp(t,.241,catchBar)
  const advance=ramp(t,.098,catchBar)
  const brake=phase(t,.623,land)
  const recover=ramp(t,.596,land)
  const offer=beat(t,.115,.236,snap,.633)
  const coat=beat(t,.075,.219,.414,.552)
  const inspect=beat(t,.552,.633,.813,.936)
  const touch=accent(t,land,.772,.851)
  const shrug=beat(t,.708,.8,.856,.964)
  const recoil=accent(t,snap,.563,.732)
  const gap=reach-ahead+.205*recoil
  p.advance=clamp(1-gap/Math.max(1,spec.distance))*advance*(1-recover)+recover
  const back=(plush?.176:wood&&spec.photo?.137:.06)*beat(t,.11,.226,.612,.715)
  p.side=-near*(back+.078*fly+.133*surprise)
  p.lift=((1.62+.054*random(spec.seed,2))*(2*rise-rise*rise)*(1-dive)+height*dive
    -.075*arc(t,snap,.624))*(1-brake**3)
  p.aim=plush&&busy?beat(t,.072,.18,.631,.731):beat(t,.023,.18,.671,.946)
  p.pitch=-.157*charge+.145*fly+.185*stretch+.16*load-.109*yank*(1-loose)-.179*surprise
  p.sole=.34*(1-beat(t,.065,.154,.673,.742))
  p.roll=near*(.148*fly+.23*surprise-.059*accent(t,.757,.847,.943))
  p.stretch=1-(busy&&plush?.123:.16)*charge-.139*touch
  p.headYaw=near*(.374*coat+.113*load+.187*check+.41*inspect+.202*shrug)
  p.headPitch=.151*fly+.493*stretch+.456*load+.163*yank*(1-loose)+.465*inspect+.148*touch
  p.headRoll=near*(.297*load-.196*surprise-.347*shrug)
  p.lookX=near*(.69*coat+.835*inspect)
  p.lookY=-.894*coat-.622*inspect
  emote(p,'smug',coat)
  emote(p,'smile',yank*(1-loose))
  emote(p,'shock',surprise+check)
  emote(p,'oops',inspect)
  blink(p,charge+touch)

  // Pitch over the passenger, keeping the knuckles on the top fitting.
  const pitch=wood?p.pitch-.08*Math.sin(p.pitch):p.pitch
  const c=Math.cos(pitch),d=Math.sin(pitch)
  const y=high-height
  const x=depth+back
  const z=reach-.046
  hand(p,near,offer,x-(plush?.3:wood?.304:.31),y*c+z*d-(plush?.381:.37),
    z*c-y*d-(plush?.097:.1),-.194)
  hand(p,near,surprise,.064,wood&&spec.photo?.053:.166,.027,-.263)
  hand(p,near,inspect,plush?.187:.109,.094,.229,-.277)
  hand(p,far,coat,.039,.351,human?.297:-.482,-.37,'point')
  hand(p,far,yank*(1-loose),.02,-.046,-.083,-.24)
  if(wood)hand(p,far,beat(t,.426,.493,.627,.759),.089,-.066,-.034,-.069)
  hand(p,far,shrug,wood?.123:.071,.229,wood?-.161:-.174,-1.187,'open')
  if(spec.photo){
    p.headYaw*=.51
    p.headPitch*=.78
    hand(p,near,beat(t,.684,.75,.879,.956),.002,-.084,-.187)
  }
  if(plush&&busy){
    const tuck=beat(t,.639,.724,.861,.94)
    hand(p,near,tuck,-.142,-.076,-.151,.154)
    hand(p,far,tuck,.014,-.053,.072,.515)
    p.headYaw*=1-tuck
    if(spec.photo)p.headYaw-=near*.34*tuck
    p.headPitch*=1-tuck*.74
    p.headRoll*=1-.56*tuck
    p.roll*=1-.73*tuck
  }
  if(plush){
    p.headYaw*=.354
    p.headPitch*=.8
  }
  if(wood&&busy){
    hand(p,far,shrug,-.061,spec.photo?-.102:-.226,.055,.861)
    if(!spec.photo){
      p.headYaw*=1-.47*shrug
      p.headRoll*=1-.62*shrug
    }
  }
  if(spec.photo&&wood){
    hand(p,far,coat,.013,-.013,.011)
    hand(p,near,beat(t,snap,.543,.57,.604),.047,-.064,-.075)
    hand(p,far,beat(t,.413,.502,.908,.97),.035,-.057,-.127)
    hand(p,near,inspect,.057,-.049,-.04)
    p.headPitch*=.6
  }
}]
