import type {Act} from '../choreography/duet'
import type {Pose,Side} from '../choreography/model'
import {accent,arc,beat,blink,clamp,emote,finish,hand,opposite,ramp,random} from '../choreography/motion'
import {away,click,gap,hush,land,listen,offer,preserves,radius,tight} from './marks'

// Undo the turn and lean of the shell so a palm can stay in one place
// while the rest of the bishop winds around to close the jar.
function grip(p:Pose,near:Side,t:number,bishop:boolean,wood:boolean,plush:boolean,q:ReturnType<typeof preserves>){
  const human=!wood&&!plush
  const stretch=1+(p.stretch-1)*(wood?.68:plush?1:.73)
  const size=human&&!bishop?1.07:1
  const lift=finish({...p},bishop?'b':'k').lift
  const pitch=wood?p.pitch-.08*Math.sin(p.pitch):p.pitch
  function at(h:Side,w:number,x:number,y:number,z:number,turn:number){
    if(!w)return
    const a=x*near
    const b=y-lift
    const c=bishop?gap-z:z
    const u=a*Math.cos(p.yaw)-c*Math.sin(p.yaw)
    const v=a*Math.sin(p.yaw)+c*Math.cos(p.yaw)
    const high=b*Math.cos(pitch)+v*Math.sin(pitch)
    const width=wood?(bishop?.295:.349):plush?.3:.31
    hand(p,h,w,h*u*Math.sqrt(stretch)/size-width,
      high/(size*stretch)-(plush?.381:.37),
      (v*Math.cos(pitch)-b*Math.sin(pitch))*Math.sqrt(stretch)/size-(plush?.097:.1),
      turn,'fist')
  }
  if(bishop){
    const reach=beat(t,.046,.16,.409,.459)
    const press=beat(t,.041,.146,.589,.614)
    const lowered=ramp(t,.397,.462)
    const palm=(plush?.118:wood?.124:.094)+(human?.007:plush?-.004:.002)*lowered-(human?.008:.003)*ramp(t,.542,tight)
    const reachX=.132-.078*lowered+(human?.038:.048)*q.screw
    const edge=.169-.204*q.angle-(human?.016:.023)*q.screw
    at(opposite(near),reach,q.x-.125,q.y-.087,q.z+radius*q.size+(plush?.046:wood?.036:.027),.87)
    at(near,press,q.lx+reachX,q.ly+palm*Math.cos(q.angle)-edge*Math.sin(q.angle),
      q.lz+palm*Math.sin(q.angle)+edge*Math.cos(q.angle),2.67+(human?.163:.294)*q.screw)
  }else{
    const hold=beat(t,.222,.331,.712,.76)
    at(near,hold,q.x+.059,q.y-(plush?.1:.069),q.z-radius*q.size-(plush?.069:wood?.064:.063),-1.17)
  }
}

export const preserve:Act=['Classified',({p,s,t,spec,victim})=>{
  const near=spec.cameraSide?(victim?opposite(spec.cameraSide):spec.cameraSide):s
  const far=opposite(near)
  const wood=!spec.style||spec.style==='court'
  const plush=spec.style==='festival'
  const busy=spec.crowded!==false
  const flair=random(spec.seed,4)
  const mark=ramp(t,.023,.143)
  const extra=Math.max(0,gap-spec.distance)/2
  const up=accent(t,.192,offer,.31)
  const whisper=beat(t,.265,hush,.419,.464)
  const q=preserves(t,!wood&&!plush)
  const squeak=accent(t,.549,tight,.613)
  p.left.compact=p.right.compact=true
  p.side=p.roll=0
  if(victim){
    const wind=beat(t,.31,.441,.48,click)
    const twist=beat(t,.482,click,tight,.617)
    const hear=beat(t,.591,listen,.642,.681)
    const leave=ramp(t,.652,.751)
    const leaveHand=ramp(t,.589,.614)
    const caught=accent(t,.634,.677,.734)
    p.aim=mark
    p.forward=-extra*mark-(busy?.093:.217)*leave
    p.yaw=near*(.242*mark+.562*wind-.655*twist-.097*squeak+.944*hear+1.663*leave)
    p.pitch=-.061*up-.07*wind+.076*q.seatTap+.096*q.plink+.148*hear-.15*caught
    p.stretch=1+.044*up+.07*wind-.077*q.seatTap-.118*q.plink-.095*squeak+.082*caught
    p.lift=.081*arc(t,.649,.746)
    p.headYaw=near*(-.218*mark-.605*wind+.824*twist+.327*hear-.566*caught)
    if(spec.photo)p.headYaw-=near*(.611*beat(t,.382,.451,.585,.618)+.277*beat(t,.417,.465,.493,.539))
    p.headPitch=.182*up+.249*whisper+.19*q.seatTap+.346*q.plink-.204*squeak+.127*hear-.293*caught
    p.headRoll=near*(.207*up-.248*whisper+.178*wind-.277*twist+(.455+.109*flair)*hear)
    p.lookX=near*(-.753*whisper+.548*wind-.931*hear+.845*caught)
    p.lookY=-.621*up-.843*wind-.671*twist+.376*hear
    grip(p,near,t,true,wood,plush,q)
    hand(p,far,beat(t,.419,.479,.584,.647),.035,-.039,-.167,-.49)
    hand(p,near,leaveHand,.043,-.033,-.166,-.742,'open')
    hand(p,near,accent(t,tight,.601,.617),plush?.293:.341,.128,.004)
    hand(p,near,accent(t,.056,.108,.146),.122,.021,.011)
    hand(p,far,hear,.072,-.046,-.096,-.626)
    blink(p,up+q.seatTap+q.plink+squeak)
    emote(p,'smile',mark)
    emote(p,'smug',whisper+wind)
    emote(p,'angry',twist)
    emote(p,'oops',hear)
    emote(p,'shock',caught)
    p.scale=1-leave
  }else{
    const step=ramp(t,.716,land)
    const glance=beat(t,.062,.175,.22,.31)
    const watch=beat(t,.414,.466,.603,.661)
    const snatch=beat(t,.613,away,.717,.792)
    const doubt=accent(t,.744,.839,.964)
    const start=accent(t,.011,.055,.12)
    const landOn=accent(t,.755,land,.861)
    p.advance=clamp(1-gap/Math.max(spec.distance,1))*mark*(1-step)+step
    p.forward=-extra*mark*(1-step)
    p.aim=beat(t,.019,.139,.768,.94)
    p.lift=.045*arc(t,.031,.145)+.114*arc(t,.716,land)
    p.yaw=near*(.474*glance+.139*whisper+.227*watch+.376*snatch)
    p.pitch=-.062*start-.074*glance+(plush?.061:spec.photo?.083:.205)*whisper-.089*watch+.076*q.plink-.158*snatch
    p.stretch=1-.063*start+.07*glance-(plush?.023:.105)*whisper+.065*watch-.079*q.plink-.093*landOn
    p.headYaw=near*((1.14+.219*flair)*glance+.188*whisper+.263*watch+.855*snatch-.265*doubt)
    p.headPitch=-.139*glance+.624*whisper+.231*watch-.106*q.plink-.345*snatch+.197*doubt
    p.headRoll=near*(-.173*glance+.126*whisper-.211*watch+.26*snatch-.313*doubt)
    p.lookX=near*(.949*glance-.462*whisper-.576*watch-.951*snatch)
    p.lookY=.211*glance-.975*whisper-.876*watch+.285*snatch
    grip(p,near,t,false,wood,plush,q)
    hand(p,far,glance,plush?.053:.024,plush?.059:.112,plush?-.12:-.031,-.493,plush?'fist':'point')
    hand(p,far,whisper,plush?.005:.029,.198,.186,-.145,'open')
    hand(p,far,watch,.031,-.053,-.168,-.453)
    hand(p,far,snatch,.028,.068,-.108,-.564,plush?'fist':'open')
    if(plush)hand(p,far,accent(t,.675,.747,.8),-.119,-.078,.135)
    blink(p,start+accent(t,.353,.39,.423)+q.plink+landOn)
    emote(p,'scared',glance)
    emote(p,'oops',whisper+watch)
    emote(p,'shock',squeak)
    emote(p,'angry',snatch)
    emote(p,'smug',doubt)
  }
  if(spec.photo){
    p.headPitch*=plush?.34:.52
    p.headRoll*=.57
  }
}]
