import {carpetProps} from '../ru-carpet/props'
import {flatpackProps} from '../ru-flatpack/props'
import {refundProps} from '../ru-refund/props'
import {parkingProps} from '../ru-parking/props'
import {rollCallProps} from '../ru-roll-call/props'
import {allergyProps} from '../ru-allergy/props'
import {launchWindowProps} from '../ru-launch-window/props'
import {afterYouProps} from '../ru-after-you/props'
import {hypnosisProps} from '../ru-hypnosis/props'
import {ponyParadeProps} from '../ru-pony-parade/props'
import {splashZoneProps} from '../ru-splash-zone/props'
import {drawbridgeProps} from '../ru-drawbridge/props'
import {flyingLessonProps} from '../ru-flying-lesson/props'
import {staffPhotoProps} from '../ru-staff-photo/props'
import {clockworkProps} from '../ru-clockwork/props'
import {sugarProps} from '../ru-sugar/props'
import {gatekeeperProps} from '../ru-gatekeeper/props'
import {marshallerProps} from '../ru-marshaller/props'
import {perfumeProps} from '../ru-perfume/props'
import {twirlProps} from '../ru-twirl/props'
import {riverbankProps} from '../ru-riverbank/props'
import { ExtrudeGeometry, Group, Shape, Vector3 } from 'three'
import type {Clay} from '../../src/art/sculpt'
import {beat,opposite,phase,wave} from '../choreography/motion'
import {
  bronze, face, flat, gold, make, reveal, sides, silk, straw,
  type Animate, type Props,
} from './frame'

import {payrollProps} from '../ru-payroll/props'

export const encores:Record<string,Props>={
  rn:parkingProps,
  rp:rollCallProps,
  bq:allergyProps,
  bb:afterYouProps,
  nn:flyingLessonProps, nr:drawbridgeProps, nq:ponyParadeProps,
  kr:twirlProps,
  bp:riverbankProps,
  pp:payrollProps,
  pn:sugarProps, pb:clockworkProps, pr:gatekeeperProps, pq:staffPhotoProps,
  np:marshallerProps, nb:splashZoneProps,
  bn:hypnosisProps, br:launchWindowProps,
  rb:refundProps, rr:flatpackProps, rq:carpetProps,
  qn:perfumeProps, qb:{lead:slate},
  kn:{lead:tooth}, kq:{lead:budget},
}

function mint(m:Clay) {
  m.drum('#d98a22',[0,0,0],.077,.077,.025,face)
  m.drum('#ffce37',[0,0,0],.068,.068,.031,face)
  for(const s of sides) {
    m.ring(straw,[0,0,s*.013],.068,.008,flat,18)
    m.tube(bronze,[[-.036,.017,s*.018],[-.024,-.006,s*.018],[0,.022,s*.018],
      [.024,-.006,s*.018],[.036,.017,s*.018]],.007,5,6)
    m.block(bronze,[0,-.025,s*.018],[.062,.009,.007],.002)
  }
}

function slate(root:Group):Animate {
  const frame=new Group()
  root.add(frame)
  // Both rails pivot about their left end in local space. Mirroring this
  // single assembly puts the hinge into the spare hand for either seed.
  const black='#1a1720', white='#f8f7ee'
  const stripe=new Shape()
  stripe.moveTo(-.04,-.032)
  stripe.lineTo(.009,-.032)
  stripe.lineTo(.04,.032)
  stripe.lineTo(-.009,.032)
  stripe.closePath()
  const inlay=new ExtrudeGeometry(stripe,{depth:.051,bevelEnabled:false})
  function rail(m:Clay,side:number) {
    m.block(black,[.196,.033*side,0],[.532,.065,.048],.006)
    for(let i=0;i<5;i++)m.stamp(inlay,white,[.017+i*.098,.033*side,-.0255*side],undefined,[0,side<0?Math.PI:0,0])
  }
  make(frame,m=>{
    rail(m,-1)
    m.block('#362f32',[.196,-.161,0],[.514,.201,.042],.006)
    for(const s of sides) {
      const z=.022*s
      m.block(black,[.196,-.161,z],[.49,.183,.006],.003)
      for(let i=0;i<2;i++){
        m.block(white,[.196,-.123-i*.069,z*1.21],[.476,.008,.004],.001)
        m.block(white,[.118+i*.157,-.158,z*1.21],[.008,.071,.004],.001)
        m.block(white,[.015+i*.199,-.223,z*1.21],[.084+i*.21,.009,.003],.001)
      }
      for(let i=0;i<3;i++){
        m.block(silk,[.028+.153*i,-.157,z*1.23],[.016,.043,.006],.002,[0,0,-.283])
      }
      m.block('#555259',[-.03,-.028,z*1.53],[.067,.135,.012],.006)
      m.drum(gold,[-.03,-.066,z*1.91],.012,.012,.009,face)
    }
    m.drum(bronze,[0,0,0],.037,.037,.091,face)
    m.drum(straw,[0,0,0],.022,.022,.096,face)
  },'matte')
  const arm=make(frame,m=>rail(m,1),'matte')
  inlay.dispose()
  const base=new Vector3()
  return c=>{
    const {t,s}=c
    const power=beat(t,.159,.246,.551,.627)
    base.copy(c.palm(opposite(s)))
    const lead=c.palm(s)
    frame.position.copy(base)
    frame.position.y+=.055
    frame.position.z+=c.plush?.09:.061
    frame.rotation.x=-.123
    reveal(frame,power)
    frame.scale.x=s*power
    // Clamp to the lower rail when the lead fist hits. The opening angle
    // follows both hands instead of a second animation clock.
    arm.rotation.z=Math.atan2(Math.max(0,lead.y-base.y-.086),Math.max(.336,s*(lead.x-base.x)))
  }
}

function tooth(root:Group):Animate {
  const molar=make(root,m=>{
    for(const s of sides) {
      m.lathe('#ffeabf',[[.001,-.086],[.013,-.078],[.019,-.041],[.033,.017],[.038,.038]],
        [.041*s,0,0],[0,0,.073*s],12)
      for(const j of sides)m.ball('#fffbee',[s*.036,.085,j*.021],[.044,.046,.043],[0,0,-.144*s])
    }
    m.block('#fffbf3',[0,.056,0],[.154,.105,.122],.042)
  })
  return c=>{
    const {s,t}=c
    c.grip(molar,s)
    reveal(molar,beat(t,.492,.551,.803,.88))
    molar.position.y+=(c.plush?.163:c.human?.128:.139)*molar.scale.y
    molar.position.z+=.021
    molar.rotation.set(-.117,-1.03,-s*.223,'YXZ')
  }
}

function budget(root:Group):Animate {
  const coin=make(root,mint,'metal')
  return c=>{
    const {s,t}=c
    c.grip(coin,s)
    reveal(coin,beat(t,.318,.407,.619,.724))
    coin.position.y+=(c.plush?.137:.109)*coin.scale.y
    coin.position.z+=.01
    coin.rotation.set(-.311,-1.24+.422*s*wave(phase(t,.329,.637)),s*.301)
  }
}
