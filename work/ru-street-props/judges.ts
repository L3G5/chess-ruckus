import { Color, Matrix4, Quaternion, TorusGeometry, Vector3 } from 'three'
import { type Clay } from '../../src/art/sculpt'
import { accent, arc, beat, phase, ramp, wave } from '../choreography/motion'
import { gold, make, reveal, sides } from '../props/frame'
import { assembly, coal } from '../ru-props/helpers'
import type { Build } from './index'

export const marks:Build=root=>{
  const stem=assembly(root,'Judge')
  const board=make(stem,m=>{
    m.lathe('#ba693e',[[0,-.114],[.024,-.113],[.032,-.091],[.024,.019],
      [.022,.077],[.037,.108],[.037,.147],[0,.17]],undefined,undefined,16)
    m.ring(gold,[0,-.081,0],.03,.006)
    m.drum(gold,[0,.093,0],.035,.028,.022)
    m.block(coal,[0,.29,0],[.325,.38,.054],.027)
    m.block(gold,[0,.29,0],[.308,.362,.066],.025)
    m.block('#fff7de',[0,.29,0],[.286,.341,.072],.018)
    // The very same five strokes become a five as the card reverses.
    for(const s of sides){
      const pigment=s===1?'#c10a2b':'#034584'
      const z=s*.039
      for(let i=-1;i<=1;i++)m.block(pigment,[0,.29+.112*i,z],[.183,.052,.014],.007)
      for(const k of sides)m.block(pigment,[.065*k,.29+.056*k,z],[.053,.086,.013],.006)
    }
  },'matte')
  board.name='Two and five'
  return (t,a)=>{
    const flip=ramp(t,.553,.637)
    const shake=beat(t,.609,.637,.714,.873)*wave(t,16.7)
    const raise=accent(t,.215,.272,.345)+accent(t,.582,.655,.715)
    const fumble=accent(t,.476,.57,.63)
    stem.position.copy(a.wrist)
    stem.position.z+=.033
    stem.position.applyMatrix4(a.root.matrix)
    stem.rotation.set(-.27+.085*raise,a.view,-a.s*(.074+.265*fumble+.116*shake),'YXZ')
    board.rotation.y=a.s*(Math.PI*flip-.085+.213*accent(t,.608,.637,.681))
    reveal(stem,a.size*beat(t,.112,.229,.876,.946)*(1+.075*raise))
  }
}

const rye='#984219',dough='#ffe198'
function roll(m:Clay){
  const crust=new TorusGeometry(.128,.05,16,25,Math.PI)
  const p=crust.attributes.position
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    const swell=1+.031*Math.sin(y*41)+.018*Math.cos(86*x)
    p.setXYZ(i,x*swell,y*swell,z*.91*swell)
  }
  crust.computeVertexNormals()
  m.stamp(crust,'#e78d27')
  crust.dispose()
  // Poppy seeds make the monocle recognisable as a baked ring at close range.
  for(let i=0;i<21;i++){
    const angle=(i+.42)*Math.PI/21
    const x=.133+.034*Math.sin(i*17)
    const z=.91*Math.sqrt(.05**2-(x-.128)**2)
    m.ball(i%3===0?dough:'#462425',[x*Math.cos(angle),x*Math.sin(angle),z],
      [.007,.012,.006],[.14,0,angle+i*2])
  }
}

export const bublik:Build=root=>{
  const ring=assembly(root,'Bread monocle')
  const halves=sides.map(s=>{
    const half=make(ring,roll,'matte')
    const {position,color}=half.geometry.attributes
    const brown=new Color(rye),sun=new Color('#ffb746'),c=new Color()
    for(let j=0;j<17*26;j++){
      const r=Math.hypot(position.getX(j),position.getY(j))
      const k=1-ramp(Math.abs(r-.142),.003,.055)
      c.copy(brown).lerp(sun,k)
      color.setXYZ(j,c.r,c.g,c.b)
    }
    half.rotation.z=s===1?0:Math.PI
    half.name=s===1?'First bite':'Last bite'
    return half
  })
  const ends=make(halves[0],m=>{
    for(const s of sides){
      m.ball(dough,[s*.129,0,0],[.051,.011,.045])
      m.ball('#fcb64e',[s*.147,.001,.027],.01)
    }
  })
  const crumbs=Array.from({length:4},(_,i)=>{
    const bit=make(root,m=>{
      m.ball('#ffcd67',[0,0,0],[.024,.016,.013])
      m.ball('#ac4c16',[.012,.011,0],.011)
    })
    bit.name='Crust'
    return {bit,start:i%2?.676:.553,sign:i>1?-1:1}
  })
  const eye=new Vector3(),lip=new Vector3(),grip=new Vector3(),inverse=new Quaternion()
  const toward=new Vector3(),toBody=new Matrix4(),mouth=new Vector3()
  return (t,a)=>{
    a.wear(root)
    const inspect=ramp(t,.131,.258)
    const tuck=ramp(t,.477,.555)
    const swallow=ramp(t,.636,.692)
    const chew=accent(t,.523,.57,.614)+accent(t,.643,.684,.719)
    const eaten=ramp(t,.534,.578)
    toward.set(Math.sin(a.view),.364,Math.cos(a.view)).transformDirection(toBody.copy(a.root.matrix).invert())
    eye.set(a.s*a.eyeX,0,a.cheek+.017).applyQuaternion(a.look).add(a.eyes).addScaledVector(toward,.061)
    lip.set(0,a.plush?-.114:-.091,a.cheek+.068-.024*chew).applyQuaternion(a.look).add(a.eyes)
    ring.position.copy(a.wrist)
    ring.position.y+=.13
    ring.position.lerp(eye,inspect).lerp(lip,tuck)
    ring.quaternion.copy(a.look)
    ring.rotateY(a.s*(-.49*(1-inspect)-.24*inspect+.29*tuck))
    ring.rotateX(-.39*tuck)
    reveal(ring,beat(t,.087,.184,.692,.697)*(1-.165*tuck-.082*chew)*(a.human?.949:1))
    // Keep the lower crust pinched in the fingers as the eye becomes a
    // mouth target. The human wrist in particular sits below the eye line.
    if(ring.visible){
      grip.subVectors(a.wrist,ring.position).applyQuaternion(inverse.copy(ring.quaternion).invert())
      grip.z=0
      grip.y=Math.min(-.01,grip.y)
      grip.setLength(.128*ring.scale.x).applyQuaternion(ring.quaternion).add(ring.position).sub(a.wrist)
      const gap=grip.length()
      const reach=a.human?.083:.097
      if(gap>reach)ring.position.addScaledVector(grip,reach/gap-1)
      // The first bite leaves a crescent in the fingers. Both pieces
      // disappear at the actual lips, including as the head pitches down.
      mouth.set(0,a.plush?-.114:-.091,a.human?.014:.023).applyQuaternion(a.look)
        .add(a.eyes).sub(ring.position).applyQuaternion(inverse).divideScalar(ring.scale.x)
      halves[1].position.copy(mouth).multiplyScalar(eaten)
      halves[0].position.copy(mouth).multiplyScalar(swallow)
    }
    ends.visible=eaten>.28
    reveal(halves[1],1-eaten)
    reveal(halves[0],1-swallow)
    for(const {bit,start,sign} of crumbs){
      const u=phase(t,start,start+.122)
      bit.position.set(sign*a.s*(.068+.127*u),.084*arc(u)-.198*u,.024+.096*u)
        .applyQuaternion(a.look).add(lip)
      bit.rotation.z=sign*u*6
      reveal(bit,beat(u,0,.145,.407,1))
    }
  }
}
