import { Euler, Quaternion, Vector3 } from 'three'
import { tau } from '../../src/art/sculpt'
import { accent, arc, beat, phase, ramp, wave } from '../choreography/motion'
import { flat, gold, make, reveal, sides } from '../props/frame'
import { amber, assembly, cherry, coal, ivory, mint, teal } from '../ru-props/helpers'
import type { Performer } from '../ru-sketch-props/marks-frame'
import { wear } from '../ru-serial-acting/stage'
import type { Build } from './index'

// The hatband sits on the pawn's existing hair, helmet or spherical head.
// Coordinates here are local to the head, before the jump stretches the body.
function seat(b:Performer){
  return b.style==='court'?.131:b.style==='festival'?.174:b.style==='modern'?.153:.187
}
function size(b:Performer){
  return b.style==='court'?.874:b.style==='festival'?1.065:b.style==='modern'?.936:1.067
}

export const pony:Build=root=>{
  const hat=assembly(root,'Graduate')
  make(hat,m=>{
    m.drum('#251843',[0,.054,0],.177,.158,.107)
    m.ring('#5c476b',[0,.014,0],.158,.009)
    m.block(coal,[0,.112,0],[.411,.032,.411],.012,[0,.746,0])
    m.block('#433564',[0,.129,0],[.403,.009,.403],.005,[0,.746,0])
    m.ball(amber,[0,.141,0],[.029,.012,.029])
    m.tube(amber,[[0,.14,0],[.127,.143,.007],[.26,.139,.01],[.282,.121,.011]],.008)
  },'matte')
  const tassel=make(hat,m=>{
    m.drum(amber,[0,-.064,0],.008,.008,.129)
    m.drum(amber,[0,-.16,0],.021,.038,.087)
    m.ring('#e5612b',[0,-.128,0],.021,.009)
    m.ball(gold,[0,-.109,0],.021)
    for(let i=-1;i<=1;i++)m.tube(gold,[[.014*i,-.137,.018],[.023*i,-.206,.024]],.006,6,2)
  })
  tassel.name='Tassel'
  tassel.position.set(.282,.121,.011)
  return (t,_a,b)=>{
    const fly=accent(t,3.239,3.536,3.788)+.472*accent(t,4.54,4.819,4.987)
    const sway=beat(t,3.598,3.743,3.978,4.273)*wave(t-3.622,3.101)
    wear(hat,b.head,0,seat(b),0,size(b),.081,.012,-.055)
    tassel.rotation.set(-.136-.14*wave(t,1.074),0,.168+.102*wave(t,1.493)+1.735*fly+.259*sway)
  }
}

export const promotion:Build=root=>{
  const crown=make(root,m=>{
    m.lathe('#ffad21',[[.107,0],[.146,0],[.154,.063],[.172,.096],[.144,.101],[.123,.05],[.107,0]])
    m.ring(gold,[0,.018,0],.144,.009)
    for(let i=0;i<8;i++){
      const a=tau*i/8, x=Math.sin(a), z=Math.cos(a)
      const h=i%2?.133:.167
      m.drum('#ffd144',[.164*x,.117,.164*z],.009,.062,h-.061,[.307,a,0],5)
      m.ball(gold,[.18*x,h,.18*z],.024)
      m.ball(i%2?teal:cherry,[.155*x,.053,.155*z],[.023,.03,.013],[0,a,0])
    }
  })
  crown.name='Brief reign'
  const receiver=make(root,m=>{
    m.tube('#f52f32',[[0,-.124,.001],[.036,-.092,.009],[.046,0,.006],[.033,.088,0],[0,.119,0]],.026)
    for(const s of sides){
      m.drum('#e12342',[-.003,s*.12,0],.047,.064,.061,[0,0,-1.57])
      m.drum(coal,[-.034,s*.12,0],.058,.058,.013,[0,0,-1.57])
    }
  })
  receiver.name='One more call'
  const towards=new Vector3(),spin=new Quaternion(),turn=new Euler()
  return (t,_a,b)=>{
    const release=ramp(t,.51,.662)
    const flight=phase(t,.51,1.09)
    const land=arc(t,1.09,1.282)
    const rest=accent(t,1.081,1.179,1.296)
    // Ease away from the live socket. The free part of the arc uses a fixed
    // landing mark so a seek needs no stored transform from take-off.
    b.head.decompose(crown.position,crown.quaternion,crown.scale)
    crown.position.set(0,seat(b),0).applyMatrix4(b.head)
    crown.position.lerp(towards.set(.256+.301*flight,
      1.203*(1-flight)+.006+.572*arc(flight)+.057*land,.254+.166*flight),release)
    spin.setFromEuler(turn.set(.168*arc(flight),.402+flight*4.14,-1.27*arc(flight)+.191*rest,'YXZ'))
    crown.quaternion.slerp(spin,release)
    crown.scale.multiplyScalar(size(b)).lerp(towards.setScalar(.939),release)
    receiver.position.copy(b.inside)
    receiver.position.x+=b.human?.017:.033
    receiver.position.y+=b.human?.095:.065
    receiver.position.z+=b.human?.029:.045
    receiver.rotation.set(.048,.137,(b.human?.166:-.149)-.184*accent(t,5.514,5.761,5.934))
    reveal(receiver,1.085*ramp(t,5.078,5.287))
  }
}

export const mirror:Build=root=>{
  const cups=sides.map(s=>{
    const cup=make(root,m=>{
      const syrup=s===-1?'#eb3959':'#7f301a'
      m.lathe('#7bdde7',[[0,0],[.082,0],[.086,.016],[.024,.038],[.017,.081],[.04,.117],
        [.075,.127],[.104,.16],[.114,.196],[.095,.201],[.078,.175],[0,.147]],undefined,flat,18)
      m.ring('#edffff',[0,.197,0],.11,.008)
      m.ring(teal,[0,.118,0],.037,.007)
      m.ball(ivory,[0,.215,0],[.101,.094,.1])
      m.ball(syrup,[0,.259,0],[.093,.054,.089])
      for(let i=-1;i<=1;i++)m.ball(syrup,[i*.049,.251,i?.069:.086],[.014,i?.032:.051,.013])
      m.ball('#fff8e9',[0,.302,0],[.054,.035,.053])
      m.ball(cherry,[.014,.339,.011],.033)
      m.tube('#197349',[[.016,.351,.005],[.018,.381,.006],[.041,.397,.007]],.006,5,5)
      m.ball(mint,[-.014,.338,.005],[.041,.013,.018],[0,0,-.742])
      m.block('#ba652b',[s*.096,.293,-.029],[.037,.208,.032],.011,[0,0,-s*.352])
      for(let i=0;i<3;i++)m.block('#ffce85',[s*(.089+i*.015),.281+i*.043,-.027],
        [.04,.018,.034],.007,[0,0,-s*.244])
    })
    cup.name=s===-1?'Strawberry':'Chocolate'
    return {s,cup}
  })
  return (t,_a,_b,c)=>{
    for(const {s,cup} of cups){
      const start=s===-1?6.34:6.425
      const spring=accent(t,start+.063,start+.138,start+.215)
      cup.position.copy(s===-1?c.outside:c.inside)
      cup.position.x+=s*(c.human?.024:.089)
      cup.position.y+=.04
      cup.position.z+=c.human?.047:.064
      cup.rotation.z=-s*(.042+.035*spring)
      reveal(cup,.864*ramp(t,start,start+.145)+.079*spring)
    }
  }
}
