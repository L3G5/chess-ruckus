import { wave } from '../choreography/motion'
import type { Book, Play } from './actor'

// She was hoping for a signature. He was expecting to be in the papers.
const slip:Play=a=>{
  const {t,i,p}=a
  const offer=a.on(.016,.32,3.84,4.19)
  const sign=a.on(.92,1.293,2.105,2.401)
  const bat=a.hit(1.986,2.19,2.417)
  const ask=a.on(2.893,3.251,3.716,4.223)
  const fiddle=a.at(4.049,4.31)
  const bow=(a.hit(4.19,4.31,4.49)-a.hit(4.31,4.49,4.65)+a.hit(4.49,4.65,4.81)-a.at(4.65,4.81))
  if(i===0){
    const lie=a.on(2.28,2.546,2.823,3.269)
    const swallow=a.hit(3.43,3.786,4.127)
    const panic=a.hit(1.137,1.434,1.827)
    p.headPitch+=.234*panic
    p.headRoll+=.127*panic
    a.x=.077*offer
    a.look(.918-.624*fiddle-.795*swallow,-.203*offer+.368*swallow+.14*fiddle,-.157*swallow-.344*fiddle)
    p.stretch+=.112*offer-.158*swallow-.057*bow
    p.roll+=.114*lie-.102*bat+.097*bow
    a.hand(1,1,.245+.103*offer,.271+.265*offer-.105*bat,.275+.092*offer,-.41,'fist')
    a.heart(-1,offer)
    a.hand(-1,bat,-.127,.601,.467,.978)
    a.hand(-1,lie,.284,.727,.196,-.093,'point')
    a.hand(1,fiddle,.391,.626,.302,-1.29,'fist')
    a.hand(-1,fiddle,.154+.229*bow,.522-.098*bow,.393,.226,'fist')
    a.face('smile')
    a.face('scared',bat+swallow+sign)
    a.face('smug',lie)
    a.face('sad',fiddle)
    a.shut(.96*fiddle)
    return
  }
  const proud=a.hit(.667,1.108,1.501)
  const recoil=a.hit(2.105,2.282,2.791)
  const noise=a.at(4.32,4.61)
  a.look(-.874+.584*proud+.77*noise,.176*offer-.282*proud-.253*recoil,.272*ask-.21*noise)
  p.roll+=.127*ask-.15*recoil-.113*noise
  p.stretch+=.077*proud-.079*ask+.108*recoil-.149*noise
  a.heart(1,proud)
  a.hand(-1,sign,.401+.054*wave(t,3.047),.708-.119*a.hit(1.216,1.38,1.569),.326,.466,'point')
  a.hand(-1,recoil,.248,.697,.283,.314)
  a.hand(1,ask,.383,.493,.174,-1.109)
  a.both(noise,.239,.778,.129,.184,'point')
  a.face('smug')
  a.face('shock',recoil)
  a.face('oops',ask)
  a.face('scared',noise)
  a.shut(noise)
}

// The king takes elaborate precautions against seeing the next jump.
const blind:Play=a=>{
  const {i,p}=a
  const clamp=a.on(1.156,1.43,4.213,4.462)
  const crouch=a.on(.093,.47,1.179,1.477)
  const pry=a.hit(2.103,2.28,2.432)+a.hit(2.42,2.58,2.782)
  const sure=a.on(2.887,3.162,3.677,4.122)
  const free=a.at(4.254,4.662)
  const wriggle=.039*pry-.028*sure
  if(i===0){
    const grip=a.on(1.599,1.947,4.224,4.448)
    p.headRoll-=.133*a.hit(3.209,3.55,3.923)
    const clear=a.at(4.584,4.833)
    a.x=.105*clamp-.113*free
    a.z=.036+.019*clamp+.103*free
    a.look(.836-.53*clamp+.139*clear,-.118*crouch+.089*pry,-.143*crouch+.163*pry-.125*clear)
    p.roll+=-.144*clamp+.094*pry-.111*free
    p.stretch+=-.211*crouch-.039*clamp+.059*pry+.086*clear
    p.pitch+=.164*crouch
    const flight=a.hop(4.27,4.68,.329)
    a.both(crouch,.319,.251,-.055,-1.955,'fist')
    a.both(clamp,.381,.468,.149,-1.341)
    a.touch(-1,grip,-.47,.747+wriggle,.458,.173,'fist')
    a.touch(1,grip,-.081,.737+wriggle,.443,-.331,'fist')
    a.both(flight,.432,.691,.117,-.693)
    a.both(clear,.214,.721,.303,-.248,'point')
    a.face('smile')
    a.face('shock',clamp)
    a.face('angry',grip+free)
    a.shut(clamp)
    return
  }
  const pride=a.on(.594,.963,1.166,1.372)
  const start=a.on(.913,1.412,4.242,4.682)
  const lift=a.hit(1.114,1.286,1.494)
  const open=a.hit(4.193,4.4,4.76)
  // Step up beside the knight and bring the far shoulder over the hands.
  a.x=-.215*start
  a.z=-.027*start
  a.look(-.842+.76*pride+.701*sure+.459*clamp,-.215*pride-.097*sure+.203*free,.131*sure)
  p.yaw-=.713*start
  p.headYaw+=.372*start
  p.pitch+=.227*start-.14*open
  p.roll+=.159*start-.157*open
  p.stretch+=.155*pride+.036*clamp-.074*free
  a.heart(1,pride)
  a.hand(-1,crouch,.348,.62,.207,.126)
  a.both(lift,.371,.907,.238,-.38)
  a.touch(-1,clamp,-.382,.811+wriggle,.356,-.093)
  a.touch(1,clamp,-.152,.798+wriggle,.316,.535)
  a.both(open,.479,.771,.168,-.954)
  a.both(free,.138,.579,.251,.741)
  a.face('scared')
  a.face('smug',pride)
  a.face('smile',sure)
  a.face('oops',free)
}

const shears:Play=a=>{
  const {p,i}=a
  const like=a.on(-.18,.201,.62,1.18)
  const line=a.on(.946,1.193,1.759,2.119)
  const high=a.at(1.21,1.69)
  const echo=a.on(1.879,2.154,2.65,2.924)
  const up=a.at(2.15,2.61)
  const reveal=a.at(2.65,2.911)
  const ask=a.on(2.906,3.31,3.783,4.253)
  const cut=a.hit(4.137,4.25,4.38)+a.hit(4.367,4.48,4.6)+a.hit(4.586,4.71,4.837)
  const snip=a.at(4.098,4.774)
  if(i===0){
    const cheer=a.hit(1.031,1.404,1.812)
    const flinch=a.hit(2.794,3.073,3.364)
    a.look(.672+.25*line-.399*echo+.248*ask,
      .323*line-.628*line*high-.144*echo-.182*flinch+.098*cut,-.183*like-.183*ask+.276*snip)
    p.roll+=-.14*line+.227*flinch+.101*snip
    p.stretch+=.175*cheer+.15*flinch-.211*snip-.039*cut
    a.x=-.095*reveal
    a.hand(-1,like,.132,.559,.254,.96,'fist')
    a.hand(1,line,.198+.259*high,.297+.447*high,.286,-1.036,'point')
    a.heart(-1,line+echo)
    a.both(flinch,.418,.629,.091,-.372)
    a.hand(1,ask,.361,.591,.234,-1.12,'point')
    a.hand(-1,reveal,.127,.494,.297,.512)
    a.hand(1,snip,.152,.48,.276,.588)
    a.face('smug')
    a.face('smile',line+echo)
    a.face('shock',reveal)
    a.face('sad',snip)
    a.shut(cut)
    return
  }
  const proud=a.on(2.479,2.808,3.714,4.35)
  a.look(-.826+.674*proud,.138*like+.113*line-.244*line*high+.184*echo-.292*echo*up,
    -.17*like+.194*proud+.078*cut)
  p.roll+=.138*like+.142*snip
  p.stretch+=-.069*like+.128*proud+.052*cut
  a.hand(-1,like,.36,.388,.274,-1.691,'point')
  a.hand(-1,echo,.187+.221*up,.312+.413*up,.281,-.927)
  a.hand(-1,reveal,.222+.191*snip,.399+.259*snip+.021*cut,.323,-.671,'fist')
  a.heart(1,proud)
  a.hand(1,snip,.373,.677,.107,-.761)
  a.face('smile')
  a.face('smug',reveal)
}

const throne:Play=a=>{
  const {p,i}=a
  const send=a.at(1.16,1.73),back=a.at(4.3,4.84)
  const x=-.27+.53*(send-back)
  const demand=a.on(-.17,.209,.684,1.137)
  const push=a.on(.861,1.149,1.732,2.161)
  const lost=a.on(1.82,2.296,2.76,3.234)
  const turn=a.on(2.865,3.199,3.675,4.069)
  const pull=a.at(4.034,4.283)
  const money=a.hit(4.01,4.16,4.261)+a.hit(4.241,4.34,4.507)
  if(i===0){
    const smug=a.hit(1.779,2.286,2.68)
    const think=a.at(4.295,4.809)
    a.look(.848-.532*push-.384*turn,.53*push-.13*smug+.381*think,-.173*demand+.219*turn)
    p.pitch+=.167*push+.116*think
    p.roll+=-.247*send*push-.16*turn+.074*smug
    p.stretch+=-.112*push+.136*smug-.075*think
    a.x=.168*push*send
    a.z=-.048*send
    a.hand(-1,demand,.3,.649,.103,.083)
    a.touch(1,push,x-.173,.206,.404,-.811)
    a.hand(-1,push,.373,.569,-.061,-.715)
    a.heart(1,smug)
    a.hand(1,turn,.21+.241*a.at(3.244,3.461),.467,.293,-1.46,'point')
    a.hand(-1,think,.131,.523,.278,.822,'fist')
    a.face('oops')
    a.face('smile',push+smug)
    a.face('shock',think)
    return
  }
  a.look(-.916+.667*push+.583*lost+.455*money,
    .416*push+.167*lost+.391*pull,-.16*lost+.13*money)
  p.roll+=.114*demand-.114*push+.234*back
  p.pitch+=.154*pull
  p.stretch+=.119*demand-.129*lost-.089*pull
  a.x=.041*push-.154*back
  a.z=-.054*send
  a.hand(1,demand,.374,.684,.113,-1.076,'point')
  a.both(push,.246,.623,.194,.171)
  a.both(lost,.354,.296,.138,-.868)
  a.hand(-1,turn,.187,.561,.281,.822,'fist')
  a.hand(1,pull,.259,.522+.137*money,.266,-.466,'fist')
  a.touch(-1,pull,x+.173,.205,.409,-.72)
  a.face('angry')
  a.face('sad',lost)
  a.face('oops',turn)
  a.face('smug',pull)
}

const rose:Play=a=>{
  const {i,p}=a
  const sniff=a.on(-.08,.32,.496,.931)
  const bow=a.on(.889,1.303,1.569,1.983)
  const read=a.on(1.827,2.155,2.736,3.246)
  const oath=a.on(2.851,3.272,3.751,4.17)
  const here=a.on(4.038,4.23,5.212,5.645)
  const fall=a.at(5.22,5.52)
  const bounce=a.hit(5.52,5.591,5.738)
  if(i===0){
    const wait=a.hit(4.397,4.682,4.947)
    const enjoy=a.at(5.574,5.824)
    a.look(.882-.598*sniff-.557*read-.352*here-.286*fall,
      .126*sniff+.256*read+.281*here+.337*fall,-.207*sniff+.178*oath-.241*enjoy)
    p.roll+=-.113*sniff+.078*oath+.121*fall
    p.stretch+=.109*bow+.139*here-.059*fall
    p.pitch+=.124*fall
    a.hand(1,1,.294-.169*sniff-.061*read+.085*here,.461-.052*sniff+.031*read+.097*fall,.318,-.375,'fist')
    a.touch(1,a.at(4.97,5.35),-.54,.56,.45,-.325,'fist')
    a.hand(-1,bow,.143,.489,.251,.687)
    a.hand(-1,read,.012,.438,.329,.654,'point')
    a.hand(-1,here,-.067,.338-.085*wait,.368,2.771,'point')
    a.hand(-1,enjoy,.165,.563,.279,.781)
    a.face('smile')
    a.face('oops',read)
    a.face('smug',here+enjoy)
    a.shut(sniff)
    return
  }
  const realize=a.hit(4.873,5.129,5.354)
  const see=a.hit(4.257,4.663,5.174)
  const peep=a.at(5.694,5.926)
  a.look(-.736+.627*oath+.636*fall,.201*bow+.412*see-.116*oath-.248*realize-.167*peep,
    .103*sniff-.196*see+.134*fall)
  a.x=.181*fall
  a.z=.29*fall
  p.pitch+=.182*bow-.086*oath-.089*realize
  p.roll+=.115*bow-.121*oath+1.367*fall-.12*bounce
  p.lift+=.032*fall
  p.stretch+=.117*oath+.132*realize-.165*fall
  a.hand(1,sniff,.171,.606,.253,.852,'fist')
  a.heart(-1,bow+oath)
  a.hand(1,bow,.401,.471,.071,-1.137)
  a.hand(1,oath,.362,.746,.154,-.049)
  a.both(realize,.377,.693,.148,-.381)
  a.hand(-1,fall,.12,.481,.381,-.859,'fist')
  a.hand(1,fall,.286,.439,.167,-.939)
  a.face('smug')
  a.face('smile',bow)
  a.face('oops',see+peep)
  a.face('shock',realize)
  a.shut(fall*(1-peep))
}

export const mates={'mate-p':slip,'mate-n':blind,'mate-b':shears,'mate-r':throne,'mate-q':rose} satisfies Book
