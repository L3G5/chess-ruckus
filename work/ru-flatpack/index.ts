import type {Act} from '../choreography/duet'
import type {Pose,Side} from '../choreography/model'
import {accent,arc,beat,blink,both,clamp,emote,finish,hand,opposite,phase,ramp,random,TAU} from '../choreography/motion'
import {apart,bounce,echo,first,fold,grip,handle,land,mark,peek,pop,rebound,seat,second,shut,stride,twist} from './marks'

// Undo the shell's lean and the stretch of the chest so the fingers stay
// on the screw, even when one whole rook turns and the other one buckles.
function pin(p:Pose,near:Side,t:number,guest:boolean,wood:boolean,felt:boolean){
  const weight=guest?beat(t,.029,.137,pop,.538):beat(t,.133,grip,pop,.558)
  if(!weight)return
  const q=handle(t)
  const stretch=1+(p.stretch-1)*(felt?1:wood?.68:.73)
  const pitch=wood?p.pitch-.08*Math.sin(p.pitch):p.pitch
  const roll=wood?p.roll-.08*Math.sin(p.roll):p.roll
  const x=near*q.x
  const y=q.y-finish({...p},'r').lift
  const z=guest?q.far:q.reach
  const side=x*Math.cos(p.yaw)-z*Math.sin(p.yaw)
  const ahead=x*Math.sin(p.yaw)+z*Math.cos(p.yaw)
  const up=y*Math.cos(pitch)+ahead*Math.sin(pitch)
  hand(p,near,weight,near*(side*Math.cos(roll)+up*Math.sin(roll))*Math.sqrt(stretch)-(felt?.3:wood?.307:.31),
    (up*Math.cos(roll)-side*Math.sin(roll))/stretch-(felt?.381:.37),
    (ahead*Math.cos(pitch)-y*Math.sin(pitch))*Math.sqrt(stretch)-(felt?.097:.1),
    guest?-.476:-.237-q.spin,'fist')
}

export const flatpack:Act=['Flat-pack fortress',({p,s,t,victim,spec})=>{
  const near=spec.cameraSide?(victim?opposite(spec.cameraSide):spec.cameraSide):s
  const far=opposite(near)
  const wood=!spec.style||spec.style==='court',felt=spec.style==='festival'
  const height=random(spec.seed,7),effort=random(spec.seed,5)
  const offer=beat(t,.026,.173,.251,.313)
  const one=accent(t,.261,first,.391)
  const two=accent(t,.39,second,.492)
  const reset=accent(t,.341,.381,.415)
  const stuck=accent(t,.434,.477,.504)
  const wind=twist(t)
  const release=accent(t,.487,.529,.574)
  const aim=ramp(t,.014,.133)
  p.left.compact=p.right.compact=true
  p.side=p.lift=0

  if(victim){
    // The customer complains of a squeak. Each turn of the repairer's
    // wrist bends the customer instead. At last the whole tower unwinds.
    const show=beat(t,.059,.157,.243,.283)
    const leap=arc(t,pop,fold)
    const small=ramp(t,.514,.607)
    const stop=accent(t,.579,fold,.649)
    const back=rebound(t)
    const alarm=accent(t,fold,peek,.691)
    const shutIn=ramp(t,.662,.69)
    const spin=ramp(t,.516,.577)
    p.aim=aim
    p.forward=-(apart-mark)*beat(t,.017,.132,pop,.543)
    p.yaw=near*(.352*aim-.084*show+.176*one+.188*two+.24*release+TAU*spin+.777*ramp(t,.551,.603))
    p.pitch=-.057*show+.113*one-.046*reset+.097*two-.059*stuck+.066*release
    p.roll=near*(-.08*show+.122*one-.041*reset+.161*two-.054*stuck+.173*release)
    p.lift=.081*arc(t,.347,.419)+(.671+.073*height)*leap+.183*back+.041*bounce(t)*ramp(t,pop,.562)
    p.stretch=1+.123*show-(.227+.034*effort)*one+.102*reset-.253*two+.205*stuck
      +.184*leap-.266*stop+.167*alarm-.348*shutIn
    p.scale=(1-.434*small)*(1-shutIn)
    p.headRoll=near*(.118*show+(.494+.191*effort)*one-.266*reset+.687*two-.161*stuck+.141*leap-.176*alarm)
    p.headPitch=.087*offer+.276*one-.192*reset+.271*two-.203*stuck-.163*leap+.255*stop-.101*alarm
    p.headYaw=near*(.33*offer+.211*one+.364*two+.209*stuck+.357*leap+.129*alarm)
    p.lookX=near*(-.557*show+.794*one-.667*two+.672*leap-.921*alarm)
    p.lookY=clamp(-.513*offer+.947*wind-.616*reset+.829*stuck-.94*leap+.921*alarm,-1)
    pin(p,near,t,true,wood,felt)
    hand(p,far,show,.066,.151,-.104,-.396,'point')
    hand(p,far,one,.097,.135,-.101,-.835,'open')
    hand(p,far,reset,.024,-.096,-.13,-.253)
    hand(p,far,two,.049,-.076,-.149,-.394,'open')
    const fly=beat(t,.529,.554,.564,.605)
    both(p,fly,.124,.124,-.145,-1.229,'open')
    hand(p,near,fly,.015,.025,.009)
    both(p,alarm,.108,.208,-.103,-.466,'open')
    blink(p,Math.max(one,two,stop,shutIn))
    emote(p,'sad',show)
    emote(p,'angry',one+two)
    emote(p,'oops',reset)
    emote(p,'shock',stuck+leap)
    emote(p,'scared',alarm)
  }else{
    const walk=ramp(t,.027,.135)
    const hop=stride(t)
    const strideIn=clamp(1-mark/Math.max(.01,spec.distance))
    const listen=accent(t,.041,.164,.257)
    const nose=accent(t,.188,grip,.31)
    const look=beat(t,.513,.576,.631,.684)
    // Follow the other rook up before peering into the box.
    const up=beat(t,.518,.544,.571,.608)
    const cheek=(wood?.345:felt?.231:0)*beat(t,.517,.559,.781,.843)
    const see=accent(t,.626,peek,.693)
    const crush=accent(t,seat,land,.84)
    const done=accent(t,.689,.761,.827)
    const jump=arc(t,shut,seat)
    const top=.371*phase(t,shut,seat)*(1-ramp(t,seat,land))
    const skip=accent(t,.81,echo,.919)
    const shame=accent(t,.853,.904,.993)
    // Catch the audience just as the squeak changes owners. Keep
    // the wider wooden portrait clear of the shoulder on the turn.
    const faceOut=(wood&&spec.photo?.22:1)*beat(t,.788,.858,.903,.981)
    const turn=beat(t,.493,.58,.924,.994)
    // Sit on the lid. The repairer's own hinge promptly squeaks.
    p.aim=aim*(1-ramp(t,.914,.996))
    p.advance=strideIn*walk*(1-hop)+hop
    p.forward=Math.min(0,spec.distance-mark)*walk*(1-hop)
    p.yaw=near*(.307*p.aim-.145*listen+.267*one-.166*reset+.271*two-.128*stuck-.091*turn+.173*done+.009*shame)
    p.pitch=.036*listen+.047*nose+.097*one-.127*reset+.106*two-.17*stuck-.041*release+.046*look-.067*see
      +.13*skip
    p.roll=near*(.093*listen-.037*nose-.075*one+.062*reset-.06*two+.067*release+.141*skip-.075*shame)
    p.lift=(.082+.19*strideIn)*arc(t,.026,.147)+.056*arc(t,.451,.504)+.099*arc(t,.519,.616)
      +(.477+.047*height)*jump+top
    p.stretch=1-.081*listen+.068*nose+.119*one-.114*reset+.151*two-.064*stuck+.137*release
      -.141*see+.087*jump-.166*crush-.214*skip+.079*shame
    p.headPitch=.166*listen+.161*nose-.211*wind+.171*reset-.242*stuck-.22*release+.269*look-.214*see-.581*up
      -.174*done+.138*skip-.22*shame-.145*faceOut
    p.headYaw=near*(.349*listen+.26*nose+.114*wind+.162*reset+.449*release+.518*look+.149*see+cheek
      +.383*done+.379*skip+.433*shame+(wood?.724:felt?.837:.711)*faceOut)
    p.headRoll=near*((.289+.123*effort)*listen-.122*nose+.196*wind-.242*reset-.171*stuck+.19*look
      -.201*done+.621*skip-.052*shame)
    p.lookX=near*clamp(.49*listen-.671*nose-.42*wind-.915*look-.76*see+.642*done-.914*skip+.79*shame,-1)
    p.lookY=-.361*offer+.684*wind-.729*reset+(.81*release-.922*look)*(1-up)+.926*up+.624*done+.938*skip-.355*shame
    pin(p,near,t,false,wood,felt)
    const loose=beat(t,pop,.558,.908,.971)
    hand(p,near,loose,.031,.151,.387,-.657)
    hand(p,near,accent(t,pop,.529,.574),.02,.037,.021,-.438)
    hand(p,near,see,.026,-.081,-.032)
    hand(p,near,done,.042,.081,.05,-.115)
    hand(p,near,skip,.016,-.04,-.031,-.732)
    hand(p,far,listen,.04,-.058,-.088,-.76)
    hand(p,far,wind,wood?.153:.119,wood?.091:.139,-.178,-.311,'open')
    hand(p,far,stuck,.021,-.088,-.112,-.527)
    hand(p,far,Math.max(release,look),.091,.091,-.084,-.52,'open')
    hand(p,far,done,.013,-.058,-.097,-.416)
    hand(p,far,skip,.044,-.012,-.049,-1.034,'open')
    if(felt){
      hand(p,far,up,.008,-.079,.037)
      hand(p,near,accent(t,.71,.76,.798),-.038,-.018,-.068)
      hand(p,far,accent(t,.502,.533,.568),-.015,-.075,.08)
    }
    hand(p,far,shame,.075,.067,-.069,-1.073,'open')
    blink(p,Math.max(wind,stuck,done,crush,skip))
    emote(p,'angry',listen)
    emote(p,'smug',nose+wind)
    emote(p,'oops',reset)
    emote(p,'angry',stuck)
    emote(p,'shock',release+look)
    emote(p,'scared',see)
    emote(p,'smug',done+crush)
    emote(p,'oops',skip+shame)
  }
  if(spec.photo){
    p.headPitch*=felt?.3:.41
    p.headRoll*=.45
    p.headYaw*=victim?.31:.46
  }
}]
