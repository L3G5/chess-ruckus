import type {Act} from '../choreography/duet'
import {accent,arc,beat,blink,clamp,emote,hand,opposite,ramp,random} from '../choreography/motion'
import {away,flag,gap,hide,interview,land,length,offer,slap,touch,turn} from './marks'

export const micTurn:Act=['An exclusive',({p,s,spec,t,victim})=>{
  const near=spec.cameraSide ? victim ? opposite(spec.cameraSide) : spec.cameraSide : s
  const far=opposite(near)
  const wood=spec.style==='court'||!spec.style
  const plush=spec.style==='festival'
  const human=!wood&&!plush
  const q=interview(t,plush,wood)
  const width=wood?(victim?.325:.295):plush?.3:.31
  const palmY=plush?.381:.37,palmZ=plush?.097:.1
  const flair=random(spec.seed,3)
  const expect=beat(t,.136,.241,.322,.407)
  const push=beat(t,.347,touch,.442,.494)
  const listen=beat(t,.492,.576,.663,.739)
  p.left.compact=p.right.compact=true
  p.side=p.roll=p.lift=p.pitch=0
  p.stretch=1
  if(victim){
    // About to sing. A change of mind. She nudges the flag with one
    // hand, brings that same hand to her ear and waits for his reply.
    const nod=accent(t,.354,.396,.451)
    const wait=accent(t,.583,.632,.701)
    const depart=ramp(t,.66,.747)
    const take=beat(t,.321,.412,.461,.531)
    p.aim=ramp(t,.034,.192)
    p.yaw=near*(.268*expect+.531*listen)
    p.pitch=-.117*expect+.155*listen
    p.stretch+=.075*expect-.118*depart
    p.headPitch=-.389*expect+.277*nod-.218*q.push+.223*wait
    p.headYaw=near*(.296*expect+.383*take+.532*listen)
    p.headRoll=near*(.253*expect-.161*nod-(.324+.147*flair)*listen)
    p.lookX=near*(-.652*expect-.771*listen)
    p.lookY=.657*expect-.614*take+.227*listen
    hand(p,near,expect,plush?.221:.073,.221+.078*flair,-.084,-.673,'open')
    hand(p,far,expect,plush?.165:.051,.142,-.111,-.639,'open')
    const scale=human?1.027:1
    hand(p,near,push,(q.x+.146)/scale-width,(q.y+flag*q.dy-(human?.122:.165))/scale-palmY,
      (gap-q.z-flag*q.dz-.066)/scale-palmZ,human?-.051:-.29,'point')
    hand(p,far,take,-.108,-.083,.139,-.382,'fist')
    hand(p,near,listen,plush?.179:wood?.064:spec.photo?.055:-.029,human?.376:.333,plush?-.08:wood?-.012:.025,-.185,'open')
    hand(p,far,listen,.083,.007,-.201,-1.143,'open')
    // Arc the finger around the portrait rim and the Festival braids.
    if(wood)hand(p,near,accent(t,.349,.385,touch),.037,-.013,.031)
    if(plush){
      hand(p,near,accent(t,.337,.362,.391)+accent(t,.666,.693,.732),.055,-.008,.046)
      hand(p,near,accent(t,.449,.474,.505),.044,-.019,.015)
      hand(p,near,accent(t,.124,.19,.248)+accent(t,.471,.534,.579),.057,-.041,.078)
      hand(p,far,accent(t,.127,.174,.219)+accent(t,.33,.364,.406),.074,-.063,.022)
    }
    blink(p,accent(t,.189,.245,.331)+accent(t,.61,.634,.661))
    emote(p,'smile',expect)
    emote(p,'smug',take+listen)
    p.scale=1-depart
  }else{
    // He has just asked the question. Then his own microphone asks
    // him. The second hand arrives an entire beat after he freezes.
    const mark=clamp(1-gap/Math.max(1,spec.distance))
    const arrive=ramp(t,away,land)
    const boast=beat(t,.043,.173,.277,.363)
    const lean=beat(t,.264,offer,.424,.461)
    const recoil=beat(t,.453,turn,.543,.597)
    const cover=beat(t,.536,slap,.659,.743)
    const hold=beat(t,.057,.152,.682,.75)
    const look=beat(t,.558,hide,.692,.753)
    const denial=beat(t,human?.71:.749,.815,.865,.963)
    const sink=accent(t,.767,.804,.878)
    p.advance=mark*ramp(t,.043,.227)+(1-mark)*arrive
    // Keep a large portrait edge-on until the bishop is through
    // the narrow diagonal between the two front-row spectators.
    const packed=plush&&spec.crowded&&spec.photo
    p.aim=packed?beat(t,.019,.142,.764,.845):beat(t,.019,.142,.682,.81)
    p.lift=.095*arc(t,.034,.213)+.167*arc(t,away,land)
    p.yaw=near*.29*denial
    p.pitch=-.125*recoil-.114*accent(t,.029,.068,.124)+.095*sink
    p.stretch-=.094*accent(t,.009,.052,.117)+.142*sink
    const shake=accent(t,.768,.812,.856)-accent(t,.838,.877,.914)
    p.headYaw=near*(.426*boast+.569*lean+(.785+.267*flair)*recoil+.745*look-.32*denial+.411*shake)
    if(packed)p.headYaw*=1-beat(t,.737,.761,.776,.82)
    p.headPitch=-.141*boast+.027*lean-.333*recoil+.448*look-.193*denial
    p.headRoll=near*(-.196*boast+.271*lean-.24*recoil+.135*look-.233*denial)
    p.lookX=near*(-.713*lean+.837*recoil-.614*look)
    p.lookY=.448*lean-.923*recoil-.863*look+.741*denial
    hand(p,near,hold,q.x+q.offset-width,q.y-.018-palmY,q.z-.032-palmZ,.03+1.147*lean+.287*q.push,'fist')
    hand(p,far,boast,.041,.171,-.062,-.571,'point')
    hand(p,far,lean,plush?-.018:-.065,-.062,-.172,-.234)
    hand(p,far,recoil*(1-cover),plush?.141:.074,.231,-.173,-.294,'open')
    const reach=(human?.123:.116)-(human?.011:plush?.006:0)*(1-q.tuck)
    hand(p,far,cover,.059-width,q.y+length*q.dy+.082+reach*q.size-palmY,
      q.z+length*q.dz-palmZ,1.46,'open')
    hand(p,far,accent(t,.657,.697,.739),.019,.129,.083)
    if(packed)hand(p,far,accent(t,.711,.751,.782),-.139,-.071,.119)
    if(wood&&spec.photo)hand(p,far,accent(t,.68,.71,.74),.012,-.021,.067)
    hand(p,far,denial,wood?.125:plush?.131:.07,.267,human?.007:-.108,-.367,'open')
    hand(p,near,denial,-.111,-.049,.143,-.576,'fist')
    hand(p,far,accent(t,.53,.554,slap),.059,.049,.253)
    blink(p,accent(t,.26,.285,.322)+accent(t,.557,slap,.608)+sink)
    emote(p,'smile',boast)
    emote(p,'smug',lean)
    emote(p,'shock',recoil)
    emote(p,'scared',cover+look)
    emote(p,'oops',denial)
  }
  if(spec.photo){
    p.headPitch*=.33
    p.headRoll*=.58
  }
}]
