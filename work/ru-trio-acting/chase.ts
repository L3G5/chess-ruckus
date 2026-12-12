import { blink, emote, wave } from '../choreography/motion'
import type { Book, Play } from './actor'

const hitch:Play=a=>{
  const {i,p,t}=a
  const flag=a.on(-.127,.128,.713,1.298)
  const hail=a.on(2.889,3.293,3.581,3.95)
  const caught=a.at(4.243,4.66)
  if(i===0){
    const watch=a.on(.866,1.461,2.545,2.969)
    const step=a.hit(4.33,4.697,4.963)
    a.voice(1,.531)
    const fan=wave(t,2.572)*flag
    a.head(.832-.754*hail-.612*caught,.096*watch-.139*hail,-.179*watch)
    p.roll+=.068*fan-.074*watch+.122*step
    p.stretch+=.118*flag-.126*caught
    a.arm(1,flag,.351+.071*fan,.721+.057*fan,.213,-.642-.756*fan)
    a.arm(-1,watch,.21,.658,.219,.37)
    a.point(-1,hail,.674)
    a.both(caught,.332,.471,.134,-1.046)
    emote(p,'oops',caught)
    return
  }
  if(i===1){
    const dodge=a.on(.056,.496,.72,1.459)
    const hear=a.on(1.658,2.106,2.684,3.238)
    const aha=a.on(3.31,3.61,4.06,4.532)
    const turn=a.at(3.948,4.243)
    a.voice(-1,.328)
    a.x=-.184*dodge+.37*caught
    a.z=.362*dodge+.249*caught+.173*hear
    a.lead(.085,.531,.225)
    a.lead(.874,1.368,.127)
    a.lead(4.243,4.66,.34)
    a.head(.853-1.784*a.at(1.295,1.799)+1.807*turn,.123*hear-.149*aha,.198*hear-.119*turn)
    p.roll+=.112*dodge+.099*hear-.143*turn+.192*caught
    p.stretch+=.153*aha-.075*hear
    a.both(dodge,.233,.516,.122,.207,'fist')
    a.arm(-1,hear,.296,.676,.214,-.136)
    a.chest(1,aha)
    a.both(turn,.271,.566,.267,-.775)
    emote(p,'smug',dodge)
    emote(p,'shock',aha)
    emote(p,'smile',turn)
    return
  }
  const chase=a.on(-.6,.147,.688,1.321)
  const pant=a.on(.685,1.092,1.617,2.416)
  const breath=wave(t,3.13)*pant
  const hope=a.on(3.143,3.425,3.758,4.103)
  const open=a.at(4.172,4.491)
  const bump=a.hit(4.501,4.699,4.925)
  a.voice(-1,.528)
  a.x=.037*chase-.147*chase*a.at(.268,.561)+.112*caught
  a.z=-.173*chase-.14*open
  a.head(-.896+.619*pant+.631*caught,.227*pant+.057*breath-.256*open,-.119*chase)
  p.roll+=.119*chase-.155*bump
  p.pitch+=.134*pant
  p.headPitch-=.138*hope
  a.arm(1,hope,.134,.534,.233,.716,'fist')
  p.stretch+=.054*breath-.136*pant+.067*open-.154*bump
  a.lead(.222,.613,.121)
  a.arm(-1,chase,.393,.513,.282,-.931)
  a.both(pant,.171,.344+.058*breath,.219,.581)
  a.both(open,.25,.576+.091*bump,.247,-.53)
  emote(p,'sad',pant)
  emote(p,'shock',open)
}

const witness:Play=a=>{
  const {i,p,t}=a
  const hoof=a.hit(1.236,1.469,1.734)
  const swear=a.on(1.836,2.159,2.721,3.315)
  const ask=a.on(2.887,3.195,3.658,4.059)
  const mount=a.at(4.251,4.547)
  const step=a.hit(4.439,4.54,4.661)+a.hit(4.632,4.72,4.857)
  if(i===0){
    const search=a.on(-.347,.122,.436,.814)
    const look=a.on(1.135,1.446,1.668,2.156)
    const stare=a.at(4.565,4.869)
    a.voice(1,.592)
    a.head(.872-1.564*search-.85*stare,.239*look-.135*search-.136*stare,-.148*ask)
    p.roll-=.108*look
    a.point(-1,search,.612)
    a.chest(1,look)
    a.point(1,ask,.593)
    a.arm(-1,stare,.097,.553,.269,.481)
    p.stretch+=.087*ask-.118*stare
    emote(p,'angry',look)
    emote(p,'shock',stare)
    return
  }
  if(i===1){
    const deny=a.on(.714,1.076,1.671,1.979)
    const relief=a.on(2.138,2.551,3.012,3.559)
    const stop=a.on(3.371,3.628,4.127,4.343)
    const climb=a.on(4.263,4.512,4.712,4.948)
    const sinking=a.at(4.712,4.92)
    a.voice(-1,.387)
    a.head(-.854+1.653*a.at(1.73,2.236)-.763*sinking,.529*hoof-.117*relief+.158*mount,-.12*ask)
    p.pitch+=.086*hoof+.037*step
    p.stretch+=.104*relief-.166*sinking-.079*climb
    a.x=.064*mount+.819*climb
    a.z=.155*hoof-.51*a.on(4.235,4.469,4.713,4.949)
    a.lead(1.244,1.619,.144)
    a.lead(4.287,4.928,.327)
    a.both(deny,.326,.442-.171*hoof,.183,-1.076-1.245*hoof,'point')
    a.chest(-1,relief)
    a.arm(1,stop,.32,.581,.19,-.313+.713*wave(t,2.463))
    a.both(climb,.371,.532+.071*step,.12,-.772)
    a.chest(-1,sinking)
    blink(p,a.hit(2.369,2.549,2.72))
    emote(p,'smile',relief)
    emote(p,'scared',ask+sinking)
    return
  }
  const eager=a.on(.416,1.034,1.448,1.936)
  const back=a.on(3.912,4.297,4.692,4.96)
  a.voice(-1,.481)
  a.head(-.797+.691*swear+1.391*back,.146*hoof-.174*swear,.117*ask)
  p.yaw+=.478*back
  p.stretch+=.147*swear-.204*mount-.04*step
  p.pitch+=.179*mount
  p.roll+=.091*ask
  a.z=-.128*eager+.448*mount
  a.x=-.188*mount
  a.arm(1,eager,.364,.638+.068*wave(t,2),.134,-.108)
  a.arm(1,swear,.297,.683,.194,-.114)
  a.chest(-1,swear)
  a.arm(-1,back,.236,.622,.101,.131,'point')
  emote(p,'smile',eager+mount)
  emote(p,'oops',ask)
}

const portrait:Play=a=>{
  const {i,p}=a
  const free=a.at(3.294,3.684)
  const flash=a.hit(4.137,4.224,4.413)
  const back=a.at(5.167,5.713)
  if(i===0){
    const study=a.on(.127,.626,1.571,2.087)
    const shoot=a.on(2.776,3.426,4.437,4.826)
    const click=a.hit(4.091,4.228,4.389)
    a.voice(1,.271)
    a.head(.756-.351*shoot,.154*study-.121*shoot,.163*study-.175*back)
    a.z=.124*shoot
    p.pitch+=.056*study-.071*flash+.064*back
    p.stretch+=.132*shoot+.059*click
    a.both(1,.149,.396+.132*study+.171*shoot-.038*click,.269,-.343,'fist')
    emote(p,'smug',shoot+back)
    return
  }
  if(i===1){
    const bow=a.on(2.81,3.119,3.228,3.48)
    const shy=a.on(2.072,2.427,2.631,2.969)
    const wave=a.on(.168,.49,.9,1.497)
    const duck=a.on(4.139,4.287,4.464,4.861)
    a.voice(1,.379)
    a.x=.674-.972*free+.398*back
    a.z=.56-.263*free+.162*back
    a.lead(3.294,3.684,.201)
    a.head(.183+.821*shy-.712*bow+.763*free-.741*back,.238*bow-.122*shy,-.141*back)
    p.pitch+=.127*bow
    p.stretch+=.157*(1-free)+.138*back-.097*duck
    p.headRoll+=.159*duck
    a.arm(-1,duck,.229,.535,.197,.219)
    a.arm(-1,wave,.351,.611,.143,-.262)
    a.chest(1,bow)
    a.both(shy,.171,.465,.213,.122)
    blink(p,flash)
    emote(p,'smile',wave+back)
    emote(p,'shock',a.on(4.135,4.358,4.704,5.192))
    return
  }
  const peek=a.on(.065,.293,.586,1.662)
  const order=a.on(1.871,2.132,2.711,3.275)
  const pose=a.on(3.244,3.776,4.124,4.321)
  const recoil=a.on(4.202,4.327,4.672,5.254)
  a.voice(-1,.481)
  a.x=-.401+.231*free-.799*back
  a.z=-.418+.299*free-.374*back
  a.lead(4.225,4.612,.163)
  a.head(-.747+.719*pose+.768*back,.116*order-.182*pose,.218*peek-.157*back)
  p.roll+=-.204*peek+.125*order-.153*recoil-.116*back
  p.stretch+=.122*peek-.11*(1-free)+.156*pose-.178*back
  a.point(-1,order,.413)
  a.both(pose,.159,.453,.184,.571,'fist')
  a.both(recoil,.218,.649,.249,-.234)
  a.both(back,.151,.584,.283,.142)
  blink(p,flash)
  emote(p,'smile',pose)
  emote(p,'scared',recoil)
  emote(p,'sad',back)
}

export const chase:Book={hitch,witness,portrait}
