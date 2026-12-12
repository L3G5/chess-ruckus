import { BufferAttribute, Color, DynamicDrawUsage, PlaneGeometry, Vector3 } from 'three'
import { details, part, tau } from '../../src/art/sculpt'
import { beat, ramp, wave } from '../choreography/motion'
import { gold, make, reveal, sides } from '../props/frame'
import { assembly, cherry, ivory, shaft, sky, teal } from '../ru-props/helpers'
import type { Book, Build } from './marks-frame'

const mop:Build=root=>{
  const cotton=assembly(root,'The one working mop')
  make(cotton,m=>{
    for(let i=0;i<16;i++){
      const u=tau*i/16
      const x=Math.sin(u),z=Math.cos(u)
      const reach=i%2?.128:.156
      m.tube(i%2?ivory:'#b5d7db',[[.037*x,.065,.037*z],[.086*x,.028,.068*z],
        [reach*x,.018,.103*z]],.016,5,6)
    }
    m.drum(teal,[0,.076,0],.036,.067,.045)
    m.ring(gold,[0,.063,0],.057,.006)
  })
  const handle=make(root,m=>{
    m.drum('#b9763c',[0,0,0],.017,.018,1)
    m.drum(teal,[0,.444,0],.025,.021,.114)
    m.drum(teal,[0,-.442,0],.026,.026,.118)
  })
  const marks=sides.map(s=>{
    const shine=make(root,m=>{
      m.ball(sky,[0,0,0],[.135,.004,.075])
      m.ball(ivory,[-.053,.004,.022],[.047,.002,.017])
      m.ball(ivory,[.036,.004,-.018],[.025,.002,.012])
    })
    const star=make(root,m=>{
      m.ball('#fff7c4',[0,0,0],[.013,.068,.011])
      m.ball('#fff7c4',[0,0,0],[.052,.014,.011])
      m.ball('#fffff4',[0,0,.005],.021)
    })
    shine.position.set(s*.174,.006,.427)
    star.position.set(s*.209,.087,.407)
    return {shine,star,s}
  })
  const from=new Vector3(),to=new Vector3(),dir=new Vector3()
  return (t,_a,b)=>{
    const sweep=wave(t,1.298)
    const w=beat(t,-.308,.092,1.027,1.475)
    const park=ramp(t,1.028,1.431)
    const x=.189*sweep*w
    cotton.position.set(x*(1-park)+.273*park,.004,.437-.022*sweep*w)
    cotton.rotation.y=.872*sweep*w
    from.copy(cotton.position)
    from.y+=.071
    to.copy(b.outside)
    to.x+=.113
    to.y+=.085
    to.z+=.019
    to.x+=park*(1.072-to.x)
    const settle=beat(t,1.431,1.498,1.498,1.585)
    to.y+=park*(.026-to.y)+.079*settle
    to.z+=park*(.454-to.z)
    shaft(handle,from,to,dir)
    for(const {s,shine,star} of marks){
      const at=s===1?.176:.576
      reveal(shine,ramp(t,at,at+.163))
      reveal(star,beat(t,at+.081,at+.248,at+.301,at+.616))
      star.rotation.z=(t-at)*2.74
    }
  }
}

/** A small knitted tube opens into a checked board cover. Rebuild a strip of
 * cloth between the four moving palms, keeping its hem clear of the floor. */
const knit:Build=root=>{
  const sticks=sides.map(s=>{
    const needle=make(root,m=>{
      m.drum('#e0c794',[0,.016,0],.009,.013,.377)
      m.drum('#f9e6b6',[0,.23,0],.001,.009,.051)
      m.ball(cherry,[0,-.177,0],.021)
    })
    return {s,needle}
  })
  const wool=make(root,m=>{
    m.ball('#a8193e',[0,0,0],.108)
    for(const s of sides)for(let i=-2;i<=2;i++){
      const x=i*.028,angle=s*.806
      const radius=Math.sqrt(.105*.105-x*x)
      m.ring(s===1?'#ff5b50':'#d63151',[x*Math.sin(angle),0,x*Math.cos(angle)],radius,.009,[0,angle,0],18)
    }
  },'matte')
  const yarn=make(root,m=>m.drum('#b52540',[0,0,0],.008,.008,1))
  const dir=new Vector3(),above=new Vector3()
  const cols=96,rows=18
  const fabric=new PlaneGeometry(1,1,cols,rows)
  const position=fabric.attributes.position as BufferAttribute
  position.setUsage(DynamicDrawUsage)
  const colors=new Float32Array(position.count*3)
  const color=new Color()
  for(let i=0;i<position.count;i++){
    const x=i%(cols+1), y=Math.floor(i/(cols+1))
    const tile=(Math.floor(x/12)+Math.floor(y/6))%2
    const rib=x%4===1
    const edge=y<2||y>16||x<2||x>cols-2
    const stripe=y===2||y===16
    const paint=edge?'#8e1139':stripe?'#ffb41e':tile?'#dd284b':'#ffe5b9'
    color.set(paint).multiplyScalar(rib?.746:1)
    color.toArray(colors,i*3)
  }
  fabric.setAttribute('color',new BufferAttribute(colors,3))
  const cover=part(fabric,details)
  cover.name='Eight files and then some'
  cover.frustumCulled=false
  root.add(cover)
  return (t,a,b)=>{
    const spread=ramp(t,4.118,4.714)
    const knit=beat(t,-.317,.066,2.008,2.195)+beat(t,2.987,3.274,3.951,4.258)
    const loop=knit*wave(t,2.872)
    for(const {s,needle} of sticks){
      needle.position.copy(s===1?a.inside:a.outside)
      needle.position.z+=.091
      needle.rotation.set(.345,.042,s*(1.021-.154*knit)+.222*loop)
      reveal(needle,1-ramp(t,4.043,4.358))
    }
    wool.position.set(-.867-.289*spread,.115,.441)
    wool.rotation.z=.325*wave(t,1.274)*knit+2.203*spread
    above.copy(a.outside)
    above.z+=.041
    shaft(yarn,wool.position,above,dir)
    const left=a.outside.x-.024,right=a.inside.x+.024
    const width=right-left
    const y=a.middle.y+.012
    for(let j=0;j<=rows;j++){
      const v=j/rows
      for(let k=0;k<=cols;k++){
        const u=k/cols
        const smallX=left+u*width
        const smallY=y+.121*loop*(u-.5)-v*(.115+.029*ramp(t,0,4))
        const smallZ=a.middle.z+.067+.063*v
        // The king bends to take the far corner while the pawn holds it high.
        const largeX=left+u*(b.outside.x+.041-left)
        const lip=a.outside.y*(1-u)+b.outside.y*u-.072*Math.sin(Math.PI*u)+.017
        const largeY=lip*(1-v)+v*(.032+.006*Math.cos(tau*u*8))
        const largeZ=.391+.182*v+.063*u
        const curl=.007*Math.cos(k*tau/4)+spread*.021*Math.cos(k*tau/24)
        position.setXYZ(j*(cols+1)+k,
          smallX+(largeX-smallX)*spread,
          smallY+(largeY-smallY)*spread,
          smallZ+(largeZ-smallZ)*spread+curl)
      }
    }
    position.needsUpdate=true
    fabric.computeVertexNormals()
    fabric.computeBoundingSphere()
  }
}

export const chores:Book={
  'kitchen-duty':mop,
  'knitting':knit,
}
