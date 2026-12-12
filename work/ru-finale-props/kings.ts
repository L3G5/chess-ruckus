import { ExtrudeGeometry, Shape, Vector3 } from 'three'
import { tau, type Point } from '../../src/art/sculpt'
import { accent, arc, beat, phase, ramp } from '../choreography/motion'
import { face, flat, gold, make, reveal, sides } from '../props/frame'
import { amber, assembly, cherry, coal, ivory, teal } from '../ru-props/helpers'
import type { Build } from './index'
import { wear } from '../ru-serial-acting/stage'

export const hat:Build=root=>{
  const top=assembly(root,'Street hat')
  make(top,m=>{
    m.lathe('#36204a',[[0,-.187],[.135,-.187],[.138,-.172],[.119,-.031],[.122,-.023],
      [.188,-.018],[.19,-.007],[.186,.002],[.11,.002],[.111,-.016],[.119,-.156],[0,-.156]])
    m.lathe('#130e27',[[0,-.152],[.115,-.152],[.111,-.067],[.106,-.023],[.105,-.007]])
    m.ring('#796a9a',[0,-.005,0],.182,.009)
    m.drum('#ee2251',[0,-.061,0],.122,.128,.048)
    m.ring(gold,[0,-.081,0],.128,.005)
    for(const s of sides)m.ball(cherry,[s*.041,-.062,.123],[.042,.033,.016],[0,-s*.269,0])
    m.ball('#b91545',[0,-.062,.138],[.022,.025,.015])
  })
  const coin=make(root,m=>{
    m.drum(amber,[0,0,0],.055,.055,.017,face,18)
    for(const s of sides){
      m.ring('#ffeca2',[0,0,s*.009],.045,.006,flat,16)
      m.block('#fff1a3',[0,0,s*.011],[.032,.032,.005],.003,[0,0,.785])
    }
  })
  coin.name='First tip'
  const glint=make(coin,m=>{
    m.ball(ivory,[0,0,0],[.008,.072,.008])
    m.ball(ivory,[0,0,0],[.053,.008,.008])
  })
  glint.name='Wink'
  glint.position.set(.036,.042,.012)
  glint.castShadow=false
  const colors=glint.geometry.attributes.color
  for(let i=0;i<colors.count;i++)colors.setXYZ(i,4,3.97,2.67)
  return (t,a)=>{
    const show=ramp(t,4.05,4.33)
    const hit=accent(t,4.67,4.709,4.827)
    top.rotation.set(-.191-.077*hit,.046,(1-show)*1.085-.104*hit)
    top.position.set(.135,-.019,.027).applyQuaternion(top.quaternion).multiplyScalar(show).add(a.inside)
    top.position.y=Math.max(.235*show,top.position.y)
    reveal(top,show)
    const u=phase(t,4.324,4.68)
    coin.position.copy(top.position)
    coin.position.x+=.447*(1-u)
    coin.position.y+=.131*(1-u)+.392*arc(u)-.08
    coin.position.z+=.216*(1-u)
    coin.rotation.set(-.477,.34+tau*(u-.5),-.233)
    reveal(coin,beat(t,4.324,4.389,4.672,4.711))
    reveal(glint,accent(t,4.444,4.504,4.555))
  }
}

export const glasses:Build=root=>{
  const frames=make(root,m=>{
    const blue='#094d74'
    for(const s of sides){
      m.ring(blue,[s*.093,0,0],.075,.015,flat,20)
      m.ring('#7eeaff',[s*.093,0,.012],.074,.005,flat,20)
      m.tube('#fbfdff',[[s*.093-.04,.012,.007],[s*.093-.024,.034,.007],
        [s*.093+.002,.044,.007]],.007,5,6)
      m.tube(blue,[[s*.176,0,0],[s*.194,0,-.054],[s*.2,-.003,-.149],[s*.196,-.033,-.222]],.011)
      m.ball(gold,[s*.174,.009,.006],.015)
    }
    m.tube(gold,[[-.024,.004,0],[0,.019,.005],[.024,.004,0]],.012)
  })
  frames.name='Lost spectacles'
  return (t,a)=>{
    const feel=accent(t,3.194,3.255,3.456)
    const puppet=a.style==='festival'
    const wood=a.style==='court'
    const base=wood?.147:puppet?.219:.153
    const depth=wood?.026:puppet?.277:.213
    wear(frames,a.face,0,base+.012*feel,depth,wood?.876:puppet?1.139:1,-.031,0,.085-.117*feel)
  }
}

export const pie:Build=root=>{
  const plate=assembly(root,'Last pie')
  plate.position.set(0,.003,.36)
  make(plate,m=>{
    m.lathe('#fff4d2',[[0,0],[.136,0],[.19,.011],[.241,.034],[.242,.046],[.229,.05],
      [.172,.027],[0,.024]])
    m.ring(teal,[0,.044,0],.235,.009)
    m.ring(gold,[0,.035,0],.205,.005)
    m.lathe('#e47620',[[0,.026],[.119,.026],[.16,.039],[.179,.083],[.194,.099],
      [.189,.125],[.172,.157],[.135,.185],[.091,.203],[.043,.211],[0,.214]])
    for(let i=0;i<24;i++){
      const a=i*tau/24
      m.ball(i%2?'#ffb345':'#ffcb6d',[.185*Math.sin(a),.115,.185*Math.cos(a)],
        [.036,.024,.021],[.11,a,-.358])
    }
    // An egg-washed crust with slits revealing a little jam.
    for(let i=-1;i<=1;i++){
      const x=.072*i,y=i?.193:.209
      m.ball('#ffcd73',[x,y,0],[.025,.012,.077],[0,-.317,-.33*i])
      m.ball('#731333',[x,y+.006,0],[.014,.009,.067],[0,-.317,-.33*i])
      m.ball('#cc2247',[x+.002,y+.012,-.008],[.009,.006,.042],[0,-.317,-.33*i])
    }
  })
  return ()=>{}
}

// Two halves share the same low point until the tear. The first matrix
// column follows the pull between the gloves, the hems still hang vertically.
export const silk:Build=root=>{
  const red='#e01538',light='#fc4050',dark='#991333'
  const ends=sides.map(s=>{
    const fabric=make(root,m=>{
      const edge=new Shape()
      edge.moveTo(0,.04)
      edge.quadraticCurveTo(.132*s,.066,.25*s,.067)
      edge.lineTo(.25*s,-.103)
      edge.quadraticCurveTo(.131*s,-.128,0,-.041)
      edge.closePath()
      const cloth=new ExtrudeGeometry(edge,{depth:.016,bevelEnabled:false,curveSegments:9})
      m.stamp(cloth,red)
      cloth.dispose()
      m.tube(light,[[0,.034,.015],[.126*s,.051,.015],[.25*s,.055,.015]],.009,6,9,false)
      m.tube(gold,[[0,-.026,.016],[.116*s,-.083,.016],[.25*s,-.088,.016]],.006,6,8,false)
      m.tube(dark,[[0,-.013,.015],[.134*s,-.038,.015],[.25*s,-.032,.015]],.009,6,7,false)
      for(const x of [.08,.15,.22])m.block(amber,[x*s,.017,.018],[.019,.019,.004],.002,[0,0,.785])
    })
    fabric.name=s===1?'Left scrap':'Right scrap'
    fabric.matrixAutoUpdate=false
    const tie=make(root,m=>{
      for(const j of sides){
        const at:Point=[j*.093,0,0]
        m.drum(red,at,.084,.031,.137,[0,0,-j*Math.PI/2],9)
        m.ball(light,[.151*j,0,0],[.029,.087,.073])
        m.ball(dark,[.172*j,0,0],[.011,.056,.039])
        m.tube(dark,[[.036*j,0,.033],[.085*j,-.003,.053],[.131*j,-.017,.067]],.01)
        m.tube(amber,[[.134*j,-.061,.041],[.135*j,0,.075],[.134*j,.063,.04]],.006)
      }
      m.block('#c70738',[0,0,.026],[.092,.112,.106],.029)
      m.ball(gold,[0,.004,.083],.023)
    })
    tie.name=s===1?'Left bow tie':'Right bow tie'
    return {s,fabric,tie}
  })
  const center=new Vector3(),span=new Vector3(),neck=new Vector3()
  return (t,a,b)=>{
    const pull=accent(t,.147,.29,.472)+accent(t,1.11,1.33,1.595)+ramp(t,4.033,4.172)
    const rip=ramp(t,4.18,4.394)
    const fold=ramp(t,4.321,4.531)
    center.copy(a.inside).lerp(b.outside,.5)
    center.y-=.066-.054*pull
    center.z+=.045
    for(const {s,fabric,tie} of ends){
      const actor=s===1?a:b
      const glove=s===1?a.inside:b.outside
      span.subVectors(center,glove)
      span.x*=1-.781*rip
      span.y=span.y*(1-rip)-.1*rip
      span.z-=.026
      const width=1-fold
      fabric.visible=width>.005
      fabric.matrix.set(
        span.x*4*s*width,0,0,glove.x,
        span.y*4*s*width,width,0,glove.y,
        span.z*4*s*width,0,width,glove.z+.026,
        0,0,0,1)
      fabric.matrixWorldNeedsUpdate=true
      const when=s===1?4.63:4.79
      const fix=accent(t,when-.072,when,when+.11)
      const puppet=actor.style==='festival'
      const wood=actor.style==='court'
      neck.set(0,wood?.597:puppet?.464:.539,wood?.166:puppet?.309:.236).applyMatrix4(actor.torso)
      tie.position.copy(glove).lerp(neck,fold)
      const e=actor.torso.elements
      const yaw=Math.atan2(e[8],e[10]),roll=Math.atan2(e[1],e[5])
      tie.rotation.set(-.16,yaw,roll+s*(.366*(1-fold)-.222*fix+.077),'YXZ')
      reveal(tie,fold*(1+.091*fix))
    }
  }
}

export const phone:Build=root=>{
  const receiver=make(root,m=>{
    const red='#ef173b',pink='#ff6d55'
    m.tube(red,[[-.051,-.153,0],[-.006,-.119,0],[.009,0,0],[-.006,.118,0],[-.051,.153,0]],.037,9,15)
    for(const s of sides){
      const y=s*.151
      m.ball(red,[-.042,y,0],[.059,.054,.049])
      m.drum(red,[-.067,y,0],.048,.072,.065,[0,0,-1.57])
      m.drum(coal,[-.103,y,0],.069,.069,.024,[0,0,-1.57])
      m.ring(pink,[-.096,y,0],.068,.007,[0,1.57,0],16)
      for(let i=0;i<6;i++)m.ball('#645376',[-.114,y+Math.cos(i*tau/6)*.032,Math.sin(i*tau/6)*.032],.008)
    }
    m.tube(pink,[[.004,-.089,.034],[.014,0,.034],[.004,.089,.034]],.006,6,7)
  })
  receiver.name='Receiver'
  return (t,a)=>{
    const ear=beat(t,2.84,3.24,5.471,5.932)
    const voice=accent(t,2.151,2.303,2.681)
    const secret=beat(t,4.894,5.307,5.487,5.861)
    const offer=ramp(t,1.122,1.29)
    const puppet=a.style==='festival'
    receiver.position.copy(a.inside)
    receiver.position.x+=(puppet?.114:.016)*ear-.041*voice+.011*secret
    receiver.position.x+=.055*accent(t,1.11,1.263,1.412)+.037*accent(t,2.951,3.087,3.218)
    receiver.position.z+=.049+(puppet?.058:.015)*ear+.117*voice+.053*secret
    receiver.position.y+=(a.style==='court'?.058:-.032)*ear
    receiver.rotation.set(-.112-.177*ear,2.956-2.566*ear+.224*secret,-.347-.313*voice+.227*ear-.386*secret,'YXZ')
    reveal(receiver,offer)
  }
}
