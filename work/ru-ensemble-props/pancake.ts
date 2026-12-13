import { type Group, Vector3 } from 'three'
import { tau } from '../../src/art/sculpt'
import { accent, arc, beat, clamp, phase, ramp } from '../choreography/motion'
import { make, reveal } from '../props/frame'
import { shaft } from '../ru-props/helpers'
import type { Routine } from './marks'

/** One blin. It leaves the red pan and comes down on the velvet
 * cushion, neatly threaded over the cross on the king's crown. */
export function pancake(root:Group):Routine {
  const pan=make(root,m=>{
    m.lathe('#b32f2c',[[0,-.041],[.125,-.041],[.149,-.023],[.174,.027],[.166,.029],
      [.139,-.01],[0,-.01]])
    m.lathe('#252039',[[.17,.031],[.164,.03],[.135,-.008],[0,-.008]])
    m.ring('#b5c5cd',[0,.03,0],.17,.005)
  })
  pan.name='Enamel pan'
  const handle=make(root,m=>{
    m.drum('#554456',[0,-.22,0],.016,.021,.56,undefined,10)
    m.drum('#6a221a',[0,.275,0],.032,.027,.45,undefined,12)
    m.drum('#ffc246',[0,.077,0],.03,.03,.046,undefined,12)
    m.drum('#edac42',[0,.493,0],.034,.034,.059,undefined,12)
  })
  handle.name='Wooden grip'
  const cake=make(root,m=>{
    m.lathe('#ffcb67',[[0,-.019],[.121,-.017],[.148,-.013],[.158,-.001],
      [.154,.009],[.138,.015],[.105,.017],[0,.017]],undefined,undefined,32)
    m.ring('#ae4b0d',[0,.003,0],.153,.007,undefined,32)
    // A lacy caramelized edge, a blistered base and one pat of butter.
    for(let i=0;i<15;i++){
      const x=Math.cos(i*2.4),z=Math.sin(i*2.4)
      const d=.112-.077*(i%3)/2
      m.ball(i%2?'#dc7f1e':'#f39225',[x*d,.015,z*d],[.014+i%4*.004,.004,.012],[0,i,0])
      m.ball('#b84f16',[d*z,-.017,d*x],[.018,.004,.021])
    }
    m.block('#ffe653',[-.062,.033,.053],[.082,.033,.074],.009,[0,.32,0])
    m.ball('#d31347',[.078,.019,.031],[.039,.012,.053])
    m.ball('#f33847',[.092,.028,.037],[.024,.011,.033])
  },'matte')
  cake.name='Butter and jam'
  const g=cake.geometry,p=g.attributes.position
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i),r=Math.hypot(x,z),a=Math.atan2(z,x)
    const frill=ramp(r,.10,.16),w=1+frill*(.027*Math.cos(9*a)+.047*Math.sin(5*a))
    p.setXYZ(i,x*w,p.getY(i)+frill*.007*Math.sin(7*a),z*w)
  }
  g.computeVertexNormals()
  g.computeBoundingSphere()

  const start=new Vector3(),end=new Vector3(),rim=new Vector3(),direction=new Vector3()
  return (a,b,t,mate)=>{
    const horse=a.role==='n'
    const s=horse && Math.abs(a.foot.x-b.foot.x)>.25?Math.sign(b.foot.x-a.foot.x):a.side
    const grip=horse?a.trail:a.lead
    const flip=accent(t,.202,.311,.422)
    const u=phase(t,.31,.68),hit=accent(t,.645,.682,.762)
    const lift=beat(t,.04,.119,.336,.442)
    const wrist=clamp(grip.y-a.foot.y,.284,.747)
    const yPan=Math.min(a.head.y-.193,a.foot.y+.073+.546*wrist+.099*flip)
    pan.position.set(a.foot.x+s*(.135+.132*flip),yPan,a.foot.z+.317-.133*flip)
    a.limit(pan.position,.315)
    pan.rotation.set(.256,0,s*(.048+.116*flip))
    reveal(pan,lift)
    rim.subVectors(grip,pan.position)
    rim.y=0
    rim.setLength(.157*lift).applyQuaternion(pan.quaternion).add(pan.position)
    shaft(handle,rim,grip,direction,lift)
    start.set(0,.017,0).applyQuaternion(pan.quaternion).add(pan.position)
    end.copy(b.crown)
    b.limit(end,.246)
    end.y+=.04-.035*hit
    const distance=Math.hypot(a.foot.x-b.foot.x,a.foot.z-b.foot.z)
    const far=ramp(distance,1.1,2)
    const near=ramp(u,horse?.032:.173,.924)
    const across=ramp(u,.337,.685)
    cake.position.lerpVectors(start,end,near+(across-near)*far)
    cake.position.x+=s*(horse?.081:.044)*arc(t,.31,.432)*(1-far)
    // Keep the arc inside the tight library shot. Clear the nearby heads
    // before crossing the file, even for a pawn or a distant discovered check.
    const y=start.y+(end.y-start.y)*u
    cake.position.y=y+(2.016-y)*arc(u)
    const toss=tau*ramp(u,0,.822)
    const tilt=.256+.385*arc(t,.481,.678)-.153*hit-.191*ramp(t,.68,.837)
    cake.rotation.set(tilt+toss,.217*u,s*((.048+.116*flip)*(1-u)+.174*hit-.16*ramp(t,.686,.844)),'YXZ')
    const show=beat(t,.04,.119,mate?.874:.795,.97)
    reveal(cake,show*(.921+.344*ramp(t,.336,.67)+.16*hit))
    cake.scale.y*=1-.49*hit
  }
}
