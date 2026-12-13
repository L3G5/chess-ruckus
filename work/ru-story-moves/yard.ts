import {Matrix4,Vector3} from 'three'
import {TAU,accent,arc,beat,opposite,phase,ramp,wave} from '../choreography/motion'
import {ink,make,reveal,sides,type Builder} from '../props/frame'
import {cherry,sky,teal} from '../ru-props/helpers'
import {decorator,kennel,stork} from '../ru-serial-acting/courtyard'
import {bat,dab,dabAt,flutter,invert,mapFlip,panelAt,peel,receive,scrub,second,serve,skipBack,stuck,wrench} from './rooks'

export const fetchBall:Builder=root=>{
  const {sign,ball}=kennel(root)
  sign.name='Beware of dog'
  ball.name='Rubber ball'
  const paw=new Vector3(),batFace=new Vector3()
  return c=>{
    const {t,s}=c
    const show=beat(t,.079,.151,.866,.929)
    const swing=accent(t,.375,bat,.548)
    c.grip(sign,opposite(s))
    sign.position.x-=s*.029
    sign.position.z+=c.human?.061:.038
    sign.rotation.set(-.146-.073*swing,-s*(.208+.39*swing),s*(-.212-.297*arc(t,serve,bat)+.62*swing),'YXZ')
    reveal(sign,show*1.132)
    // Meet the actual paddle, down to the relief of its muzzle. Chase
    // the rebound, then allow a last small bounce in the moving palm.
    const reach=phase(t,serve,bat)-phase(t,bat,receive)
    const up=arc(t,serve,bat),hop=skipBack(t)
    batFace.set(0,.112,.183).multiplyScalar(1.132*show).applyQuaternion(sign.quaternion).add(sign.position)
    c.palm(s,c.human?.118:.132,c.plush?.113:c.human?.078:.087,paw)
    paw.x+=s*.04
    ball.position.copy(paw).lerp(batFace,reach)
    ball.position.y+=.367*up+.416*hop+.234*arc(t,receive,second)
    ball.position.z+=.251*up+.283*hop+.073*arc(t,receive,second)
    ball.rotation.set(-1.374*up,s*1.185*hop,s*TAU*(.752*reach+.217*hop))
    reveal(ball,1.111*beat(t,.147,.229,.861,.926))
    const flatten=accent(t,bat-.033,bat,bat+.026)+.714*accent(t,receive-.034,receive,receive+.039)
    ball.scale.z*=1-.217*flatten
    ball.scale.x*=1+.079*flatten
    ball.scale.y*=1+.137*flatten
  }
}

export const postRoute:Builder=root=>{
  const {bird,wings,bundle}=stork(root)
  bird.name='Parcel post'
  bundle.name='Blue bundle'
  const map=make(root,m=>{
    for(const k of [-1,0,1]){
      m.block(k?'#f4d9a2':'#fff1cc',[k*.113,0,0],[.113,.248,.019],.004)
      if(k)m.block('#b78b52',[k*.055,0,.009],[.006,.244,.004],.001)
    }
    m.tube(sky,[[-.165,.054,.014],[-.082,.015,.015],[-.014,.031,.013],[.047,-.018,.014],[.168,-.059,.014]],.012)
    m.tube(cherry,[[.124,.113,.019],[.052,.068,.018],[.02,-.088,.018],[-.071,-.072,.018],[-.098,.062,.018]],.006)
    m.block(teal,[-.098,.046,.033],[.065,.066,.016],.004)
    m.block(ink,[-.098,.032,.044],[.02,.034,.012],.001)
    m.block(cherry,[-.098,.079,.021],[.061,.061,.018],.003,[0,0,.785])
    m.ball(cherry,[.114,.107,.028],.025)
  },'matte')
  map.name='Street map'
  const basis=new Matrix4(),top=new Vector3()
  return c=>{
    const {t,s}=c
    const visible=beat(t,.084,.164,.855,.927)
    c.grip(map,s)
    map.position.z+=c.human?.072:c.plush?.062:.055
    map.position.x+=s*(c.human?.073:.106)
    map.rotation.set(-.143,-s*.122,s*(.14+.086*flutter(t)+Math.PI*mapFlip(t)))
    reveal(map,visible*1.112)
    const turn=ramp(t,.274,.421),again=ramp(t,.662,.788)
    const fly=ramp(t,.108,.341)-ramp(t,.341,.685)+.687*ramp(t,.683,.925)
    const edge=2*fly-1
    top.copy(c.head).applyMatrix4(basis.copy(c.root.matrix).invert())
    bird.position.set(s*(.48*edge),top.y+.549+.076*arc(t,.263,invert)+.043*flutter(t),.167)
    bird.rotation.set(.028,(s===1?0:Math.PI)+s*Math.PI*(turn+again),.091*flutter(t),'YXZ')
    for(const [i,wing] of wings.entries())wing.rotation.x=sides[i]*(.91+.754*flutter(t))
    bundle.rotation.z=.304*wave(t-.049,3.018)
    // Keep the loop on the beak when the bird turns quickly.
    bundle.position.set(.207,.124,0)
    top.copy(bundle.position).applyQuaternion(bundle.quaternion)
    bundle.position.sub(top)
    reveal(bird,visible*1.137)
  }
}

// The sign attracts a fresh set of fingerprints every time the caretaker
// goes over it. The last try leaves a green print on the clean glove.
export const freshPaint:Builder=root=>{
  const {door,brush,prints}=decorator(root)
  door.children[0].name='Painted door'
  brush.name='Wet brush'
  const handle=make(door,m=>{
    for(const y of [-.098,.062])m.block('#b17633',[0,y,-.065],[.026,.028,.113],.006)
    m.block('#793d21',[0,-.018,-.111],[.034,.183,.036],.009)
  },'wood')
  handle.name='Rear handle'
  const palm=new Vector3(),mark=new Vector3(),dry=new Vector3()
  return c=>{
    const {s,t}=c
    const hold=beat(t,.075,.145,.869,.924)
    const touch=dabAt(t),hang=wrench(t)
    const who=t<.455?0:t<.581?1:2
    c.grip(door,opposite(s))
    const carry=panelAt(t)
    const open=beat(t,.304,.354,.727,.784)
    handle.position.set(-s*.134,.046*(1-open),0)
    handle.scale.set(1,.698+.302*open,.575+.425*open)
    door.rotation.set(-.069*(1-carry),s*(.124+.933*carry),-s*(.069+.19*hang+.137*arc(t,.15,.298)),'YXZ')
    door.position.add(mark.set(s*.183,.009,.079).multiplyScalar(hold).applyQuaternion(door.quaternion))
    reveal(door,hold*1.233)
    c.grip(brush,s)
    brush.position.z+=c.human?.017:.029
    brush.rotation.set(0,0,s*(.072-.625*wave(t-.111,3.38)))
    reveal(brush,beat(t,.077,.14,.227,.297)*1.314)
    for(let i=0;i<3;i++){
      const on=[dab,scrub,stuck][i]
      const o=prints[i]
      o.name='Fresh print '+(i+1)
      o.position.set(s*(i-1)*.089,i===1?.038:-.035,.042)
      o.rotation.z=s*(1-i)*.683
      reveal(o,ramp(t,on-.004,on+.021)*.604)
    }
    // Interpolate between the actual positions of both palms. At each
    // dab the patch waiting for the hand must turn with the little door.
    c.palm(s,0,0,palm)
    mark.copy(prints[who].position)
    mark.z+=c.human?.073:.079
    mark.multiply(door.scale).applyQuaternion(door.quaternion)
    dry.copy(palm).sub(mark)
    door.position.lerp(dry,touch**6)
    const lifted=prints[3]
    lifted.name='Green hand'
    c.palm(s,c.human?.083:.091,.032,lifted.position)
    lifted.position.z+=.013
    lifted.rotation.z=-s*(.22+.204*arc(t,peel,.961))
    reveal(lifted,beat(t,.692,peel,.872,.923)*1.03)
  }
}
