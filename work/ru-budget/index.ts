import type {Act} from '../choreography/duet'
import {accent,arc,beat,blink,clamp,emote,glove,hand,opposite,ramp,random} from '../choreography/motion'
import {caught,cue,flounce,high,hinge,joint,keyTop,land,lip,open,rest,setDown,slam,snatch,strike,toss} from './marks'
import {dip,lidAngle} from './score'

export const budget:Act=['The royal budget',({p,s,spec,t,victim})=>{
  const near=spec.cameraSide?(victim?opposite(spec.cameraSide):spec.cameraSide):s
  const far=opposite(near)
  const wood=!spec.style||spec.style==='court',felt=spec.style==='festival'
  const diagonal=spec.distance>1.3
  // Step apart before the piano rises. The diagonal is already wide enough.
  const room=diagonal?0:felt?.162:wood?.168:.145
  const flourish=random(spec.seed,12),spring=random(spec.seed,28)
  const turn=ramp(t,.014,.14)
  const up=accent(t,.089,setDown,.226)
  const offer=beat(t,.16,toss,snatch,caught)
  const flick=accent(t,.186,toss,.32)
  const conduct=accent(t,.237,.302,cue)
  const key=accent(t,cue,strike,.422)
  const bright=accent(t,strike,high,.524)
  const pluck=accent(t,.445,snatch,.517)
  const pull=accent(t,.5,caught,.619)
  const shut=accent(t,.551,slam,.632)
  p.aim=turn
  p.side=0
  p.left.compact=p.right.compact=true
  p.forward=-room*beat(t,.017,.137,.646,victim?.759:land)
  if(victim){
    // A virtuoso lifting one delicate finger. The free hand is already
    // taking a bow when she sees what the King has in the other one.
    const bow=accent(t,.104,open,.27)
    const poised=beat(t,.207,.306,cue,.369)
    const stop=accent(t,.45,.509,.547)
    const recoil=accent(t,.516,.553,slam)
    const huff=beat(t,.508,.546,.679,.749)
    const turnAway=ramp(t,.614,.733)
    const rise=arc(t,.619,.742)
    const glare=beat(t,.451,.492,.547,.596)
    p.pitch=.037*bow-.093*poised-.043*bright-.013*stop-.077*rise
    p.roll=near*(.087*up-.081*conduct+.066*bright-.062*stop-.173*rise)
    p.yaw=near*(.243*turn+.479*up+.161*conduct+.334*bright-.123*stop-.299*ramp(t,.497,.536)+2.77*turnAway)
    p.headPitch=.231*bow-.148*poised+.268*key-.367*bright+.367*glare-.226*recoil+.242*shut-.286*rise
    p.headRoll=near*(.18*up-.124*bow-.224*conduct+.246*bright-.251*glare+.232*rise)
    p.headYaw=near*(.272*turn+.181*up-.108*bow+.116*poised-.083*key+.14*bright+.097*glare+.441*recoil+.296*shut-.65*turnAway)
    if(spec.photo)p.headYaw+=near*(.347*turn+.658*bow-.76*glare-.85*recoil-.449*key)
    p.lookX=near*(.782*up-.54*bow+.63*poised-.566*key+.523*bright-.918*glare-.977*turnAway)
    p.lookY=.588*up-.875*bow-.624*poised-.965*key+.989*bright-.91*glare+.469*recoil-.91*shut+.735*rise
    p.lift=.087*arc(t,.042,setDown)+(.3+.137*spring)*rise
    p.stretch=1+.113*up-.094*bow+.114*poised-.062*key+.116*bright-.112*stop+.131*recoil-.14*shut+.13*rise
    p.scale=1-ramp(t,.635,.749)
    if(felt&&spec.photo)p.stretch+=.229*(key+stop)
    hand(p,near,up,.095,felt?-.107:.113,-.084,-.488,'open')
    hand(p,far,up,.112,felt?-.093:.154,-.091,-.978,'open')
    hand(p,near,bow,.082,felt?-.041:.035,.073,-.44)
    hand(p,near,poised,.12,felt?-.056:.174,.082,-.618,'point')
    if(felt)hand(p,far,beat(t,.168,.194,.42,.441),.017,-.081,-.021)
    hand(p,far,poised,.093,felt?-.131:.092,-.09,-.81,'open')
    hand(p,far,bright,.095,felt?-.079:.184+.101*flourish,.041,-1.046,'open')
    hand(p,near,bright,.078,felt?-.026:.048,-.092,-.313)
    hand(p,near,glare,.09,felt?-.053:.02,felt?.031:-.119,-.812)
    hand(p,far,stop,felt?.079:.128,felt?-.085:.221,.092,-.357)
    hand(p,far,huff,.09,felt?-.058:.137,-.13,-.81,'open')
    hand(p,near,rise,-.031,felt?-.045:.116,.148,-.519)
    hand(p,far,rise,.113,felt?-.045:.132,-.127,-.652)
    // Aim the glove in the same frame as the keys. At each contact
    // the torso is vertical. Reverse its yaw and compensate for costume.
    const depth=spec.distance/2+room
    const width=felt?.3:wood?.325:.31
    const size=felt||wood?1:1.027
    const scale=1+(p.stretch-1)*(wood?.68:felt?1:.73)
    const reach=(weight:number,x:number,y:number,z:number,point=false)=>{
      const az=near*p.yaw,h=glove(p,near)
      const across=(x*Math.cos(az)-z*Math.sin(az))*Math.sqrt(scale)/size
      const front=(z*Math.cos(az)+x*Math.sin(az))*Math.sqrt(scale)/size
      h.x+=weight*(near*(across-width)-h.x)
      h.z+=weight*(front-(felt?.097:.1)-h.z)
      h.y+=weight*((y-p.lift)/(scale*size)-(felt?.381:.37)-h.y)
      h.roll+=weight*((point?2.471:felt||wood?.927:2.311)*near-h.roll)
      if(weight>.24)h.gesture=point?'point':'fist'
    }
    if(wood&&spec.photo)hand(p,near,accent(t,.299,.332,.36)+accent(t,.4,.426,.456),.128,-.132,.097)
    const play=beat(t,.305,.37,.396,.45)
    const finger=felt?.231*scale:wood?.235:.113
    reach(play,(felt?.201:wood?.186:.216)+.181*(1-key),
      keyTop+finger-dip(t)+.026*(1-key),depth-(felt?.177:wood?.163:.124),true)
    const angle=lidAngle(t)
    const press=beat(t,.501,.553,.609,.655)
    const knuckle=felt?.108:wood?.105:.078
    // Sweep the wrist outside the cameo on the way to the cover.
    const sweep=.125*Math.sin(angle)+.193*arc(t,.495,.553)+.084*accent(t,.61,.63,.667)
    reach(press,hinge+lip*Math.cos(angle)+(felt?.023:wood?-.017:.029)+sweep,
      joint+lip*Math.sin(angle)+knuckle,depth-.128)
    blink(p,Math.max(bow,.77*bright,shut))
    emote(p,'smile',turn)
    emote(p,'smug',poised)
    emote(p,'shock',bright)
    emote(p,'oops',glare)
    emote(p,'angry',huff)
  }else{
    // The King conducts with one hand and holds on to his money
    // with the other. The first note is quite enough, thank you.
    const pocket=accent(t,.069,.176,toss)
    const eager=beat(t,.117,toss,.388,.478)
    const catchCoin=beat(t,snatch,caught,.611,.681)
    const wince=accent(t,.566,slam,.655)
    const hold=accent(t,.62,flounce,.713)
    const hop=arc(t,.666,land)
    const down=accent(t,.757,land,.846)
    const sleep=beat(t,.752,.824,.913,.981)
    const nod=beat(t,land,.831,.913,.981)
    const sigh=accent(t,.815,rest,.926)
    const peek=accent(t,.899,.939,.988)
    p.aim*=1-ramp(t,.929,.994)
    p.advance=ramp(t,.66,land)
    p.lift=.063*arc(t,.029,.156)+(diagonal&&felt?.51:.231+.09*spring)*hop
    p.yaw=near*(.607*p.aim+.199*pocket+.023*offer+.131*conduct+.263*bright-.193*pluck+.561*catchCoin+.322*hop+.711*sleep+.261*peek)
    p.pitch=.069*pocket-.091*flick+.089*key-.088*bright+.073*pluck-.038*pull-.099*wince+.073*hold-.087*hop+.131*nod
    p.roll=near*(.091*up-.083*flick+.068*conduct-.057*key+.062*bright-.114*pluck+.081*pull-.089*wince-.154*hop-.104*nod)
    p.stretch=1-.102*pocket+.108*flick-.088*key+.089*bright-.123*pull+.135*wince-.144*hold+.169*hop-.167*down-.08*sleep+.097*sigh
    p.headYaw=near*(.35*up+.25*pocket-.077*flick+.162*conduct-.236*key+.147*bright-.326*pluck+.211*pull-.328*wince+.274*hold+.064*sleep-.349*peek)
    p.headPitch=.254*pocket-.32*flick-.073*conduct+.128*key-.346*bright+.214*pluck+.274*pull-.191*wince+.186*hold-.117*hop+.148*down+.193*sleep-.11*sigh-.167*peek
    p.headRoll=near*(.149*up-.223*offer+.309*bright+.184*pull-.204*wince+.21*hop-(.54+.163*flourish)*sleep+.224*peek)
    p.lookX=near*(.76*pocket-.731*flick-.887*key+.458*bright-.729*pluck+.94*pull-.83*wince+.869*hold-.899*peek)
    p.lookY=-.713*pocket+.904*flick-.762*key+.915*bright-.397*pluck-.845*pull+.853*wince-.827*hold-.668*down+.719*peek
    hand(p,near,pocket,.086,-.103,-.12,-.307)
    hand(p,near,offer,.028,felt?.018:.062,.111,-.677)
    hand(p,near,flick,.009,.095,.073,-.358)
    hand(p,near,pluck,-.033,felt?.057:.136,.049,-.884)
    hand(p,near,catchCoin,.022,-.024,.107,-.49)
    hand(p,near,pull,-.021,.029,.086,-.054)
    hand(p,far,accent(t,.082,.159,.215),-.018,-.029,-.073)
    hand(p,far,eager,.073,felt?.021:.19,-.074,-.744,'point')
    hand(p,far,conduct,.014,felt?-.037:.13,-.009,.214)
    hand(p,far,key,-.031,-.097,-.021,-.322)
    hand(p,far,bright,.065,felt?-.078:.173,-.069,-.761,'open')
    if(felt)hand(p,far,accent(t,caught,.581,slam),-.055,-.021,-.021)
    hand(p,far,catchCoin,-.102,felt?-.038:.038,-.078,-1.152)
    hand(p,far,wince,felt?.102:.153,felt?-.116:.187,-.025,-.128,'open')
    hand(p,near,hold,.074,-.064,-.137)
    hand(p,near,hop,-.031,felt?-.117:.073,-.132,-.355)
    if(felt)hand(p,near,accent(t,.744,.778,.8),.059,-.067,-.038)
    if(felt)hand(p,far,accent(t,.744,.778,.8),.055,-.083,-.054)
    hand(p,far,hop,.053,felt?-.147:.101,-.094,-.415)
    // One hand under his cheek. The other reaches across to prop it up.
    hand(p,near,sleep,felt?.069:wood?-.02:-.088,felt?.019:wood?.203:spec.photo?.221:.346,.127,1.398,'open')
    if(!wood&&!felt)hand(p,far,accent(t,.764,.787,.816),.021,-.082,-.058)
    hand(p,far,sleep,felt?-.428:-.499,felt?-.091:wood?.101:spec.photo?.139:.221,.181,1.53,'open')
    hand(p,near,peek,.039,.04,.013,-.227)
    if(felt){
      // Unfold the two mittens below the beard.
      const lower=accent(t,.923,.951,.98)
      hand(p,near,lower,.023,-.045,-.012)
      hand(p,far,lower,.014,-.068,-.013)
    }
    blink(p,Math.max(.657*accent(t,.384,.417,.454),pull,wince,down,sleep))
    emote(p,'smile',up+eager)
    emote(p,'smug',bright)
    emote(p,'oops',pluck)
    emote(p,'smug',catchCoin)
    emote(p,'shock',wince)
    emote(p,'smile',sleep)
    emote(p,'smug',peek)
  }
  p.lookX=clamp(p.lookX,-1)
  p.lookY=clamp(p.lookY,-1)
  // Leave the large felt gloves a finger's width from the face.
  if(felt){
    const shrink=.119*beat(t,.059,.092,.955,.995)
    glove(p,far).scale-=shrink
    glove(p,near).scale-=shrink*(victim?1-beat(t,.326,.367,.607,.659):.6)
  }
  if(spec.photo){
    p.headYaw*=.588
    p.headRoll*=.59
    p.headPitch*=.38
  }
}]
