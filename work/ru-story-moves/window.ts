import {Vector3,type Group} from 'three'
import {accent,arc,beat,clamp,opposite,phase,ramp,wave} from '../choreography/motion'
import {gold,ink,make,reveal,sides,type Builder} from '../props/frame'
import {assembly,ivory,shaft,teal,up} from '../ru-props/helpers'
import {barbersKit,porcelain,wallpaper} from '../ru-serial-acting/shops'
import {crossRing,cupSafe,curlBow,onRing,rightCup,saucerHit,slope,spring,tabletop,tiptoe} from './bishops'

function hingedGrip(root:Group,name:string){
  const handle=make(root,m=>{
    m.drum('#813b1e',[0,0,0],.026,.023,1)
    for(const k of sides)m.drum(gold,[0,.33*k,0],.028,.028,.15)
  })
  handle.name=name
  const arm=new Vector3()
  return (from:Vector3,to:Vector3,amount:number)=>shaft(handle,from,to,arm,amount)
}

// Both rods follow the actual grips. Use their distance for the length
// of paper and their height difference to decide which way is downhill.
export const decorate:Builder=root=>{
  const sheet=assembly(root,'Pattern book')
  const {cloth,rolls}=wallpaper(sheet)
  cloth.name='Wallpaper'
  const level=make(sheet,m=>{
    m.block(ink,[0,0,.04],[.119,.346,.034],.013)
    m.block(gold,[0,0,.058],[.099,.332,.019],.006)
    m.block('#75ca1e',[0,0,.076],[.071,.291,.016],.007)
    for(const s of sides)m.block(teal,[0,s*.049,.086],[.074,.009,.01],.003)
  })
  level.name='Spirit level'
  const bubble=make(sheet,m=>m.ball(ivory,[0,0,0],[.034,.045,.017]))
  bubble.name='Bubble'
  const handles=['Near','Far'].map(name=>hingedGrip(root,name+' grip'))
  const a=new Vector3(),b=new Vector3(),axis=new Vector3()
  const hand=new Vector3(),end=new Vector3()
  rolls[0].name='Near roller'
  rolls[1].name='Far roller'
  return c=>{
    const {t,s}=c
    const amount=beat(t,.053,.171,.873,.975)
    c.palm(-1,.069,.024,a)
    c.palm(1,.069,.024,b)
    sheet.position.copy(a).lerp(b,.5)
    sheet.position.z+=c.human?.104:.096
    axis.copy(b).sub(a)
    const length=axis.length()
    sheet.quaternion.setFromUnitVectors(up,axis.normalize())
    const l=clamp(length*.97,.12,1)
    cloth.scale.y=l
    reveal(sheet,amount)
    for(const [i,o] of rolls.entries()){
      o.position.y=sides[i]*l*.5
      o.rotation.x=sides[i]*(2.23*l)
      c.palm(sides[i],c.human?.075:.056,.021,hand)
      end.copy(o.position).multiplyScalar(amount).applyQuaternion(sheet.quaternion).add(sheet.position)
      handles[i](hand,end,amount)
    }
    const slopeNow=axis.y+Math.sin(c.roll)*axis.x
    // Even the bubble gives up and pretends the sheet is level.
    const drift=clamp(4.7*slopeNow-.18*s*slope(t-.048),-1,1)
    bubble.position.set(0,.103*drift*(1-ramp(t,.785,.844)),.097)
    reveal(level,Math.min(1,l/.452))
    reveal(bubble,Math.min(1,l/.452))
  }
}

export const carry:Builder=root=>{
  const tray=assembly(root,'Tea service')
  const {saucer,cup}=porcelain(tray)
  saucer.name='Saucer'
  cup.name='Teacup'
  return c=>{
    const {t,s}=c
    const amount=beat(t,.037,.163,.876,.976)
    const first=tabletop(t),second=rightCup(t)
    const upend=ramp(t,.343,.505),rescue=ramp(t,.588,.776)
    const shake=accent(t,.779,cupSafe,.843)*wave(t-.784,13)
    tray.position.copy(c.palm(s,c.human?.074:.083,c.plush?.141:.107))
    tray.position.z+=.071
    tray.rotation.set(-c.pitch*.815,0,-.889*c.roll+.084*s*shake)
    reveal(tray,amount*1.104)
    const orientation=(upend+rescue)*Math.PI
    cup.rotation.set(0,s*(.242-.34*first),s*orientation,'YXZ')
    // Rotate about the middle of the vessel. Its rim is .136 squares up
    // from its foot. The two circular seats of the saucer differ in depth.
    cup.position.set(s*(.101*first+.073*second+.068*Math.sin(orientation)),
      .022+.069*(1-Math.cos(orientation))+.029*tiptoe(t)+.428*first+.508*second+
      .05*arc(t,cupSafe,.866),.085*first+.149*second)
  }
}

export const circus:Builder=root=>{
  const {comb,whiskers}=barbersKit(root,true)
  comb.name='Red comb'
  const hoop=make(root,m=>{
    m.ring(gold,[0,0,0],.225,.023)
    for(let i=0;i<12;i++){
      const angle=i*Math.PI/6
      m.ball(i%2?ivory:'#d32131',[.224*Math.cos(angle),0,.224*Math.sin(angle)],.024)
    }
    m.drum(teal,[0,-.108,-.224],.019,.022,.225)
    m.block(gold,[0,-.221,-.137],[.036,.03,.177],.011)
  })
  hoop.name='Circus hoop'
  const hold=hingedGrip(root,'Hoop grip')
  const palm=new Vector3(),pin=new Vector3()
  const a=new Vector3(),b=new Vector3()
  return c=>{
    const {s,t}=c
    const run=beat(t,.031,.161,.867,.988)
    c.grip(comb,s)
    comb.position.z+=c.human?.053:.045
    comb.rotation.set(0,0,s*(.456*accent(t,.125,.236,.302)-.121))
    reveal(comb,run*1.231)
    const bow=curlBow(t)
    const through=phase(t,spring,onRing)
    const travel=ramp(t,spring,.573)
    const hop=arc(through)
    const align=ramp(t,.49,crossRing)
    a.set(0,.16,0).applyQuaternion(comb.quaternion).add(comb.position)
    c.palm(opposite(s),.067,c.plush?.141:.109,b)
    b.z+=.165
    hoop.position.copy(b)
    hoop.position.y+=.259
    reveal(hoop,run)
    c.palm(opposite(s),c.human?.043:.051,c.human?.015:.033,palm)
    pin.set(0,-.221,-.137).multiplyScalar(run).add(hoop.position)
    hold(palm,pin,run)
    for(const [i,o] of whiskers.entries()){
      o.name=i?'Right curl':'Left curl'
      o.position.copy(a).lerp(b,travel)
      o.position.z+=.129*hop*(1-align)
      o.position.y+=.821*hop+.042*arc(t,onRing,.788)
      o.rotation.set(.433*bow,-s*.265*hop,
        sides[i]*(.119*wave(t,8)*hop+.277*bow)+s*.286*arc(t,.121,spring))
      reveal(o,run*1.152)
    }
  }
}
