import {slateProps} from '../ru-slate/props'
import {liftingProps} from '../ru-lifting/props'
import {ovationProps} from '../ru-ovation/props'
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
import type {Group} from 'three'
import type {Clay} from '../../src/art/sculpt'
import {beat,phase,wave} from '../choreography/motion'
import {
  bronze, face, flat, make, reveal, sides, straw,
  type Animate, type Props,
} from './frame'

import {payrollProps} from '../ru-payroll/props'

export const encores:Record<string,Props>={
  qr:liftingProps,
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
  qp:ovationProps, qn:perfumeProps, qb:slateProps,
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
