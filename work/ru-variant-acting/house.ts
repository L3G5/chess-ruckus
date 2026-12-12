import { wave } from '../choreography/motion'
import type { Play } from '../ru-finale-acting/actor'

// Balance even when the king is addressing the public. The first real
// inclination of the head belongs to the unthinking bow on the final line.
const water:Play=a=>{
  const {i,p}=a
  const balance=a.on(-.144,.272,.737,1.219)
  const feet=a.on(.858,1.303,1.774,2.146)
  const point=a.on(1.942,2.298,2.806,3.301)
  const example=a.on(3.057,3.44,3.724,4.16)
  const bow=a.on(4.16,4.39,4.466,4.732)
  const splash=a.hit(4.39,4.523,4.779)
  const soaked=a.at(4.414,4.693)
  if(i===0){
    const proud=a.hit(2.21,2.569,2.928)
    const smile=a.hit(3.33,3.756,4.19)
    const spit=a.hit(4.612,4.736,4.818)+a.hit(4.789,4.876,4.957)
    a.look(.097+.539*feet+.302*point+.828*example-.452*smile+.392*soaked)
    p.headRoll*=soaked
    p.headPitch=(.023*feet-.033*proud-.143*soaked+.142*spit)
    p.pitch+=.858*bow-.079*soaked
    p.stretch=1+.029*proud-.086*bow-.211*splash-.134*soaked+.074*spit
    p.roll+=.019*balance*wave(a.t,1.183)+.221*soaked
    // The king’s medallion projects in front of his base in both human sets.
    p.lift+=Math.max(0,.12*Math.sin(p.pitch)-.051*Math.cos(p.pitch))
    a.both(1,.417,.481,.131,-1.203)
    a.hand(-1,balance,.443,.537+.083*wave(a.t,1.183),.161,-1.429)
    a.hand(1,feet,.298,.41,.192,-1.25)
    a.hand(-1,point,.363,1.039+.081*proud,.065,.364,'point')
    a.heart(1,point)
    a.hand(-1,example,.104,.47,.29,.713)
    a.hand(1,smile,.353,.848,.166,-.352)
    a.heart(-1,bow)
    a.hand(1,bow,.405,.474,-.149,-1.365)
    a.both(splash,.401,.674,.203,-.663)
    a.hand(1,soaked,.277,.738,.207,.554)
    a.hand(-1,soaked,.387,.47+.079*spit,.184,-.623,'fist')
    a.shut(splash)
    a.face('smug')
    a.face('smile',smile+bow)
    a.face('shock',splash)
    a.face('oops',soaked)
    return
  }
  const watch=a.hit(.059,.392,.84)
  const up=a.hit(2.139,2.55,2.984)
  const applaud=a.hit(2.79,2.956,3.049)+a.hit(3.008,3.125,3.26)
  const back=a.hit(4.261,4.514,4.798)
  a.look(-.907+.716*example+.662*soaked,
    -.187*watch+.366*feet-.308*up+.19*example+.392*bow,.149*watch-.227*up-.217*soaked)
  p.pitch+=.164*feet+.501*example-.197*back
  p.roll+=.164*feet-.053*up-.152*back
  p.stretch+=-.104*feet+.132*up+.06*applaud+.097*back
  a.both(watch,.283,.562,.17,-.461)
  a.touch(-1,feet,-.155,.226,.283,-2.246,'point')
  a.hand(1,up,.159,.491,.271,.662)
  a.both(a.on(2.601,2.854,3.16,3.356),.243-.179*applaud,.511,.322,.694)
  a.heart(1,example)
  a.hand(-1,example,.446,.322,.163,-1.272)
  a.both(back,.284,.721,.263,.213)
  a.hand(1,soaked,.391,.482,.242,-1.204)
  a.face('oops')
  a.face('angry',feet)
  a.face('smug',up+example)
  a.face('scared',back)
  a.face('smile',soaked)
  a.shut(example+back)
}

// Every bow is an entire night to the flower. B minds the pot as if it
// were a pet. A keeps checking to see how little movement it takes.
const sunflower:Play=a=>{
  const {i,p}=a
  const move=a.on(.889,1.267,1.702,2.102)
  const explain=a.on(1.914,2.271,2.734,3.1)
  const first=a.on(3.018,3.18,3.216,3.31)
  const second=a.on(3.333,3.46,3.505,3.61)
  const third=a.on(3.627,3.76,3.811,3.928)
  const stop=a.on(3.871,4.201,4.781,5.146)
  const tally=a.at(5.232,5.693)
  const dip=first+second+third
  if(i===0){
    const look=a.on(-.1,.448,.632,1.054)
    const tease=a.on(2.711,3.15,3.871,4.234)
    const suggest=a.at(1.27,1.597)
    const count=a.hit(4.2,4.478,4.791)
    const pour=a.at(5.429,5.856)
    a.look(.737-.324*dip-.192*pour-.451*move,.281-.516*dip-.146*stop+.117*tally-.19*move,
      -.144*look-.183*explain+.16*tease+.163*third-.249*pour)
    p.pitch+=.49*dip
    p.roll+=-.169*dip-.058*second+.032*third-.117*explain+.093*move+.077*count
    p.stretch+=-.199*dip+.134*stop+.052*pour
    a.hand(-1,look,.268,.463,.228,-1.248)
    a.hand(-1,move,.107+.354*suggest,.562,.278,.388-1.542*suggest,'point')
    a.hand(1,move,.418-.264*suggest,.333,.265,-1.297)
    a.hand(-1,count,.148,.514,.317,.693,'fist')
    a.hand(1,explain,.157,.511,.32,.649)
    a.hand(-1,tease,.321,.34,-.093,-2.091,'fist')
    a.hand(1,tease,.351,.248,-.066,-2.216,'fist')
    a.hand(1,tally,.394,.628,.253,-.927,'point')
    a.hand(1,pour,.479,.672,.242,-1.872,'fist')
    a.hand(-1,pour,-.161,.511,.359,1.249)
    a.face('oops')
    a.face('smile',first+explain+pour)
    a.face('smug',tease+tally)
    a.face('shock',count)
    return
  }
  const show=a.on(-.146,.282,.776,1.175)
  const love=a.hit(2.231,2.492,2.918)
  const refuse=a.hit(1.288,1.477,1.627)-a.hit(1.621,1.783,1.943)
  const hush=a.at(5.447,5.907)
  a.look(-.904+.53*dip+.236*hush+.433*refuse,.324-.187*show-.222*stop-.179*dip+.13*hush,
    -.197*love-.217*dip+.187*stop)
  p.roll+=.164*dip-.076*stop+.125*hush
  p.stretch+=.076*show-.088*love+.068*dip+.089*stop-.139*hush
  a.touch(-1,1,.138,.343,.279,-.377,'fist')
  a.hand(1,show,-.077,.597,.33,1.382,'point')
  a.hand(1,move,.342,.631,.175,-.144+.492*refuse)
  a.heart(1,explain)
  a.hand(1,stop,.421,.793,.184,-.145)
  a.hand(1,hush,.05,.623,.333,.119,'point')
  a.face('angry')
  a.face('smile',dip+love)
  a.face('sad',stop+hush)
}

// The rook is trying not to let the bear see the argument. The king
// lowers the volume as soon as he notices what is in his own arms.
const bedtime:Play=a=>{
  const {i,p,t}=a
  const rabbit=a.at(-.037,.29)
  const shy=a.on(.896,1.319,1.824,2.282)
  const search=a.on(1.536,1.971,2.154,2.451)
  const bear=a.at(2.143,2.42)
  const closer=a.on(2.961,3.338,3.719,4.155)
  const plead=a.on(3.966,4.37,4.742,5.186)
  const hush=a.at(4.969,5.19)
  const rock=a.at(5.281,5.489)
  const sway=rock*wave(t-5.299,1.342)
  if(i===0){
    const toss=a.hit(.094,.29,.573)
    const caught=a.hit(2.33,2.516,2.903)
    const ask=a.hit(4.258,4.452,4.636)
    const cuddle=a.at(5.263,5.627)
    a.look(.772-.672*toss+.173*search-.647*cuddle,
      .077+.198*toss+.277*search-.253*caught+.262*cuddle,
      -.154*shy+.166*closer-.182*hush+.07*sway)
    p.roll+=.116*shy-.214*closer-.203*plead+.133*caught-.09*cuddle-.067*sway
    p.pitch+=.157*search+.122*plead-.1*ask
    p.stretch+=.068*rabbit+.11*caught+.058*ask-.125*cuddle
    const offer=.122*closer+.174*plead
    const y=.249+.139*rabbit+.084*toss-.066*search+.049*cuddle
    a.hand(1,1,.145+offer,y-.037*sway,.365-.074*cuddle,-.712,'fist')
    a.hand(-1,1,.145-offer,y+.037*sway,.365-.074*cuddle,-.704,'fist')
    a.face('smile')
    a.face('oops',search)
    a.face('shock',caught)
    a.face('angry',closer+plead)
    a.face('sad',hush)
    a.face('smile',cuddle)
    a.shut(cuddle)
    return
  }
  const see=a.hit(.158,.551,1.132)
  const hide=a.hit(2.368,2.707,3.293)
  const protect=a.on(3.98,4.273,4.873,5.417)
  const shh=a.hit(4.93,5.193,5.416)
  a.look(-.798+.899*shy+.586*bear+.672*protect-.736*shh,
    .171*see-.239*shy+.312*search+.193*bear-.148*shh+.097*rock,
    -.142*see+.173*shy-.161*hide+.184*shh-.129*rock+.128*sway)
  p.pitch+=.21*search-.121*hide+.132*shh
  p.roll+=.155*see-.099*shy-.166*protect+.179*shh+.111*sway
  p.stretch+=.116*see-.117*search+.135*hide-.083*rock
  const y=.244+.128*bear+.094*hide-.023*shy+.021*rock
  const side=.09*protect-.061*sway
  a.hand(1,1,.14+side,y+.029*sway,.378-.056*rock,-.714,'fist')
  a.hand(-1,1,.14-side,y-.029*sway,.378-.056*rock,-.707,'fist')
  a.face('oops')
  a.face('smug',shy)
  a.face('smile',bear)
  a.face('scared',protect)
  a.face('kiss',shh)
  a.shut(rock)
}

// An invisible tug-of-war. In the instant when they both stop pulling,
// one sees a romance. The other has already diagnosed a stuck train.
const train:Play=a=>{
  const {i,p}=a
  const right=a.on(.021,.351,.463,.722)
  const left=a.on(1.059,1.334,1.449,1.728)
  const together=a.on(2.066,2.319,2.472,2.824)
  const slip=a.hit(.47,.67,.89)+a.hit(1.456,1.689,1.96)+a.hit(2.47,2.712,2.963)
  const romance=a.on(2.86,3.283,3.941,4.26)
  const reveal=a.at(3.8,4.13)
  const cut=a.at(4.85,5.227)
  const snip=a.hit(5.211,5.31,5.428)+a.hit(5.424,5.53,5.659)
  if(i===0){
    const yank=left+together
    const panic=a.hit(3.957,4.218,4.694)
    const glance=a.at(4.638,5.171)
    const ease=a.at(5.519,5.901)
    a.look(.86-1.438*yank-.672*romance-.572*panic-.216*glance,
      .13*right-.168*yank-.144*romance-.177*panic+.36*glance+.117*ease,
      -.084*slip-.182*romance+.158*panic-.133*snip)
    p.roll+=-.188*right+.328*yank-.157*slip-.194*romance+.284*panic+.126*snip
    p.stretch+=.116*yank-.153*slip+.074*romance+.13*panic-.147*ease
    p.pitch+=.129*slip+.128*glance
    a.both(right,.351,.617,.227,-.43)
    a.hand(-1,yank,.448,.641,.092,-.932,'fist')
    a.hand(1,yank,.364,.388,.218,-1.483,'fist')
    a.both(slip,.34,.526,.226,-.913)
    a.heart(1,romance)
    a.hand(-1,romance,.143,.578,.28,.641)
    a.both(panic,.353,.743,.123,-.626)
    a.hand(1,glance,.283,.483,.242,-1.91,'point')
    a.hand(-1,ease,.295,.728,.171,.239)
    a.face('oops')
    a.face('angry',yank)
    a.face('kiss',romance)
    a.face('scared',reveal)
    a.face('sad',ease)
    a.shut(romance+snip)
    return
  }
  const yank=right+together
  const think=a.hit(3.032,3.421,3.912)
  const flourish=a.hit(3.802,3.974,4.182)
  const rest=a.at(5.64,5.874)
  a.look(-.968+1.548*yank+.608*think+.603*cut-.54*rest,
    -.102*yank+.114*left+.351*think+.331*cut-.344*rest,-.161*left-.122*slip+.217*think+.148*rest)
  p.roll+=-.309*yank+.182*left+.158*slip+.124*think+.127*cut
  p.stretch+=.113*yank-.148*slip-.101*think+.102*reveal-.062*snip
  p.pitch+=.157*slip+.114*think+.136*cut
  a.hand(1,yank,.472,.637,.18,-1.101,'fist')
  a.hand(-1,yank,.408,.446,.083,-1.253,'fist')
  a.both(slip,.297,.44,.073,-.982)
  a.both(left,.356,.633,.227,-.363)
  a.hand(1,think,.11,.516,.279,.712,'fist')
  a.hand(-1,a.on(3.212,3.791,3.851,4.109),.333,.36,-.181,-1.576,'fist')
  a.hand(-1,reveal,.421+.071*flourish-.134*cut,.541-.259*cut+.024*snip,.26+.066*cut,-.491,'fist')
  a.hand(1,reveal,.349,.488,.21,-1.19)
  a.hand(1,cut,-.047,.386,.339,2.45,'point')
  a.face('angry')
  a.face('oops',left+slip)
  a.face('smug',think+reveal)
}

// B tidies up. After the first sneeze, let the king anticipate the second
// one for a whole line. It is the absence of that sneeze that ends the bit.
const dust:Play=a=>{
  const {i,p}=a
  const pant=a.hit(.073,.25,.416)+a.hit(.406,.601,.806)
  const brush=a.on(.942,1.218,1.78,2.063)
  const swat=a.hit(1.171,1.29,1.408)+a.hit(1.398,1.52,1.626)+a.hit(1.629,1.75,1.856)
  const breath=a.on(2.117,2.51,2.523,2.654)
  const achoo=a.hit(2.509,2.666,2.946)
  const hit=a.hit(2.829,2.946,3.209)
  const again=a.at(3.19,3.79)
  const duck=a.at(4.037,4.28)
  if(i===0){
    const rest=a.on(-.109,.103,.808,1.249)
    const twitch=a.hit(1.664,1.863,2.092)+a.hit(2.019,2.19,2.346)
    const see=a.hit(3.129,3.468,3.848)
    const fear=a.on(3.504,3.988,4.11,4.371)
    const peek=a.at(4.47,4.852)
    a.look(.84-.494*rest-.457*brush-.379*breath+.318*achoo-.589*duck+.68*peek,
      .211*rest+.118*swat-.063*twitch-.322*breath+.118*achoo+.192*duck-.343*peek,
      -.184*rest+.104*swat+.173*see-.304*peek)
    p.pitch+=.134*rest+.106*pant-.183*breath+.289*achoo-.107*fear+.263*duck
    p.roll+=.123*rest+.048*swat+.146*breath-.266*achoo+.142*duck-.177*peek
    p.stretch+=-.144*rest+.101*pant-.061*swat+.077*twitch+.146*breath-.174*achoo+.099*fear-.269*duck
    a.hand(-1,rest,.194,.837,.292,.921)
    a.hand(1,rest,.236,.251,.242,-1.136)
    a.hand(-1,brush,.346,.429,.24,-1.191)
    a.hand(-1,twitch,.157,.64,.265,.309)
    a.both(breath,.438,.619,.146,-.738)
    a.both(achoo,.415,.339,-.036,-1.702)
    a.heart(1,see)
    a.both(fear,.327,.704,.261,-.193)
    a.both(duck,.247,.874,.29,.468)
    a.hand(1,peek,.329,.684,.24,.056)
    a.face('oops')
    a.face('smile',brush+see)
    a.face('scared',twitch+breath+fear+duck)
    a.face('shock',achoo)
    a.shut(pant+achoo+duck-peek)
    return
  }
  const tired=a.on(-.192,.161,.737,1.117)
  const notice=a.hit(.44,.812,1.139)
  const dusted=a.on(2.767,3.137,3.339,3.761)
  const tickle=a.hit(3.453,3.613,3.786)+a.hit(4.176,4.358,4.548)
  const wait=a.at(4.363,4.716)
  a.look(-.849+.293*tired+.587*dusted+.556*again-.624*wait,
    .203*tired+.199*brush-.191*breath+.294*dusted-.293*again+.529*wait,
    -.158*tired-.164*notice+.168*hit-.129*again+.271*wait)
  p.pitch+=.119*tired+.112*brush-.126*hit-.132*again+.126*wait
  p.roll+=-.141*tired+.311*brush+.04*swat-.244*hit-.076*again+.172*wait
  p.stretch+=-.116*tired+.094*notice+.122*brush+.078*breath-.182*hit+.164*again+.046*tickle-.109*wait
  a.hand(1,tired,.249,.251,.166,-1.891)
  a.hand(-1,notice,.331,.673,.18,-1.131,'point')
  a.touch(-1,brush,-.186+.127*swat,.535-.157*swat,.161+.115*swat,-1.088)
  a.hand(1,brush,.34,.432,-.093,-1.843)
  a.both(breath,.351,.527,.211,-.602)
  a.both(hit,.387,.694,.149,-.238)
  a.both(dusted,.15,.428,.321,.778)
  a.both(again,.331,.724+.057*tickle,.166,-.243)
  a.hand(-1,wait,.157,.482,.299,.831,'fist')
  a.face('sad')
  a.face('smile',brush)
  a.face('shock',breath+hit)
  a.face('oops',again)
  a.shut(hit+tickle)
}

// No second castling allowed. That makes the first arrival the cat.
const cat:Play=a=>{
  const {i,p}=a
  const ask=a.on(-.181,.312,.786,1.179)
  const me=a.on(.934,1.28,1.771,2.221)
  const paws=a.on(1.843,2.374,2.673,3.121)
  const tryAgain=a.on(2.92,3.333,3.847,4.24)
  const stop=a.on(3.813,4.19,4.482,4.957)
  const kitten=a.at(4.893,5.15)
  const lick=a.hit(5.241,5.41,5.572)
  const nuzzle=a.at(5.469,5.77)
  const rub=a.hit(5.726,5.841,5.967)
  if(i===0){
    const realize=a.hit(2.279,2.592,2.951)
    const jump=a.hop(3.176,3.498,.178)
    const halt=a.hit(4.043,4.211,4.489)
    a.look(.872-.536*me-.371*realize-.811*kitten+.805*nuzzle,
      .138*ask-.161*me+.248*realize-.119*jump+.21*lick-.183*nuzzle,
      .153*ask+.247*realize-.151*stop+.143*lick-.257*nuzzle+.167*rub)
    p.roll+=-.116*ask+.115*me-.173*tryAgain+.238*halt-.444*nuzzle-.049*rub
    p.stretch+=.128*me-.143*realize+.089*halt-.184*kitten+.074*nuzzle
    p.pitch+=.13*realize-.109*halt+.12*lick+.039*nuzzle
    p.yaw-=.239*nuzzle
    p.headYaw+=.112*nuzzle
    a.heart(1,me)
    a.hand(-1,me,.399,.494,.167,-1.16)
    a.hand(-1,realize,.239,.691,.217,.041)
    a.hand(1,tryAgain,.369,.647,.231,-1.301,'point')
    a.hand(-1,tryAgain,.388,.519,.078,-1.153)
    a.both(stop,.387,.619,.163,-.356)
    a.both(kitten,.157,.428,.316,-2.832,'fist')
    a.hand(-1,lick,.074,.625,.363,-.494,'fist')
    a.hand(-1,a.hit(5.414,5.546,5.679),.196,.734,.26,-.362,'fist')
    a.hand(1,nuzzle,.268,.336,.139,-1.382)
    a.face('oops')
    a.face('smug',me)
    a.face('smile',tryAgain+nuzzle)
    a.face('scared',stop)
    a.face('kiss',kitten-nuzzle)
    a.shut(lick+nuzzle)
    return
  }
  const grin=a.hit(1.267,1.554,1.88)
  const offer=a.hit(4.394,4.69,5.04)
  a.look(-.933+.484*grin+.718*paws+.742*nuzzle,
    .187*ask-.129*grin+.154*paws-.188*tryAgain+.24*kitten-.119*nuzzle,
    -.153*grin+.177*paws-.127*stop+.247*nuzzle-.132*rub)
  p.pitch+=.106*ask-.114*tryAgain+.173*offer
  p.roll+=.148*ask-.117*grin-.133*tryAgain+.159*stop+.392*nuzzle-.049*rub
  p.stretch+=.079*me-.113*paws+.134*stop-.107*kitten+.119*nuzzle+.114*lick-.066*rub
  a.hand(-1,ask,.429,.407,.179,-1.771,'point')
  a.heart(1,grin)
  a.both(paws,.183,.479,.319,-2.858,'fist')
  a.hand(1,tryAgain,.344,.457,.176,-1.209)
  a.touch(-1,stop,.009,.64,.236,.029)
  a.hand(1,stop,.304,.691,.209,.169,'point')
  a.hand(-1,offer,.372,.382,.211,-1.203)
  a.hand(-1,kitten,.297,.436,.133,-.748)
  a.hand(1,nuzzle,.189,.491,.277,.673)
  a.face('smile')
  a.face('smug',grin+paws)
  a.face('angry',stop)
  a.face('oops',kitten)
  a.face('smile',nuzzle)
  a.shut(nuzzle)
}

export const house={
  'house-king':water,'house-rook':sunflower,'house-swap':bedtime,
  'house-across':train,'house-long':dust,'house-standard':cat,
}
