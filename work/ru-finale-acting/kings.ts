import { wave } from '../choreography/motion'
import type { Book, Play } from './actor'

const choir:Play=a=>{
  const {i,p,t}=a
  const cue=a.hit(.091,.25,.478)+a.hit(2.086,2.25,2.469)
  const bass=a.on(.957,1.19,1.712,2.047)
  const ask=a.on(1.845,2.26,2.692,3.134)
  const tenor=a.on(3.057,3.39,3.761,4.026)
  const high=a.at(4.15,4.45)
  const air=a.hit(.594,.913,1.209)+a.hit(2.654,2.97,3.302)+a.hit(3.84,4.13,4.368)
  const vibrato=wave(t,4.611)*(.68*bass+.82*tenor+high)
  if(i===0){
    const take=a.at(4.381,4.668)
    const flourish=a.hit(.346,.647,.98)+a.hit(2.345,2.703,3.105)
    a.look(.814-.519*cue-.636*take,.128*bass-.231*tenor-.193*high+.017*vibrato,.172*ask-.225*take)
    p.roll+=-.142*flourish+.171*take
    p.pitch+=-.117*take+.123*bass
    p.stretch+=-.092*bass+.067*tenor-.136*take
    a.hand(1,1,.348-.169*cue,.434+.098*flourish-.065*bass+.073*tenor+.081*high,.298,-.537,'fist')
    a.hand(-1,1,.413,.368+.126*flourish,.088,-1.271)
    a.hand(-1,cue,-.046,.713,.35,1.038,'point')
    a.hand(-1,bass,.301,.309,.199,-1.931)
    a.hand(-1,tenor,.369,.726,.154,-.418)
    a.hand(-1,take,.247,.775,.094,.235,'point')
    a.face('smug')
    a.face('smile',tenor)
    a.face('shock',high)
    a.shut(take)
    return
  }
  const sing=bass+tenor+high
  a.look(-.751+.611*sing,.187*bass-.183*tenor-.242*high+.039*vibrato,.127*cue-.164*tenor)
  p.stretch+=.093*air-.227*bass+.033*vibrato+.053*tenor+.168*high
  p.pitch+=.125*bass-.098*tenor
  p.lift+=.096*high
  a.both(air,.183,.468,.246,.534,'fist')
  a.heart(1,bass)
  a.hand(-1,bass,.366,.254,.218,-1.662)
  a.heart(-1,tenor)
  a.hand(1,tenor,.458,.578+.039*vibrato,.156,-1.164)
  a.both(high,.396,.879+.038*vibrato,.118,-.453)
  a.face('smile')
  a.face('smug',air)
  a.face('kiss',bass)
  a.face('oops',tenor)
  a.face('shock',high)
  a.shut(tenor+high)
}

const boots:Play=a=>{
  const {i,p}=a
  const insist=a.hit(.049,.31,.694)
  const address=a.on(1.033,1.31,1.684,2.157)
  const sign=a.on(2.957,3.27,3.637,4.02)
  const nod=a.hit(2.093,2.32,2.627)
  const show=a.at(4.034,4.33)
  const compare=a.hit(4.379,4.534,4.68)-a.hit(4.656,4.826,4.976)
  const offer=a.on(.437,1.046,3.714,4.065)
  if(i===0){
    const check=a.on(.634,1.113,1.797,2.243)
    const flinch=a.hit(4.149,4.373,4.684)
    const peep=a.at(4.409,4.661)
    a.look(.818-.528*insist-.342*peep,.175*check+.237*sign-.128*nod+.417*show,.195*nod-.219*peep)
    p.roll+=.133*insist-.141*check-.176*sign+.112*flinch-.148*peep
    p.pitch+=.112*check+.127*sign+.131*peep
    p.stretch+=.084*insist+.105*nod-.111*peep
    a.x=.152*offer
    a.z=.279*offer
    a.both(insist,.281,.591,.231,-.217)
    a.touch(1,address,.128,.58,.684,-1.39,'point')
    a.touch(1,sign,.148,.467,.706,-1.68,'point')
    a.hand(-1,check,.138,.543,.238,.79,'fist')
    a.heart(-1,nod)
    a.hand(-1,sign,.371,.565,.177,-.571)
    a.hand(1,peep,.121,.566,.274,.615,'fist')
    a.face('oops')
    a.face('smug',nod+sign)
    a.face('shock',flinch+peep)
    return
  }
  const whine=a.hit(3.691,3.982,4.318)
  const decide=a.at(4.774,4.987)
  a.x=-.15*offer
  a.z=.045*offer
  a.look(-.838+.671*offer+.759*show-.664*decide,
    .241*address+.237*nod+.328*sign-.226*whine+.517*show-.52*decide,.13*sign+.17*compare,.203)
  p.roll+=.078*insist-.085*whine+.074*compare
  p.pitch+=.078*insist+.114*nod+.083*show
  p.stretch+=.086*insist-.113*nod+.071*whine-.086*show
  a.both(1,.233,.393+.106*insist+.082*offer+.104*whine-.233*show,.329+.054*offer+.143*show,-.718,'fist')
  a.face('angry')
  a.face('sad',address+nod)
  a.face('oops',sign)
  a.face('scared',whine+show)
}

// B can move his eyes. His pointing hand never budges, even for the coin.
const statue:Play=a=>{
  const {i,p}=a
  const still=a.at(.021,.22)
  const stuck=a.on(.889,1.298,1.64,1.994)
  const wait=a.on(1.934,2.34,2.603,3.034)
  const gone=a.on(2.637,3.113,3.713,4.321)
  const hat=a.at(4.05,4.33)
  const coin=a.hit(4.536,4.68,4.818)
  if(i===0){
    const copy=a.on(.119,.45,.617,1.173)
    const catchUp=a.at(4.033,4.324)
    const hop=a.hop(2.732,3.057,.091)+a.hop(3.926,4.328,.166)
    a.x=-.151*gone+.098*catchUp
    a.z=-.168*gone+.218*catchUp
    a.look(.864-1.755*gone-.817*hat,.192*stuck-.178*wait+.316*coin,.17*copy-.163*stuck-.114*hat)
    p.roll+=-.128*stuck+.193*gone-.104*hat
    p.stretch+=.089*copy+.11*wait-.086*coin
    a.hand(-1,copy,.388,.77,.147,-.783,'point')
    a.hand(1,copy,.371,.412,.218,-1.411)
    a.hand(-1,stuck,.101,.564,.271,.717,'fist')
    a.both(wait,.314,.623,.191,-.138)
    a.hand(-1,gone,.332,.218+.181*hop,.168,-1.499)
    a.hand(1,gone,.273,.23,-.102,-1.416,'fist')
    a.hand(1,hat,.33,.458-.043*coin,.291,-.778,'fist')
    a.hand(-1,hat,.368,.663,.156,-.378)
    a.face('oops')
    a.face('smile',wait+hat)
    a.face('smug',gone)
    return
  }
  const shock=a.at(4.545,4.778)
  p.stretch=1+.093*still
  p.roll=-.137*still
  p.yaw=-.164*still
  p.headPitch=.098*stuck-.183*gone+.17*hat+.162*coin
  p.headRoll=-.121*still+.178*wait+.176*shock
  p.headYaw=-.456+.476*stuck-.324*gone+.271*hat
  a.hand(1,still,.361,.812,.144,-.672,'point')
  a.hand(-1,still,.402,.449,.193,-1.365)
  a.face('smug')
  a.face('oops',stuck+gone+hat)
  a.face('shock',shock)
}

// On the third pass B stops first. He lets his friend join him for the
// fourth, and now both sets of feet strike together.
const stroll:Play=a=>{
  const {p,i,t,s}=a
  const walk=1-a.at(1.055-.12*i,1.514-.12*i)
  const lost=a.on(.871,1.27,1.71,2.192)
  const see=a.on(2.039,2.36,2.754,3.202)
  const find=a.on(2.948,3.24,3.604,4.057)
  const admit=a.on(3.914,4.267,4.609,5.034)
  const join=a.at(4.912,5.254)
  const arm=a.at(5.046,5.453)
  const steps=walk*wave(t-.23+.077*(i-1),.5/.38)+join*wave(t-5.22,.5/.3)
  a.x=.124*s*join+.026*steps
  a.z=-.146+.201*t*.68*walk+.095*(1-walk)+.243*join
  p.lift+=.063*Math.abs(steps)
  p.roll+=.079*steps
  a.hand(1,walk+join,.303,.386+.053*steps,.126+.158*steps,-.246,'fist')
  a.hand(-1,walk+join,.303,.386-.053*steps,.126-.158*steps,-.246,'fist')
  if(i===0){
    const forget=a.hit(-.062,.33,.817)
    const search=wave(t-1.103,1.26)*lost
    const question=a.on(3.39,3.733,4.161,4.531)
    const listen=a.at(4.372,4.826)
    a.look(.817-.679*walk-.823*lost+.611*search-.673*find-.481*join,
      .274*forget+.249*lost-.157*find+.083*admit-.096*join,.126*search+.173*question-.211*listen)
    p.pitch+=.097*forget+.133*lost-.057*find
    p.roll-=.119*question+.049*join
    p.stretch+=-.113*lost+.09*find+.051*question-.08*listen
    a.hand(-1,lost,.234,.33+.079*search,.179,-2.384)
    a.hand(1,lost,.232,.321-.064*search,.191,-2.116)
    a.both(see,.26,.436,.136,-.565)
    a.hand(1,find,.137,.994,.287,.568,'fist')
    a.hand(-1,question,.367,.552,.165,-1.107)
    a.heart(1,listen)
    a.face('oops')
    a.face('sad',lost)
    a.face('shock',find)
    a.face('smile',listen)
    a.shut(a.hit(4.488,4.769,5.048))
  }else{
    const notice=a.hit(.142,.462,.76)
    const smile=a.at(4.891,5.184)
    a.look(-.831+.761*walk-.674*notice+.791*admit+.537*join,
      -.17*see+.276*admit-.074*smile,.173*lost-.187*admit+.138*smile)
    p.roll+=.091*see+.062*join
    p.pitch+=.112*admit
    p.stretch+=.097*notice+.083*see-.114*admit
    a.hand(1,notice,.369,.573,.16,-.543,'point')
    a.hand(-1,see,.393,.774,.261,-.88,'point')
    a.hand(1,find,.157,.521,.278,.644,'fist')
    a.hand(-1,admit,.258,.317,.189,-1.063)
    a.heart(1,smile)
    a.face('smile')
    a.face('oops',lost+find)
    a.face('sad',admit)
  }
  a.touch(s,arm,-s*.064,.397+.033*steps,.3,-1.073,'fist')
}

const pie:Play=a=>{
  const {p,i,s}=a
  const count=a.hit(.041,.16,.264)+a.hit(.263,.39,.506)+a.hit(.497,.62,.735)+a.hit(.736,.85,.948)
  const take=a.on(.951,1.362,2.214,2.735)
  const block=a.on(1.941,2.26,2.591,3.045)
  const ask=a.on(2.912,3.258,3.694,4.091)
  const hide=a.at(3.927+.11*i,4.227+.12*i)
  const dive=a.at(4.298+.046*i,4.723+.058*i)
  const bite=a.hit(4.723+.058*i,4.824+.052*i,4.961+.042*i)
  if(i===0){
    const recite=1-a.at(.834,1.187)
    const horror=a.hit(1.357,1.756,2.087)
    const idea=a.hit(3.276,3.701,4.179)
    a.look(.867-.553*recite-.593*idea+.189*dive,.087*count+.408*take-.091*horror-.162*idea+.196*dive,
      -.157*horror+.174*idea)
    p.roll+=.084*count+.119*horror-.148*block
    p.stretch+=.171*horror+.109*idea-.1*block
    a.hand(-1,recite,.205,.397,.268,-.928)
    a.hand(1,recite,.037,.661-.17*count,.293,.717+1.252*count,'point')
    a.both(horror,.376,.664,.143,-.231)
    a.touch(1,block,-.093,.402,.382,-.348)
    a.hand(-1,block,.36,.637,.172,-.432,'point')
    a.hand(-1,ask,.132,.543,.25,.867,'fist')
    a.hand(1,idea,.312,.73,.144,-.172,'point')
    a.face('smug')
    a.face('shock',horror)
    a.face('angry',block)
    a.face('oops',ask)
  }else{
    const wait=1-a.at(.773,1.076)
    const hungry=a.hit(1.118,1.691,2.241)
    const recoil=a.hit(2.181,2.408,2.831)
    a.look(-.81+.137*take+.538*recoil-.244*dive,.308*wait+.398*take-.137*recoil+.196*dive,
      .128*count-.223*ask)
    p.roll+=.195*take-.152*recoil
    p.stretch+=.044*count-.093*hungry+.126*recoil-.107*ask
    a.both(wait,.123,.493+.024*count,.262,.858,'fist')
    a.touch(-1,take,.073,.462-.113*hungry-.055*block,.364,-1.317)
    a.hand(1,take,.331,.617,.128,-.71)
    a.both(recoil,.294,.68,.152,-.36)
    a.both(ask,.368,.498,.147,-1.079)
    a.face('smile')
    a.face('scared',recoil)
    a.face('oops',ask)
  }
  a.both(hide,.243,.344,-.213,-1.341,'fist')
  a.face('smile',hide)
  a.face('kiss',dive)
  a.x=-s*(.282+.031*i)*dive
  a.z=(.038+.122*i)*dive
  p.yaw+=s*(.473+.154*i)*dive
  p.headYaw-=s*.153*dive
  p.headRoll+=s*.72*dive
  p.headPitch-=.671*dive
  p.pitch+=1.38*dive+.172*bite
  p.lift+=.103*dive+.01*bite
  p.stretch-=.156*dive+.043*bite
  a.shut(bite)
}

const silk:Play=a=>{
  const {p,i,s,t}=a
  const pull=a.hit(.053,.29,.672)
  const stretch=a.hit(1.037,1.33,1.749)
  const no=a.on(1.887,2.195,2.598,2.944)
  const ask=a.on(2.946,3.245,3.693,4.104)
  const tug=i===0?pull-.68*stretch:stretch-.68*pull
  const rip=a.hit(3.941,4.18,4.47)
  const flip=a.at(4.178,4.528)
  const adjust=a.hit(4.496+.141*i,4.631+.141*i,4.773+.138*i)
  const turn=a.at(4.592,4.981)
  const invitation=a.at(4.731,4.99)
  a.x=-s*(.068*tug+.069*rip-.081*turn)
  a.z=.088*s*turn
  a.look(s*(.843-.324*tug-.713*flip+.709*turn),
    .23-.11*tug-.164*rip-.24*flip+.234*adjust,.124*tug-.145*turn)
  p.roll+=s*(.127*tug+.194*rip)+.157*turn
  p.stretch+=.069*tug+.081*rip-.063*adjust
  p.pitch+=.093*no-.084*rip
  a.hand(s,1,.315-.089*tug-.159*rip,.467+.066*tug+.056*rip,.287,-.822,'fist')
  a.hand(s,flip,.109+.036*adjust,.488+.021*adjust,.317,.742,'fist')
  a.touch(s,invitation,-s*.083,.496,.239,-1.109)
  a.hand(i===0?-1:1,pull+stretch,.332,.672,.086,-.844)
  a.hand(i===0?-1:1,flip,.089+.04*adjust,.489+.027*adjust,.281,.694,'fist')
  a.hand(i===0?-1:1,turn,.373,.639,.153,-1.107)
  a.face('oops')
  a.face('smile',flip)
  a.shut(rip)
  if(i===0){
    const ready=a.hit(3.256,3.672,4.072)
    p.headYaw+=.337*wave(t,1.91)*no-.178*ready
    p.headPitch-=.272*ready
    p.stretch+=.079*ready
    a.hand(-1,no,.331,.538,.147,-1.152)
    a.hand(-1,ready,.293,.723,.134,-.215,'point')
    a.face('sad',no)
    a.face('smug',ready)
  }else{
    p.headRoll+=.157*no-.293*ask
    p.pitch+=.085*ask
    a.hand(1,no,.171,.546,.237,.805,'fist')
    a.hand(1,ask,.353,.543,.174,-1.16)
    a.face('smile',no+ask)
    a.face('shock',rip)
  }
}

const call:Play=a=>{
  const {p,i}=a
  const wilt=a.on(.084,.433,.713,1.396)
  const again=a.on(.963,1.29,1.722,2.144)
  const offer=a.on(1.097,1.426,2.729,3.26)
  const yell=a.on(2.021,2.26,2.491,2.911)
  const ear=a.on(2.859,3.26,5.47,5.933)
  const wife=a.on(3.948,4.277,4.762,5.123)
  const whisper=a.at(4.939,5.314)
  const sneak=a.at(5.431,5.935)
  if(i===0){
    const recoil=a.hit(2.184,2.49,2.997)
    const hear=a.hit(3.394,3.657,4.093)
    a.look(.814-.643*ear+.66*whisper-.731*sneak,
      .153*wilt-.177*again-.137*recoil-.107*ear+.169*whisper,-.249*ear+.197*wife)
    p.pitch+=.133*again-.119*recoil+.1*whisper
    p.roll+=-.176*again+.224*recoil-.143*sneak
    p.stretch+=.068*wilt-.133*recoil+.12*hear-.071*whisper
    a.x=.096*offer+.09*sneak
    a.hand(-1,wilt,.143,.527,.248,.733,'fist')
    a.hand(-1,again,.241,.746,.123,.184)
    a.hand(-1,recoil,.415,.733,.084,-.641)
    a.hand(-1,hear,.327,.456,.192,-1.169)
    a.hand(-1,whisper,.212,.592,.256,-.093)
    a.hand(1,1,.227,.261,-.046,-1.047,'fist')
    a.hand(1,offer,.403,.614,.269,-.635,'fist')
    a.hand(1,ear,.252,.709,.113,-.145,'fist')
    a.hand(1,sneak,.437,.562,.295,-.721,'fist')
    a.face('smug')
    a.face('smile',again+ear)
    a.face('scared',recoil)
    a.face('oops',wife)
    a.face('sad',whisper)
    a.shut(recoil)
    return
  }
  const breath=a.hit(1.654,1.984,2.257)
  const suspect=a.on(2.854,3.364,3.658,4.077)
  const refuse=a.at(5.643,5.883)
  a.look(-.871+.562*wilt+.534*breath-.181*wife+.868*refuse,
    .261*wilt-.238*breath+.107*yell-.153*suspect+.241*whisper,.181*again-.217*wife+.182*refuse)
  p.roll+=.178*yell+.109*wife-.193*refuse
  p.pitch+=.09*wilt-.157*breath+.088*yell
  p.stretch+=-.163*wilt+.119*again+.137*breath-.096*yell-.111*refuse
  a.both(wilt,.291,.273,.162,-1.355)
  a.heart(-1,again)
  a.both(breath,.407,.497,.132,-.91)
  a.hand(1,yell,.194,.667,.261,-.073)
  a.heart(-1,yell)
  a.hand(1,suspect,.087,.566,.275,.748,'fist')
  a.hand(-1,wife,.346,.542,.24,-1.221,'point')
  a.both(refuse,.312,.647,.186,-.187)
  a.face('sad')
  a.face('oops',again+suspect)
  a.face('angry',breath)
  a.face('shock',yell)
  a.face('smile',wife)
  a.face('scared',refuse)
  a.shut(wilt+yell)
}

export const kings={double:choir,rush:boots,quiet:statue,repeat:stroll,fifty:pie,bare:silk,resign:call} satisfies Book
