import {BufferGeometry,Color,DynamicDrawUsage,Float32BufferAttribute} from 'three'
import {details,part} from '../../src/art/sculpt'
import {accent,beat,ramp,TAU,wave} from '../choreography/motion'
import {make,reveal,type Builder} from '../props/frame'
import {land} from './index'

const scarlet='#f00d30', trim='#ffcb5c', cream='#fff8cc'

// One continuous piece of cloth with a rolled edge, woven stripes and
// a swallowtail. Integrate the bend along its length, starting at the knot.
export const aviator:Builder=root=>{
  const collar=make(root,m=>{
    m.lathe('#ab102d',[[.148,-.057],[.226,-.063],[.254,-.04],[.259,.064],[.127,.071],[.148,-.057]])
    m.ring(scarlet,[0,.029,0],.236,.045)
    m.ring(trim,[0,-.027,0],.255,.009)
    m.ball(scarlet,[0,.009,-.279],[.112,.083,.118])
  })
  collar.name='Pilot knot'
  const rings=32,cols=12
  const g=new BufferGeometry()
  const positions=new Float32BufferAttribute(new Float32Array((rings+1)*cols*3),3)
  const colors=new Float32BufferAttribute(new Float32Array(positions.count*3),3)
  const indices:number[]=[]
  for(let i=0;i<=rings;i++)for(let j=0;j<cols;j++){
    const a=i*cols+j,b=i*cols+(j+1)%cols
    const c=new Color(j===0||j===6?trim:i===23||i===24||i===27||i===28?cream:scarlet)
    colors.setXYZ(a,c.r,c.g,c.b)
    if(i<rings)indices.push(a,b,a+cols,a+cols,b,b+cols)
  }
  for(let j=1;j<cols-1;j++)indices.push(rings*cols,rings*cols+j,rings*cols+j+1)
  g.setAttribute('position',positions.setUsage(DynamicDrawUsage))
  g.setAttribute('color',colors)
  g.setIndex(indices)
  const cloth=part(g,details)
  cloth.name='Pilot scarf'
  root.add(cloth)
  return c=>{
    const {t}=c
    const on=beat(t,.067,.154,.779,.869)
    const gust=beat(t,.125,.218,.638,.742)
    const climb=accent(t,.093,.197,.309)
    const dive=accent(t,.594,.723,.879)
    const billow=.57*gust+.21*dive
    const length=.163+.843*gust+.149*dive
    reveal(collar,on)
    collar.scale.x*=c.human?.876:c.plush?1:.819
    collar.scale.z*=c.human?.779:c.plush?1.019:.957
    collar.position.set(0,c.human?.417:c.plush?.441:.402,c.human?-.028:-.058)
    reveal(cloth,on)
    if(!cloth.visible)return
    cloth.position.copy(collar.position)
    cloth.position.z-=.364*collar.scale.z
    let y=0,z=0
    for(let i=0;i<=rings;i++){
      const u=i/rings
      const a=billow*wave(t*4.34-u*1.17)+1.15*dive-.349*climb
      const sa=Math.sin(a),ca=Math.cos(a)
      if(i){
        y+=sa*length/rings
        z-=ca*length/rings
      }
      const tilt=.36*wave(t*3.6-.73*u)+.127
      for(let j=0;j<cols;j++){
        const across=Math.cos(j*TAU/cols)
        const d=.094*across
        const fold=.016*Math.sin(j*TAU/cols)+.014*Math.cos(4.8*across)
        const touch=d*Math.cos(tilt)-fold*Math.sin(tilt)
        const slit=.112*ramp(u,.794,1)*(1-Math.abs(across))
        positions.setXYZ(i*cols+j,d*Math.sin(tilt)+fold*Math.cos(tilt),y+ca*touch-sa*slit,z+sa*touch+ca*slit)
      }
    }
    positions.needsUpdate=true
    g.computeVertexNormals()
    g.computeBoundingBox()
    g.computeBoundingSphere()
  }
}
