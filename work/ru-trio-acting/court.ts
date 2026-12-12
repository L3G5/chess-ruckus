import { blink, emote, phase, wave } from '../choreography/motion'
import { doze } from '../ru-acting/business'
import type { Book, Play } from './actor'

const promotion:Play=a=>{
  const {i,p,t}=a
  const pass=a.at(.38,.86)
  const check=a.on(.847,1.202,1.619,2.15)
  const whisper=a.on(2.79,3.228,3.666,4.172)
  const call=a.at(5.066,5.302)
  if(i===0){
    const wait=a.on(-.548,-.08,.628,.98)
    const surprise=a.hit(.751,.939,1.161)
    const seek=a.on(1.336,1.709,2.291,2.753)
    const ask=a.on(3.93,4.233,4.594,5.067)
    const melt=a.at(5.388,5.827)
    a.voice(1,.539)
    a.head(.793-.621*melt,-.147*wait+.299*pass-.179*seek+.123*whisper,.141*ask-.188*melt)
    p.roll+=.106*surprise-.101*whisper
    p.stretch+=.162*surprise+.084*seek-.123*melt
    a.x=-.116*check
    a.both(wait,.238,.537,.243,-.701)
    a.arm(1,seek,.203,.694,.256,.237)
    a.arm(-1,ask,.351,.511,.137,-.713)
    a.chest(-1,melt)
    emote(p,'smile',wait)
    emote(p,'shock',check+seek)
    emote(p,'sad',melt)
    return
  }
  if(i===1){
    const head=a.on(.967,1.328,1.747,2.141)
    const sink=a.at(.521,.918)
    const nod=a.hit(5.56,5.761,5.964)
    const ashamed=a.on(4.041,4.436,4.681,5.159)
    const dial=a.hit(5.281,5.438,5.582)+a.hit(5.566,5.693,5.802)
    a.voice(-1,.448)
    a.x=.302-.568*pass+.203*a.at(1.75,2.44)-.097*whisper
    a.z=.242+.241*pass-.294*a.at(1.75,2.44)
    a.lead(.38,.86,.359)
    a.head(.622-1.479*pass+1.594*a.on(1.671,2.178,2.518,3.014)+.78*call,
      -.103-.143*head+.318*call,.226*call)
    p.stretch+=.118-.204*sink-.06*call
    p.headPitch+=.213*ashamed
    a.chest(1,ashamed)
    p.roll-=.12*a.hit(.33,.585,.894)
    a.both(1-sink,.327,.489,.154,-.397)
    a.both(head,.247,.69,.067,.191)
    a.arm(-1,whisper,.154,.465,.257,.127,'point')
    a.arm(1,call,.253,.531-.041*nod,.113,.121,'fist')
    a.arm(-1,call,.243-.071*dial,.419-.111*dial,.219,-1.423-.643*dial,'point')
    blink(p,nod)
    emote(p,'smug',1-sink)
    emote(p,'shock',head)
    emote(p,'sad',a.at(2.256,2.661))
    return
  }
  const fling=a.on(.084,.379,.512,.916)
  const shrug=a.on(1.821,2.194,2.66,3.094)
  const listen=a.on(3.077,3.463,4.683,5.083)
  const hush=a.at(5.507,5.847)
  a.voice(-1,.391)
  a.head(-.903+.586*shrug,.103*pass+.082*listen,-.263*shrug)
  p.roll+=.121*fling+.083*listen
  p.pitch+=.12*listen-.126*hush
  p.stretch+=.09*fling-.115*shrug-.133*hush
  a.both(fling,.265,.654,.235,-.741)
  a.both(shrug,.356,.58+.032*wave(t,1.653),.165,-1.07)
  a.arm(-1,shrug,.363,.69,.167,-1.331)
  a.arm(-1,listen,.239,.564,.069,.271)
  a.arm(1,hush,.105,.532,.274,.231,'point')
  emote(p,'smile',fling)
  emote(p,'oops',hush)
}

const pony:Play=a=>{
  const {i,p,t}=a
  const count=a.on(1.022,1.119,1.796,1.916)
  const tick=Math.abs(wave(phase(t,1.06,1.87)))
  const result=a.on(1.923,2.263,2.762,3.103)
  const whinny=a.on(3.106,3.288,3.613,3.884)
  const guilty=a.at(3.614,4.127)
  if(i===0){
    const measure=a.on(-.201,.28,.611,1.117)
    const stare=a.at(3.429,3.764)
    const recoil=a.hit(3.246,3.422,3.636)
    const doubt=a.on(4.178,4.494,4.766,5.027)
    a.voice(1,.519)
    a.head(.884-.864*recoil,.153-.169*measure+.079*count*tick-.143*stare,-.218*result)
    p.roll+=.172*recoil-.092*result
    p.stretch+=.109*measure-.106*stare
    a.arm(1,measure,.373,.717,.133,-1.222)
    a.chest(-1,count)
    a.arm(1,result,.339,.458,.227,-.972)
    a.both(recoil,.18,.547,.242,-.232)
    a.point(1,guilty,.55)
    p.headRoll+=.17*doubt
    a.arm(-1,doubt,.139,.529,.249,.57,'fist')
    emote(p,'smile',result)
    emote(p,'shock',recoil+stare)
    emote(p,'angry',guilty)
    return
  }
  if(i===1){
    const proud=a.on(.072,.483,.648,.984)
    const prepare=a.on(2.268,2.883,3.033,3.313)
    const encore=a.at(4.312,4.589)
    a.voice(1,.193)
    a.head(-.793+.754*count+.812*whinny+1.632*guilty,-.106+.184*tick-.279*whinny,-.218*prepare)
    p.stretch+=.054*tick-.157*prepare+.14*whinny
    p.pitch+=.099*prepare-.148*whinny
    a.z=.166*whinny+.128*encore
    a.lead(3.22,3.63,.326)
    a.lead(4.536,4.873,.109)
    p.headRoll+=.148*proud
    a.chest(1,proud)
    a.arm(-1,count,.169,.47,.231,-.735)
    a.arm(1,count,.162-.063*tick,.598-.133*tick,.254,1.06,'point')
    a.both(prepare,.194,.262,.198,.511,'fist')
    a.arm(-1,whinny+encore,.198,.594+.104*wave(t,2.853),.228,.512,'fist')
    a.arm(1,whinny+encore,.198,.594-.104*wave(t,2.853),.228,.512,'fist')
    blink(p,whinny)
    emote(p,'smug',count)
    emote(p,'smile',whinny+guilty)
    return
  }
  const catchOn=a.on(3.23,3.398,3.605,3.993)
  const no=a.on(3.929,4.217,4.586,4.92)
  const nervous=a.on(.337,.79,2.126,2.688)
  a.voice(-1,.479)
  a.head(-.827+.392*catchOn+.107*no*wave(t,2.116),.118*nervous-.306*catchOn,.168*result)
  p.stretch+=.026*tick-.138*guilty
  p.headYaw-=.171*tick
  p.roll-=.13*guilty
  a.lead(3.367,3.736,.16)
  a.chest(-1,nervous)
  a.arm(1,nervous,.224,.593,.234,.612,'fist')
  a.both(catchOn,.203,.587,.219,.531,'fist')
  a.arm(-1,no,.334,.691,.171,-.131,'point')
  a.arm(1,no,.33,.584,.233,-.197)
  emote(p,'oops',nervous)
  emote(p,'smile',catchOn)
  emote(p,'scared',guilty)
}

const snooze:Play=a=>{
  const {i,p,t}=a
  const asleep=a.on(.172,.574,2.862,3.243)
  const wake=a.on(2.864,3.23,3.764,4.237)
  const done=a.on(3.86,4.184,4.594,4.921)
  const jaw=a.at(5.151,5.572)
  if(i===0){
    const insight=a.on(.864,1.219,1.701,2.234)
    const prepare=a.at(1.316,2.164)
    const watch=a.on(2.177,2.489,2.941,3.139)
    a.voice(1,.523)
    a.x=-.472*prepare
    a.z=.329*prepare
    a.head(.829-.709*insight,.15*asleep-.184*watch,-.204*jaw)
    p.pitch+=.073*asleep+.14*done
    p.stretch+=.152*insight-.126*watch
    a.point(1,insight,.26)
    a.arm(-1,insight,.293,.647,.19,-.317,'point')
    a.chest(1,watch)
    a.arm(1,done,.389,.491,.223,-.889)
    a.both(jaw,.274,.483,.172,-.886)
    emote(p,'smile',insight+done)
    emote(p,'scared',watch)
    emote(p,'oops',jaw)
    return
  }
  if(i===1){
    const snore=wave(t-.73,.98)*asleep
    const question=a.on(3.117,3.334,3.629,4.149)
    a.voice(-1,.47)
    a.head(.582-1.442*a.at(3.36,3.71)+.818*jaw,-.084*snore+.144*question,.093*snore-.184*jaw)
    doze(p,1,asleep)
    p.stretch+=.051*snore+.123*done-.102*jaw
    a.arm(-1,wake,.193,.622,.268,.651,'fist')
    a.arm(-1,jaw,.249,.598,.19,.487)
    a.arm(1,jaw,.321,.427,.147,-.84)
    blink(p,a.hit(3.233,3.376,3.54))
    emote(p,'shock',done)
    emote(p,'smile',jaw)
    return
  }
  const quiet=a.on(1.673,2.09,2.236,2.516)
  const wait=a.on(.323,.611,.817,1.342)
  const u=phase(t,2.19,3.04)
  const feet=Math.abs(wave(u,2))
  const sneak=a.on(2.066,2.279,2.906,3.171)
  const turn=a.at(2.468,2.904)
  a.voice(-1,.227)
  a.x=-1.962*a.at(2.291,2.938)
  a.z=-.915*a.at(2.19,2.414)+.498*a.at(2.842,3.04)
  a.head(-.799+1.647*turn-.862*jaw,.094*quiet-.184*sneak,-.166*wake)
  p.roll+=.111*wave(u,2)
  p.headRoll-=.19*wait
  a.arm(1,wait,.217,.463,.147,.359)
  p.lift+=.109*feet
  p.stretch+=.091*feet-.157*wake
  a.arm(-1,quiet,.091,.573,.287,.139,'point')
  a.arm(-1,sneak,.292,.515+.097*wave(u,2),.246,-.38)
  a.arm(1,sneak,.292,.515-.097*wave(u,2),.246,-.38)
  a.both(wake,.183,.433,.214,.843,'fist')
  a.chest(-1,done)
  a.arm(1,jaw,.197,.507,.241,.132)
  emote(p,'oops',asleep)
  emote(p,'scared',wake)
  emote(p,'smug',done)
  emote(p,'shock',jaw)
}

export const court:Book={promotion,pony,snooze}
