import type {Act} from '../choreography/duet'
import {accent,arc,beat,blink,both,clamp,emote,hand,opposite,ramp,random} from '../choreography/motion'
import {bounce,bothPeek,caught,close,feet,hide,land,last,nod,peek,run,shut,slam,stop,whisper} from './marks'

export const counting:Act=['Hide and seek',({p,s,t,victim,spec})=>{
  const near=spec.cameraSide?(victim?opposite(spec.cameraSide):spec.cameraSide):s
  const far=opposite(near)
  const felt=spec.style==='festival',wood=!spec.style||spec.style==='court'
  const turn=ramp(t,.016,.146)
  const nodOne=accent(t,.18,nod,.291)
  const nodTwo=accent(t,.288,shut,.405)
  const first=beat(t,.435,.473,peek,caught)
  const second=beat(t,.542,.57,bothPeek,.654)
  const gotYou=accent(t,.489,caught,.584)
  const delight=random(spec.seed,6),nerve=random(spec.seed,14)
  p.aim=turn
  p.side=0
  p.left.compact=p.right.compact=true
  if(victim){
    // He can't bear to keep his hiding place a secret. The first peek
    // is to tell the audience. The second is to catch the king at it.
    const scout=beat(t,.052,.116,.166,.232)
    const startle=accent(t,.147,.211,.289)
    const down=beat(t,.194,feet,.415,whisper)
    const up=beat(t,.401,whisper,.487,.526)
    const whispering=accent(t,whisper,.478,.515)
    const hush=beat(t,.379,.45,.488,.531)
    const catchHim=beat(t,.491,.533,.59,.626)
    const vanish=ramp(t,.579,slam)
    p.forward=0
    p.scale=hide(t)
    p.yaw=near*(1.314*turn-.853*scout+.294*startle+.158*down+.201*up-.326*catchHim+.224*vanish)
    p.pitch=-.11*startle-.038*down-.021*up-.043*gotYou
    p.roll=near*(.115*scout-.121*startle+.044*down+.093*up-.103*gotYou)
    p.lift=(.113+.078*nerve)*arc(t,.098,.206)+bounce(t)
    p.stretch=1+.092*startle-.174*down-.132*up-.139*catchHim-.223*vanish
    p.headYaw=near*(.812*scout+.524*startle-.282*nodOne+.16*nodTwo-.221*up-.548*catchHim+.183*vanish)
    p.headPitch=-.322*startle+.188*down-.122*up+.151*whispering-.154*gotYou+.231*vanish
    p.headRoll=near*((.207+.164*nerve)*scout-.204*startle+.165*down+.252*up-.223*gotYou)
    p.lookX=near*clamp(.862*scout-.818*startle-.24*down+.467*up-.884*catchHim,-1)
    p.lookY=clamp(.823*startle-.571*down+.216*up+.619*gotYou-.712*vanish,-1)
    hand(p,near,scout,.126,felt?.135:.225,.027,-.434,'point')
    hand(p,far,scout,.034,-.008,.012,-1.145)
    both(p,startle,.081,.195,-.081,-.327,'open')
    both(p,down,-.024,-.023,-.081,-.624)
    hand(p,near,hush,felt?-.058:wood?-.096:-.159,felt?.145:wood?.282:.295,
      felt?.226:wood?.268:.195,.346,'open')
    if(spec.photo)hand(p,near,hush,felt?.029:.079,felt?-.167:-.124,0)
    hand(p,far,hush,-.031,-.044,-.074,-1.026)
    if(wood)hand(p,near,hush*(1-hush),.11,-.146,.303)
    hand(p,near,catchHim,-.038,-.067,-.094,-.921)
    hand(p,far,catchHim,.019,.197,-.115,-1.341,'point')
    both(p,vanish,-.029,-.062,-.091,-.311,'open')
    blink(p,Math.max(down,vanish))
    emote(p,'scared',scout+down)
    emote(p,'shock',startle)
    emote(p,'smile',up)
    emote(p,'kiss',whispering)
    emote(p,'angry',catchHim)
    emote(p,'oops',vanish)
  }else{
    // Two solemn nods, then an enormous gap between the palms. Close it
    // with great dignity and immediately try the same thing again.
    const diagonal=spec.distance>1.3
    const setback=diagonal?(felt?1.414:1.382):stop
    const enter=ramp(t,.017,.158)
    const wind=beat(t,.017,.158,.612,.675)
    const add=setback-stop
    const mark=clamp(1-stop/Math.max(.001,spec.distance))
    const step=run(t)
    const peekOut=first+second
    const palms=beat(t,.043,close,.539,.641)
    const one=palms*(1-peekOut)
    const two=palms*(1-second)
    const listen=accent(t,.362,.429,.483)
    const gather=accent(t,.599,.679,.726)
    const jump=arc(t,.689,land)
    const sit=accent(t,.753,land,.853)
    const end=beat(t,.806,last,.927,.984)
    const look=accent(t,.856,.913,.964)
    p.aim*=1-ramp(t,.951,1)
    p.advance=mark*enter*(1-step)+step
    p.forward=Math.min(0,spec.distance-stop)*enter*(1-step)-add*wind
    p.yaw=near*(1.485*p.aim-.211*accent(t,.055,.105,.157)+.037*nodOne+.045*nodTwo+.171*listen-.136*first+.016*gotYou
      -.472*second-.673*gather-.429*jump+(felt||wood?.165:.479)*end)
    p.pitch=.016*nodOne+.012*nodTwo-.058*first+.007*gotYou-.084*second+.088*gather-.046*jump
    p.roll=near*(.069*nodOne-.007*nodTwo+.135*listen+.167*first+.016*gotYou+.079*second-.072*gather+.084*jump+.049*end)
    p.stretch=1-.099*nodOne-.108*nodTwo+.073*listen+.092*first-.067*gotYou+.092*second
      -.184*gather+(felt?.263:.179)*jump-.217*sit-.099*end
    p.lift=.081*arc(t,.019,.162)+(felt?.221:.329)*jump
    p.headYaw=near*(-.038*nodOne+.044*nodTwo-.067*listen-.025*first+.014*gotYou+.137*second+.342*gather+.712*jump+(felt||wood?.163:-.151)*end-.413*look)
    p.headPitch=.098*nodOne+.134*nodTwo-.046*listen+.097*first+.079*gotYou-.124*second+.156*gather-.151*jump+.154*sit-.08*end+.151*look
    p.headRoll=near*(.069*nodOne-.094*nodTwo+.123*listen+(.178+.151*delight)*first-.082*gotYou-.257*second+.271*jump-.167*end)
    p.lookX=near*clamp(-.98*first-.811*second+.451*jump+.446*end-1.209*look,-1)
    p.lookY=clamp(-.521*listen-.893*first+.217*second+.866*gather-.922*jump+.336*end-.611*look,-1)
    const centre=wood?-.165:felt?-.127:-.177
    const level=wood?.716:felt?.657:.565
    const front=wood?.331:felt?.393:.265
    const lift=.034*(nodOne+nodTwo)
    hand(p,near,one,centre,level+lift,front,.965,'open',.086)
    hand(p,far,two,centre,level+lift,front,.965,'open',.086)
    // Lead with the wrists. Keep them in front of both cheeks when
    // the king suddenly remembers he's supposed to have his eyes shut.
    hand(p,near,4*one*(1-one),.047,-.049,.146)
    hand(p,far,4*two*(1-two),.047,-.049,.146)
    if(spec.photo){
      hand(p,far,end,felt?0:wood?.061:.009,-.066,wood||felt?0:.027)
      if(wood||felt)both(p,palms,.018,-.055,.02)
      if(felt){
        p.pitch-=.049*(nodTwo+gotYou)
        both(p,4*palms*(1-palms),.025,-.026,.029)
        hand(p,far,first,.033,-.035,.009)
      }
    }
    hand(p,near,first,.065,.177,.019,-.472,'open')
    hand(p,far,second,.039,felt?.034:.257,-.097,-1.113,'point')
    hand(p,near,second,.083,.022,-.036,-1.642,'open')
    both(p,gather,-.05,-.039,.056,-.872)
    both(p,jump,-.031,felt?-.079:.035,-.068,-.342,'open')
    both(p,sit,-.031,-.04,-.083,-.924)
    hand(p,far,end,felt?-.198:-.148,felt?.177:wood?.342:.314,felt?.361:wood?.281:.213,.249,'point')
    if(felt)hand(p,far,end*(1-end),-.195,-.144,.316)
    hand(p,near,end,-.074,-.054,-.089,-1.005)
    blink(p,Math.max(one,sit))
    emote(p,'smile',turn)
    emote(p,'smug',first)
    emote(p,'oops',gotYou)
    emote(p,'shock',second+gather)
    emote(p,'scared',jump)
    emote(p,'smug',end)
  }
  if(spec.photo){
    p.headYaw*=.45
    p.headPitch*=.41
    p.headRoll*=.53
  }
}]
