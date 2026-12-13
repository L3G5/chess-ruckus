import {fetchBall,postRoute,freshPaint} from './yard'
import {perch,heraldry,courtiers} from '../ru-king-stories/props'
import {postbag,masquerade,faintingKit} from '../ru-queen-stories'
import {carry,circus,decorate} from './window'
import {Vector3} from 'three'
import {TAU,accent,beat,opposite,ramp,wave} from '../choreography/motion'
import {bronze,face,flat,gold,ink,make,reveal,sides,silk,type Builder} from '../props/frame'
import {assembly,cherry,ivory,teal} from '../ru-props/helpers'
import {iron,packet,pigeon} from './pantry'
import {braid} from './cord'
import {skip,toss,weigh} from './knights'

const pocketScale:Builder=root=>{
  const scales=assembly(root,'Cavalry scales')
  make(scales,m=>{
    m.drum(cherry,[0,0,0],.181,.181,.079,face)
    m.ring(gold,[0,0,.042],.162,.016,flat)
    m.drum(ivory,[0,0,.042],.152,.152,.018,face)
    for(let i=0;i<15;i++){
      const a=TAU*i/15
      m.block(!i?teal:i>12?cherry:ink,[.118*Math.sin(a),.118*Math.cos(a),.055],
        [!i?.025:.013,!i?.057:i%3?.026:.04,.009],.003,[0,0,-a])
    }
    m.block(gold,[0,-.181,0],[.081,.089,.057],.011)
    m.block(ink,[0,-.263,0],[.055,.127,.048],.014)
    m.ball(gold,[0,0,.09],.025)
  })
  const needle=make(scales,m=>{
    m.block('#b8232d',[0,.048,0],[.022,.151,.014],.006)
    m.drum(cherry,[0,.116,0],.017,.017,.018,face)
  })
  needle.position.z=.07
  needle.name='Weight pointer'
  return c=>{
    const {t,s}=c
    const up=weigh(t),jolt=accent(t,.748,.826,.901)
    c.grip(scales,s)
    const amount=beat(t,.063,.186,.832,.953)
    reveal(scales,amount*(c.human?.984:1))
    scales.position.y+=.239*amount
    scales.position.x+=s*(c.plush?.13:.057)*amount
    scales.position.z+=c.plush?.142:.082
    scales.rotation.set(-.176-.169*up,.141*s,-s*((c.plush?.457:.209)+.139*jolt),'YXZ')
    needle.rotation.z=-2.72*(1-up)+.191*wave(t,4)*up-TAU*ramp(t,.733,.9)
  }
}

const catchIt:Builder=root=>{
  const stick=make(root,m=>{
    m.block('#ffd29c',[0,.093,0],[.059,.314,.027],.012)
    m.ring(cherry,[0,.189,.021],.035,.009,flat,12)
    m.ball(gold,[0,.189,.022],.023)
  },'wood')
  stick.name='Winning stick'
  const choc=make(root,m=>{
    m.block('#4f2114',[0,0,0],[.206,.313,.145],.061)
    m.block(silk,[0,-.037,0],[.209,.059,.146],.018)
    for(let k=0;k<6;k++)m.ball(k%2?bronze:gold,[(k%3-1)*.048,.038+Math.floor(k/3)*.05,.071],.018)
    m.tube('#ffaa97',[[-.053,-.063,.071],[-.047,-.109,.082],[-.055,-.151,.073]],.016)
  })
  choc.name='Escaping ice cream'
  const hand=new Vector3()
  return c=>{
    const {t,s}=c
    const grip=beat(t,.066,.196,.827,.94)
    c.grip(stick,s)
    reveal(stick,grip)
    const fly=toss(t),caught=ramp(t,.289,.682)
    stick.rotation.z=-s*(.257+.328*fly)
    c.palm(opposite(s),c.human?.045:.062,.017,hand)
    choc.position.copy(stick.position)
    choc.position.y+=.214*grip
    choc.position.x+=.056*s
    hand.y+=.151
    hand.x-=s*(c.human?.039:.07)
    choc.position.lerp(hand,caught)
    choc.position.y+=.721*fly
    choc.position.z+=.237*fly+.052
    choc.rotation.set(.053*s*fly,.139*s*fly,s*(TAU*ramp(t,.298,.678)-.139-.351*caught),'YXZ')
    reveal(choc,grip)
  }
}

const flyingCord:Builder=root=>{
  const anchors=[new Vector3(),new Vector3()]
  const handles=sides.map(s=>{
    const grip=make(root,m=>{
      m.drum('#b61743',[0,0,.036],.044,.032,.134,face)
      m.drum(gold,[0,0,.084],.05,.049,.039,face)
      m.ball('#fa3462',[0,0,-.031],.028)
      for(const k of sides)m.ring(silk,[.039*k,.008*k,.112],.035,.011,flat,12)
      m.ball(cherry,[0,0,.116],.027)
    })
    grip.name=s===1?'Right toggle':'Left toggle'
    return grip
  })
  const cord=braid(root,'Skipping rope')
  const reach=new Vector3()
  return c=>{
    const {t}=c
    const angle=skip(t)
    const amount=beat(t,.105,.196,.82,.911)
    for(let i=0;i<2;i++){
      const handle=handles[i]
      c.grip(handle,sides[i])
      reveal(handle,amount)
      handle.rotation.x=angle
      const turn=beat(t,.37,.43,.615,.716)
      handle.rotation.y=sides[i]*(.31+.716*turn)
      handle.position.x+=sides[i]*(.018+.046*turn)*amount
      handle.position.z+=(c.human?.019:0)+.021*turn
      handle.position.y+=.016*turn
      handle.updateMatrix()
      anchors[i].set(0,0,.116).applyMatrix4(handle.matrix)
    }
    // Run under the feet, round the back and over the head. Keep the
    // upper turn low enough to let the player see it on a narrow screen.
    const radius=amount*(.141+.631*beat(t,.159,.321,.701,.794)+.194*beat(t,.474,.516,.576,.626))
    reach.set(0,-radius*Math.sin(angle),radius*Math.cos(angle))
    cord(anchors[0],anchors[1],reach,.022*amount)
  }
}

export const storyProps:Record<string,Builder>={
  'Coast is Clear':fetchBall,
  'Change of Address':postRoute,
  'The Clean Hand':freshPaint,
  'Who’s Training Whom?':perch,
  'Here, Kitty, Kitty!':heraldry,
  'Do Stay Seated':courtiers,
  'Just Two Words':postbag,
  'Hush About the Crown':masquerade,
  'Swoon to Go':faintingKit,
  'Trust the bubble':decorate,
  'No breakages':carry,
  'The trained moustache':circus,
  'Full steam ahead':iron,
  'Lunch for one':packet,
  'Follow the pigeon':pigeon,
  Weightless:pocketScale,
  'Catch the ice cream':catchIt,
  'Four hooves, one rope':flyingCord,
}
