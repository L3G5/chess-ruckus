import { accent, beat, blink, emote, wave } from '../choreography/motion'
import type { Book, Play } from './actor'

const cough:Play=a=>{
  const {i,p,t}=a
  const spasm=a.hit(1.042,1.177,1.315)+a.hit(3.036,3.153,3.273)+a.hit(3.26,3.38,3.525)
  const show=a.on(2.06,2.533,2.762,3.329)
  const bad=a.on(2.565,2.959,3.447,3.723)
  const dose=a.hit(4.061,4.223,4.34)+a.hit(4.328,4.472,4.636)
  const offer=a.on(4.536,4.842,5.608,6.19)
  const answer=a.at(6.051,6.265)
  if(i===0){
    const note=a.on(3.641,4.106,4.547,4.808)
    const focus=a.on(.012,.323,.618,1.124)
    a.voice(1,.31)
    a.head(.783-.647*note+.107*answer,.316*note-.121*answer,-.211*focus)
    a.x=.077*offer
    p.stretch-=.057*note+.081*spasm
    p.pitch+=.107*focus-.075*spasm
    p.headRoll-=.154*show
    a.arm(1,show,.196,.534,.198,.294,'fist')
    a.arm(-1,1,.157-.176*offer,.434+.082*note+.116*offer,.28,-.596)
    a.arm(1,focus,.153,.597,.187,.634,'fist')
    a.arm(1,note,.046+.051*wave(t,4.314),.583-.064*dose,.305,1.061,'fist')
    a.point(1,answer,.62)
    emote(p,'smug',answer)
    emote(p,'angry',bad)
    return
  }
  if(i===1){
    const hide=a.on(.751,1.069,1.372,1.776)+a.on(2.68,3.003,3.513,3.847)
    const beg=a.on(3.472,3.636,3.97,4.463)
    const me=a.on(4.963,5.271,5.648,6.022)
    const see=a.at(6.198,6.474)
    a.voice(-1,.365)
    a.head(-.781+1.624*show+1.64*see,.168*spasm+.138*dose-.154*me,.164*beg)
    p.pitch+=.171*spasm+.081*beg
    p.stretch+=-.157*spasm+.116*me+.085*see
    p.roll+=.071*offer
    a.z=.18*beg+.155*offer
    a.arm(1,hide,.113,.537,.36,.522,'fist')
    a.both(beg,.176,.516,.298,-.713)
    a.arm(-1,offer,.372,.482,.238,-1.02)
    a.chest(1,me)
    a.arm(-1,see,.163,.491,.316,.178)
    blink(p,spasm)
    emote(p,'scared',hide+beg)
    emote(p,'smile',see)
    return
  }
  const pride=a.on(.471,1.098,2.781,3.364)
  const signal=a.hit(1.171,1.476,1.846)
  const curious=a.on(3.674,4.329,5.594,6.408)
  const collapse=a.at(6.347,6.717)
  a.voice(-1,.487)
  a.z=.249*bad
  a.lead(2.584,2.959,.101)
  a.head(-.823+.526*pride+.736*collapse,-.118*pride+.134*curious,.264*collapse)
  p.stretch+=.067*pride-.184*collapse
  p.roll+=.084*curious
  p.headPitch+=.175*signal
  a.arm(-1,signal,.219,.543,.213,-.114,'point')
  a.chest(1,pride)
  a.point(-1,show)
  a.arm(-1,curious,.213,.554,.186,.327,'fist')
  a.both(collapse,.341,.345,.146,-.947)
  emote(p,'smug',pride)
  emote(p,'shock',collapse)
}

const shuttle:Play=a=>{
  const {i,p,t}=a
  const first=a.at(.45,.91),second=a.at(2.52,2.96),third=a.at(4.4,4.81)
  const dot=a.at(4.706,5.185)
  const turn=a.at(5.217,5.368)-2*a.at(5.409,5.539)+2*a.at(5.601,5.731)-2*a.at(5.774,5.904)
  const nod=a.hit(5.311,5.381,5.442)+a.hit(5.485,5.559,5.626)+a.hit(5.66,5.742,5.817)+a.hit(5.827,5.916,5.994)
  if(i===1){
    const formal=a.on(1.02,1.312,1.45,1.854)
    const polite=a.on(3.013,3.204,3.372,3.58)
    const tired=a.at(2.658,3.147)
    a.voice(1,.248)
    a.x=-.381+.762*(first-second+third)-.381*dot
    a.z=.431-.424*dot
    const flying=a.lead(.45,.91,.283)+a.lead(2.52,2.96,.233)+a.lead(4.4,4.81,.153)
    a.head(-.782+1.564*(first-second+third)-.782*dot+1.344*turn,
      .197*formal+.149*polite+.244*nod-.183*dot,-.129*tired*(1-dot),.376)
    p.pitch+=.167*formal+.11*polite+.146*nod
    p.roll+=.191*flying*(1-2*a.on(2.118,2.438,3.162,3.83))-.119*turn
    p.stretch+=-.114*tired+.173*dot
    a.both(flying,.311,.613,.131,-.273)
    a.chest(-1,formal)
    a.chest(1,polite)
    a.both(dot,.281,.377+.112*nod,.181,-.793)
    emote(p,'smile',formal+dot)
    emote(p,'sad',tired*(1-dot))
    return
  }
  const s=i===0?1:-1
  const send=i===0?a.hit(.135,.449,.763)+a.hit(4.145,4.4,4.652):a.hit(2.198,2.52,2.857)
  const grab=i===0?a.on(-.265,.095,.273,.482)+a.on(2.631,2.941,4.116,4.392)
    :a.on(.578,.897,2.158,2.504)+a.on(4.478,4.781,4.923,5.183)
  const echo=nod*(i===0?Math.max(-turn,0):Math.max(turn,0))
  const see=a.hit(5.052,5.307,5.516)
  const nodBack=i===0?a.hit(3.149,3.391,3.642):a.hit(1.32,1.548,1.922)
  const next=i===0?a.hit(1.356,1.791,2.122):a.hit(3.188,3.518,3.872)
  a.voice(s,.363)
  a.x=s*(.086*send-.093*grab)
  a.z=-.111*grab
  a.head(s*(.862-.312*dot),.152*grab-.113*send+.102*echo,s*.169*see)
  p.roll+=s*(.093*grab-.144*send+.037*echo)
  p.stretch+=.135*send-.119*grab+.062*echo
  a.both(grab+echo,.239,.416,.213,-.683)
  a.arm(s,send,.423,.655,.179,-.833)
  p.headPitch+=.181*nodBack
  a.arm(s,next,.336,.513,.184,-.341)
  emote(p,'smile',grab)
  emote(p,'oops',dot)
}

const mirror:Play=a=>{
  const {p,i,t}=a
  if(i===0){
    const point=a.on(-.263,.174,.678,1.109)
    const listen=a.on(1.283,1.647,2.642,3.125)
    const watch=a.on(2.656,3.167,4.346,4.817)
    const ask=a.at(6.517,6.786)
    const feast=a.on(5.217,5.553,5.831,6.266)
    const echo=a.hit(2.021,2.367,2.73)+a.hit(4.084,4.358,4.771)
    a.voice(1,.49)
    a.head(.842-.664*echo,.111*listen-.177*watch,-.199*echo)
    p.roll-=.104*watch+.066*ask
    p.stretch+=.115*echo+.117*ask
    a.point(1,point,.672)
    a.chest(-1,listen)
    a.arm(-1,watch,.12,.598,.248,.71,'fist')
    a.arm(1,ask,.319,.696,.117,-.207,'point')
    p.headRoll-=.168*feast
    a.chest(1,feast)
    emote(p,'smile',feast)
    emote(p,'oops',echo)
    emote(p,'smile',ask)
    return
  }
  // Same performance one whole line later, including which hand to use.
  // A quiet pause at the end of the second copy is part of the trick.
  const u=t-i
  const shrug=beat(u,-.094,.209,.631,.974)
  const crest=accent(u,.254,.421,.663)
  const idea=beat(u,1.931,2.119,2.64,2.906)
  const eye=accent(u,2.183,2.354,2.639)
  const boast=beat(t,5,5.284,5.712,6.118)
  const order=a.at(6.138,6.486)
  const collapse=a.at(6.423,6.853)
  a.head(-.714+.491*shrug+.689*idea+.297*crest,-.11*shrug+.131*eye,.213*shrug-.287*idea)
  p.roll+=.077*crest-.095*eye
  p.stretch+=-.137*shrug+.114*crest+.127*idea
  a.arm(1,shrug,.327,.527+.132*crest,.159,-.882)
  a.arm(-1,shrug,.367,.616-.113*crest,.126,-.527)
  a.arm(1,idea,.106,.528,.289,.514,'fist')
  a.arm(-1,eye,.313,.67,.194,-.223,'point')
  blink(p,accent(u,.477,.548,.619)+accent(u,2.411,2.464,2.545))
  emote(p,'oops',shrug)
  emote(p,'smug',idea)
  if(i===1){
    const unsure=a.on(.038,.321,.639,.892)
    const first=a.on(2.03,2.336,2.623,2.911)
    const second=a.on(4.018,4.218,4.74,5)
    p.headYaw+=.643*(first+second)
    p.yaw+=.381*(first+second)
    p.headRoll-=.201*unsure
    p.headPitch+=.162*first-.148*second
    p.stretch+=.103*first+.101*second
    a.chest(-1,unsure)
    a.arm(1,first,.177,.436,.189,.583)
    a.point(1,second,.563)
    emote(p,'shock',first)
    emote(p,'smile',second)
    const wait=a.at(5.447,5.884)
    p.headYaw+=.768*wait-.435*collapse
    p.yaw+=.431*wait
    p.headRoll+=.212*collapse
    p.pitch-=.092*boast
    p.stretch+=.147*boast-.206*collapse
    a.chest(1,boast)
    a.arm(-1,boast,.348,.543,.167,-.776)
    a.both(collapse,.312,.302,.148,-.812)
    emote(p,'smug',boast+wait)
    emote(p,'shock',collapse)
    return
  }
  const innocent=a.on(.126,.341,.712,1.077)
  const study=a.on(1.084,1.261,1.578,1.875)+a.on(3.051,3.301,3.634,3.912)
  const listen=a.on(5.061,5.234,5.631,5.886)
  p.headYaw+=.467*innocent
  p.headRoll+=.157*study
  p.roll+=.075*study
  p.stretch+=.083*study-.079*listen
  a.both(innocent,.242,.427,.171,-.816)
  a.arm(-1,listen,.235,.567,.074,.311)
  emote(p,'oops',innocent)
  emote(p,'smile',listen)
  const prepare=a.hit(5.643,6.032,6.273)
  a.chest(1,prepare)
  p.headYaw+=.319*order
  p.stretch+=.071*prepare+.115*order
  a.lead(6.126,6.448,.143)
  a.both(order,.216,.454,.223,-.728)
  emote(p,'smug',prepare)
  emote(p,'smile',order)
}

export const echo:Book={cough,shuttle,mirror}
