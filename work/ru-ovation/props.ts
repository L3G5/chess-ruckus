import {Group,Matrix4,Vector3} from 'three'
import {Cameo} from '../../src/art/cameo'
import {type Clay} from '../../src/art/sculpt'
import {accent,beat,opposite,ramp} from '../choreography/motion'
import {face,flat,gold,make,reveal,sides,straw,type Props} from '../props/frame'
import {answer,catchAt,open,shutter,third,wings} from './index'

// Each opera glove sprouts three primaries and a velvet cuff. Their
// leading edges fan away from the thumb, with a little gold piping.
function feathers(m:Clay){
  for(let i=0;i<3;i++){
    const a=.25-.51*i
    const l=.194-.027*i
    const x=.068+l*Math.cos(a),y=l*Math.sin(a)
    m.ball('#bfdff1',[x,y,-.019],[l+.026,.081,.049],[0,0,a])
    m.ball('#fffcee',[x,y+.019,.004],[l+.021,.071,.052],[0,0,a])
  }
  m.ball('#ba183d',[.071,0,.012],[.11,.134,.084])
  m.ring(gold,[.086,0,.01],.092,.016,flat)
  m.ball('#fa443f',[.083,0,.054],.057)
}

function lights(m:Clay){
  // The low point of the pull ring goes into the fist.
  m.ring(gold,[0,.115,0],.115,.023,flat,20)
  m.lathe('#c46b18',[[0,.195],[.073,.213],[.108,.247],[.081,.306],[.047,.342],
    [.027,.464],[.058,.536],[0,.546]],undefined,undefined,12)
  m.ring(straw,[0,.289,0],.102,.014)
  m.ring(gold,[0,.603,0],.071,.019,flat,14)
  m.ball('#ef2035',[0,.511,0],.069)
  for(let i=0;i<5;i++){
    const a=Math.PI*2*i/5
    const x=.342*Math.sin(a),z=.241*Math.cos(a)
    m.tube(gold,[[0,.286,0],[x*.62,.263,z*.62],[x,.296,z],[x,.362,z]],.024,6,9)
    m.drum('#d88b26',[x,.376,z],.08,.032,.055,undefined,12)
    m.ring(straw,[x,.401,z],.078,.009,undefined,12)
    m.drum('#fff1c2',[x,.452,z],.041,.039,.096,undefined,10)
    m.ball('#f7651b',[x,.557,z],[.037,.065,.037],[0,0,-.121])
    m.ball('#ffec51',[x,.541,z+.009],[.032,.046,.032])
    m.lathe('#50ecff',[[0,.103],[.047,.183],[.037,.209],[.012,.254],[0,.264]],
      [x*.697,0,z*.697],undefined,6)
  }
}

function castle(m:Clay){
  const slate='#3d4f71',stone='#879fbd'
  for(const sign of sides){
    const x=sign*.345
    m.block(slate,[x,.327,0],[.221,.65,.253],.017)
    m.block(stone,[x,.604,0],[.244,.109,.275],.011)
    for(const k of sides){
      m.block(stone,[x+.076*k,.707,0],[.079,.121,.264],.006)
    }
    m.block('#172137',[x,.397,.13],[.063,.189,.014],.004)
    m.block('#b3c3d6',[x,.086,0],[.237,.081,.266],.01)
    m.block(stone,[x,.219,0],[.227,.031,.257],.004)
    m.block('#bc1e37',[x,.673,.146],[.107,.19,.023],.007)
    m.block(gold,[x,.665,.168],[.048,.048,.031],.005,[0,0,Math.PI/4])
  }
  m.block(stone,[0,.54,0],[.512,.109,.123],.01)
  for(let i=-1;i<=1;i++)m.block(slate,[i*.183,.629,0],[.097,.103,.125],.01)
}
function door(m:Clay){
  m.block('#b64b23',[.116,.24,0],[.232,.476,.046],.005)
  for(let i=0;i<3;i++)m.block('#e88b47',[.041+i*.077,.24,.013],[.066,.472,.026],.004)
  for(const s of sides)m.block('#3e2530',[.119,.24+.16*s,.032],[.23,.042,.018],.004)
  m.ring(gold,[.165,.214,.057],.043,.013,flat,10)
  m.ball(straw,[.165,.252,.056],.028)
}

function lens(m:Clay){
  m.block('#201929',[0,0,.014],[.39,.239,.098],.033)
  m.block('#df2c34',[0,0,.051],[.371,.211,.079],.02)
  m.block('#2f2835',[.09,.096,.027],[.126,.075,.082],.017)
  m.block('#ffe498',[.09,.111,.074],[.095,.034,.017],.003)
  m.drum('#292136',[0,-.012,.108],.115,.096,.07,face,20)
  m.ring(gold,[0,-.012,.141],.094,.012,flat,20)
  m.ball('#084d75',[0,-.012,.142],[.088,.088,.019])
  m.drum('#0a1625',[0,-.012,.161],.055,.055,.01,face,18)
  m.ball('#85ffff',[-.033,.018,.17],[.024,.024,.007])
  m.ball('#fffcef',[.144,.058,.096],[.019,.019,.009])
}
export const ovationProps:Props={lead:root=>{
  const pair=sides.map(()=>make(root,feathers))
  return c=>{
    const {t,s}=c
    const jump=beat(t,answer+.04,.79,.802,.847)
    pair.forEach((wing,i)=>{
      const side=i?s:opposite(s)
      wing.name=i?'Royal near':'Royal far'
      c.palm(side,0,0,wing.position)
      wing.position.x+=side*(c.plush?.136:.116)
      if(c.plush)wing.position.z+=.064
      wing.rotation.set(-.21,0,side*(.625-1.262*ramp(t,.786,.831)+(c.plush?.42:0)))
      reveal(wing,(c.plush?.633:.753)*jump)
      wing.scale.x*=side
    })
  }
},partner:root=>{
  const pair=sides.map(()=>make(root,feathers))
  const light=make(root,lights)
  light.name='Chandelier'
  const stage=new Group()
  root.add(stage)
  stage.matrixAutoUpdate=false
  const gate=new Group()
  stage.add(gate)
  make(gate,castle,'matte').name='Gate'
  const doors=sides.map(()=>{
    const leaf=make(gate,door,'matte')
    leaf.name='Gate leaf'
    return leaf
  })
  const mount=new Group()
  root.add(mount)
  mount.matrixAutoUpdate=false
  const camera=make(mount,lens)
  camera.name='Camera'
  const bar=make(mount,m=>m.block('#272433',[0,0,.08],[.047,.023,.16],.009))
  bar.name='Bite bar'
  const flash=make(camera,m=>{
    for(let k=0;k<4;k++){
      m.block('#fffac1',[0,0,0],[.209,.026,.025],.006,[0,0,k*Math.PI/4])
    }
  })
  flash.position.set(.09,.111,.119)
  flash.name='Bulb'
  const inverse=new Matrix4(),palm=new Vector3()
  return (c,actor)=>{
    const {t,s}=c
    const lamp=c.plush||!c.human
    const beatWing=accent(t,.564,.602,.641)+accent(t,.644,.685,.731)
    const flap=beat(t,third+.015,wings,.693,.757)
    pair.forEach((wing,i)=>{
      const side=i?s:opposite(s)
      wing.name=i?'Near wing':'Far wing'
      c.palm(side,0,0,wing.position)
      wing.position.x+=side*.133
      const up=i&&lamp?ramp(t,.554,.589):0
      wing.rotation.set(-.21,0,side*(.535-1.329*beatWing))
      reveal(wing,flap*(1-up))
      wing.scale.x*=side
    })
    // The fixture hangs in the air as the spectator rises toward it.
    // From the catch onward, the ring follows the articulated fist.
    const hang=ramp(t,.562,catchAt)
    const yank=accent(t,catchAt,.641,.69)
    reveal(light,lamp?beat(t,.522,.578,.713,.766):0)
    c.palm(s,0,0,palm)
    inverse.copy(c.root.matrix).invert()
    light.position.set(.994*s,.968,.026).applyMatrix4(c.root.matrix)
    light.position.y=c.floor+2.256-.096*hang
    light.position.applyMatrix4(inverse).lerp(palm,hang)
    if(c.plush)light.position.x+=s*.066*accent(t,.562,.59,catchAt)
    light.rotation.set(-.122,0,s*(.152-.324*yank))
    // The masonry stays planted on the square, independent of the
    // spectator's moving and shrinking base.
    stage.matrix.makeRotationY(c.facing??actor.root.rotation.y)
      .setPosition(c.foot.x,c.floor,c.foot.z).premultiply(inverse)
    stage.matrixWorldNeedsUpdate=true
    const through=ramp(t,.605,open)
    reveal(gate,c.style==='medieval'?beat(t,.525,.584,.707,.77):0)
    doors.forEach((door,i)=>{
      const sign=sides[i]
      door.position.set(.232*sign,0,.032)
      door.rotation.set(0,sign*through*1.353,0)
      door.scale.x=-sign
    })
    mount.matrix.multiplyMatrices(inverse,actor.head.matrixWorld)
    mount.matrixWorldNeedsUpdate=true
    reveal(camera,c.style==='modern'?beat(t,.516,.556,.692,.754):0)
    const photo=actor.head.children.some(o=>o instanceof Cameo)
    camera.position.set(0,-.192,photo?.372:.308)
    camera.rotation.x=.131
    // A short bar stays between the teeth while the housing unfolds
    // along it, keeping the camera body away from the lips.
    const size=camera.scale.x
    reveal(bar,size)
    bar.scale.z=(.07+.091*size)/.16
    bar.quaternion.copy(camera.quaternion)
    bar.position.set(0,.114,-.161).applyQuaternion(bar.quaternion).add(camera.position)
    camera.position.addScaledVector(palm.set(0,.114,-.091).applyQuaternion(camera.quaternion),1-size)
    reveal(flash,accent(t,.599,shutter,.637))
  }
}}
