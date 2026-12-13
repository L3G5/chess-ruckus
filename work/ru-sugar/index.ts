import type {Act} from '../choreography/duet'
import {accent,arc,beat,blink,both,emote,hand,opposite,phase,ramp,random} from '../choreography/motion'

export const offer=.188, beg=.335, crunch=.496, tug=.592, pop=.618, gone=.745, land=.795, throb=.84
export const swell=(t:number)=>beat(t,.643,.718,.897,.955)+.37*accent(t,.781,throb,.896)

export const sugar:Act=['One sugar lump',({p,s,spec,t,victim})=>{
  const near=spec.cameraSide?(victim?opposite(spec.cameraSide):spec.cameraSide):s
  const far=opposite(near)
  const plush=spec.style==='festival',wood=!spec.style||spec.style==='court'
  const human=!wood&&!plush
  const photo=spec.photo, busy=spec.crowded
  const eager=random(spec.seed,4),ouch=random(spec.seed,7)
  const present=ramp(t,.018,victim?.157:.089)
  const raise=beat(t,.196,.292,.332,.421)
  const sniff=accent(t,.144,.204,.263)
  const prepare=accent(t,.372,.422,.47)
  const bite=beat(t,.432,crunch,.512,.567)
  const pull=beat(t,.516,tug,.605,.666)
  const snap=accent(t,.6,.663,.73)
  const jump=arc(t,.238,.428)
  p.left.compact=p.right.compact=true
  p.aim=present
  p.side=p.yaw=p.roll=0
  if(victim){
    // He has had lessons. Sit, beg with BOTH paws and follow the cube
    // all the way back down. After the crunch, try to take the hand too.
    const pose=beat(t,.193,.286,.365,.447)
    const paw=accent(t,.221,.284,beg)-accent(t,.303,.364,.419)
    const out=ramp(t,pop,gone)
    const recoil=arc(t,pop,gone)
    const gulp=accent(t,.523,.548,.583)
    const back=busy?.173:.31
    const reach=plush?.012:wood?.099:.316
    p.pitch=(plush?-.049:.023)*sniff-back*pose-.093*prepare+reach*bite-(back+.046)*pull-(busy?.324:1.164)*out
    p.stretch=1-.106*sniff+.109*pose-.14*prepare-.092*bite+.071*pull-.136*gulp
    p.lift=(.132+.055*eager)*jump+(human?.034:.067)*bite+.285*recoil
    p.forward=(human?.076:.013)*bite-(plush?(photo?.196:.131):wood?.032:0)*beat(t,.059,.154,.518,.563)-(busy?.035:.149)*pull-.14*out
    p.roll=near*(.056*paw+.296*out)
    p.yaw=near*(.126*pose+.256*recoil)
    p.headPitch=.238*sniff+(human?.338:.189)*pose+.138*prepare+(plush?.116:wood?.277:.337)*bite+.186*pull-.37*recoil
    p.headYaw=near*((human?.358:.213)*present+.123*paw-.073*bite+.085*pull+.325*recoil)
    p.headRoll=near*(.108*sniff-.115*jump+.117*gulp)
    p.lookX=-near*(.566*present-.24*sniff)
    p.lookY=-.448*sniff-.455*raise-.548*prepare-.696*bite+.69*pull
    p.scale=1-ramp(t,.637,gone)
    for(const h of [near,far]){
      const k=h*near
      hand(p,h,pose,human?-.097:-.045,.174+k*.067*paw,.211,-.591+.373*k*paw,'fist',.11)
      hand(p,h,bite,.015,-.116,-.165,-.16)
      hand(p,h,pull,.056,k*.061,-.052,-.437)
      hand(p,h,recoil,.119,.312-k*.094,-.096,-1.127,'open')
    }
    if(plush||wood){
      const tuck=beat(t,.14,.211,.43,.479)
      both(p,tuck,.029,-.117,-.09)
      if(!photo)both(p,pose,plush?.109:.039,plush?.035:.083,.172)
      else if(plush)both(p,pose,.071,-.029,.016)
      if(wood&&photo){
        both(p,present,.048,-.145,-.177)
        both(p,recoil,.043,-.19,-.065)
      }
    }
    blink(p,Math.max(sniff,bite,gulp))
    emote(p,'oops',sniff)
    emote(p,'smile',pose+prepare)
    emote(p,'smug',bite+gulp)
    emote(p,'angry',pull)
    emote(p,'shock',recoil+out)
  }else{
    // Offer low. Raise the price by one jump. Both actors brace in
    // opposite directions until the thumb lets go and salutes by itself.
    const hold=beat(t,.037,.165,.895,.963)
    const up=beat(t,.633,.719,.881,.971)
    const inspect=beat(t,.712,.778,.874,.976)
    const bounce=accent(t,.747,land,.868)
    const sting=accent(t,land,throb,.918)
    const launch=phase(t,.613,land)
    const run=ramp(t,.632,land)
    const step=plush?.021:.047
    p.advance=step*ramp(t,.026,.207)+(1-step)*run
    p.lift=.067*arc(t,.052,.206)+(.246+.038*ouch)*arc(launch)
    p.aim*=1-ramp(t,.936,.997)
    p.stretch=1-.089*sniff+.055*raise-.076*prepare-.065*bite+.076*pull-.145*bounce+.097*sting
    p.pitch=-.052*sniff+.062*raise-.129*pull-.212*snap-.061*sting
    p.roll=near*(.085*raise-.051*pull-.074*sting)
    p.headYaw=near*((photo?.389:.538)*hold-.121*sniff-.19*pull-.27*inspect+.384*sting)
    p.headPitch=-.183*raise+.242*prepare+.152*bite+.094*pull-.452*snap+.129*inspect-.223*sting
    p.headRoll=near*(.047*raise+.132*bite-.226*pull+.23*inspect)
    p.lookX=-near*(.713*hold+.117*pull-.663*sting)
    p.lookY=.569*raise-.347*prepare-.176*pull-.177*inspect+.425*sting
    const reach=human?.54:.458
    const high=plush?.106:human?.107:.041
    hand(p,near,hold,human?-.166:-.139,high,reach,-.41,'fist')
    hand(p,near,raise,.018,.288+.049*eager,photo?.044:-.084,.095)
    hand(p,near,prepare,-.013,.049,.008)
    if(wood)hand(p,near,bite,.023,-.047,-.023)
    hand(p,near,pull,.071,.034,photo?.067:-.052,.163)
    hand(p,near,up,.017,.111,.043,-.256)
    hand(p,near,sting,busy?-.031:.027,.094,photo&&plush?.042:busy?-.051:.022)
    if(plush&&busy)hand(p,near,inspect,-.084,0,0)
    hand(p,far,hold,.036,.019,-.115,-.137)
    hand(p,far,raise,plush?.025:-.044,.202,.187,.121,'point')
    hand(p,far,bite,.042,.159,.018,-.62,'open')
    hand(p,far,pull,.031,.071,-.165,-.593,'open')
    hand(p,far,up,busy?-.012:.034,busy?-.066:.068,.078,-.938,'open')
    if(busy){
      const pass=beat(t,.646,.679,.719,.755)
      hand(p,far,pass,plush?-.144:-.054,plush?-.014:-.043,plush?.084:.218,.251)
    }
    if(photo){
      const tuck=accent(t,.051,.106,.183)+accent(t,.882,.929,.983)
      hand(p,near,tuck,0,-.119,.131)
      p.headPitch-=.207*hold
      p.headYaw+=near*(.221*prepare-.173*sting)
    }
    blink(p,Math.max(snap,bounce))
    emote(p,'smile',hold)
    emote(p,'smug',raise+prepare)
    emote(p,'shock',bite+pull)
    emote(p,'scared',snap+up)
    emote(p,'sad',inspect)
    emote(p,'shock',sting)
  }
  if(photo){p.headPitch*=.53;p.headRoll*=.62}
}]
