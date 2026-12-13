import { ExtrudeGeometry, Group, Matrix4, Shape, Vector3 } from 'three'
import type { Clay, Point } from '../../src/art/sculpt'
import { accent, beat, opposite, ramp, TAU } from '../choreography/motion'
import { across, bronze, face, flat, gold, ink, make, reveal, ruby, sides, straw, type Builder } from '../props/frame'
import { angleAtPress, pressing, supportFromBehind } from './acting'

const silver='#bfdbf4', scarlet='#ff2336', ocean='#055da4', brass='#ffb621'

function relief(m:Clay,paint:string,points:[number,number][],at:Point,depth:number) {
  const outline=new Shape()
  for(const [i,p] of points.entries())i?outline.lineTo(...p):outline.moveTo(...p)
  outline.closePath()
  const geometry=new ExtrudeGeometry(outline,{depth,bevelEnabled:true,bevelSize:.004,bevelThickness:.004,bevelSegments:1})
  m.stamp(geometry,paint,at)
  geometry.dispose()
}

function star(m:Clay,n:number,r:number,y:number,z:number,tint:string) {
  const pts:[number,number][]=[]
  for(let i=0;i<2*n;i++){
    const a=Math.PI*i/n, h=i%2===0?r:r*.539
    pts.push([h*Math.sin(a),h*Math.cos(a)])
  }
  relief(m,tint,pts,[0,y,z],.016)
}

function order(m:Clay,i:number) {
  const radius=[.084,.108,.178][i]
  const medal=[bronze,silver,brass][i]
  const y=-[.126,.201,.256][i]
  const cloth=i===1?ocean:ruby
  const neck=y+(i===2?.099:radius*.47)
  m.block(cloth,[0,neck*.5,0],[radius*1.32,-neck,.032],.008)
  for(const s of sides)m.block(straw,[s*.401*radius,neck*.5,.016],[.014,-neck,.005],.002)
  m.drum(medal,[0,.003,0],.021,.021,radius*1.58,across,12)
  if(i===2){
    star(m,8,radius,y,.011,brass)
    star(m,8,radius*.769,y,.032,straw)
    m.drum(bronze,[0,y,.048],.081,.081,.016,face)
    m.ring(gold,[0,y,.054],.078,.01,flat)
    m.drum(ruby,[0,y,.059],.068,.068,.016,face)
    star(m,5,.055,y,.066,straw)
  }else{
    m.drum(medal,[0,y,.023],radius,radius,.029,face)
    m.ring(i===1?'#f9f9ff':gold,[0,y,.036],radius*.905,.009,flat)
    m.drum(cloth,[0,y,.039],radius*.771,radius*.771,.012,face)
    star(m,5,radius*.586,y,.046,i===1?silver:straw)
  }
}

export const orders:Builder=root=>{
  const rack=new Group()
  root.add(rack)
  const medals=['Bronze','Silver','Grand star'].map((name,i)=>{
    const medal=make(rack,m=>order(m,i))
    medal.name=name
    return medal
  })
  return (c,actor)=>{
    const {s,t}=c
    // The torso turns through 45 degrees in a diagonal passage.
    // Let the links hang straighter there, keeping the star off the next file.
    const narrow=ramp(Math.abs(actor.head.parent!.rotation.y),.181,.779)
    reveal(rack,(1-.129*narrow)*beat(t,.065,.176,.814,.934))
    if(!rack.visible)return
    rack.position.copy(c.palm(s,c.human?.044:.037,c.human?.042:.001))
    const pick=accent(t,.32,.364,.452)
    const jerk=accent(t,.467,.549,.715)
    const recovery=accent(t,.592,.717,.827)
    rack.rotation.set((-.481-.206*jerk+.102*recovery)*(1-.618*narrow),-s*.097,
      -c.roll+s*(.085*pick-.142*jerk+.117*recovery),'ZXY')
    for(const [i,medal] of medals.entries()){
      const size=i===0?1:i===1?ramp(t,.237,.347):ramp(t,.403,.539)
      reveal(medal,size)
      medal.position.set(0,-[0,.149,.368][i]*size,-.024*i)
    }
  }
}

function housing(m:Clay) {
  m.drum('#20486c',[0,0,-.018],.271,.252,.068,face,40)
  m.ring(bronze,[0,0,-.036],.249,.017,flat,40)
  m.drum('#fff6d3',[0,0,.018],.241,.241,.018,face,40)
  m.ring(brass,[0,0,.015],.252,.026,flat,40)
  m.ring(ink,[0,0,.027],.231,.008,flat,40)
  m.ring('#69a594',[0,0,.029],.181,.005,flat,32)
  for(let i=0;i<24;i++){
    const a=TAU*i/24,major=i%6===0,r=major?.191:.208
    m.block(major?ink:'#4a6869',[r*Math.sin(a),r*Math.cos(a),.029],
      major?[.026,.059,.008]:[.01,.022,.006],.003,[0,0,-a])
  }
  star(m,8,.144,0,.023,'#9ccac2')
  for(const s of sides)m.drum(gold,[s*.253,0,0],.022,.022,.031,across,12)
  m.ring(bronze,[0,.313,0],.045,.012,flat)
  m.drum(gold,[0,.271,0],.031,.031,.032)
}

function needle(m:Clay) {
  for(const s of sides){
    const color=s>0?scarlet:ocean
    relief(m,color,[[-.059,0],[.059,0],[0,s*.199]],[0,0,.052],.014)
  }
  m.drum(ink,[0,0,.061],.042,.042,.037,face,16)
  m.ball(gold,[0,0,.078],[.029,.029,.017])
  m.ball(scarlet,[0,.143,.071],[.029,.032,.019])
}

export const compass:Builder=root=>{
  const dial=make(root,housing)
  dial.name='Compass'
  const arrow=make(dial,needle)
  arrow.name='Needle'
  const stem=make(root,m=>{
    m.drum(bronze,[0,.5,0],.024,.024,1,flat,12)
    m.drum(gold,[0,.838,0],.044,.044,.31,flat,12)
  })
  stem.name='Handle'
  const inverse=new Matrix4(),fingertip=new Vector3(),press=new Vector3(),axis=new Vector3(),up=new Vector3(0,1,0)
  return (c,actor)=>{
    const {t,s}=c
    const narrow=ramp(Math.abs(actor.head.parent!.rotation.y),.167,.765)
    const size=(1-.309*narrow)*beat(t,.069,.162,.837,.944)
    reveal(dial,size)
    stem.visible=dial.visible
    if(!dial.visible)return
    const theta=angleAtPress(t)
    const spin=TAU*1.85*ramp(t,.214,.621)
    arrow.rotation.z=s*(theta+spin-TAU*1.85)
    dial.rotation.x=-.674
    const hand=c.palm(s,c.human?.042:.041,c.human?.043:.016)
    dial.position.copy(hand)
    const back=narrow*supportFromBehind(t)
    dial.position.x-=s*(.331-.039*narrow-.247*back)*size
    dial.position.z+=.095*back
    // Follow the free index finger from first contact to the end of
    // the drag. The sliding grip absorbs the casts' different reach.
    const pin=pressing(t)
    if(pin>0){
      const other=opposite(s)
      fingertip.set(s*(c.human?.04:.057),c.human?.158:c.plush?.211:.218,c.human?.012:.021)
      fingertip.applyMatrix4(actor.handAnchor(other).matrixWorld).applyMatrix4(inverse.copy(c.root.matrix).invert())
      // In the narrow pose he pushes near the pivot of the same red blade.
      const radius=.143-.104*back
      press.set(-s*radius*Math.sin(theta),radius*Math.cos(theta),.085).multiplyScalar(size).applyQuaternion(dial.quaternion)
      dial.position.lerp(fingertip.sub(press),pin)
    }
    stem.position.set(s*.242*size*(1-back),0,-.041*back).add(dial.position)
    axis.subVectors(hand,stem.position)
    stem.scale.set(size,axis.length()+.082*size,size)
    stem.quaternion.setFromUnitVectors(up,axis.normalize())
  }
}
