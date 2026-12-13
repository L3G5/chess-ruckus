import {BufferGeometry,Color,Float32BufferAttribute,type Group} from 'three'
import {part,porcelain} from '../../src/art/sculpt'
import {phase,ramp,TAU} from '../choreography/motion'
import {clink,crest} from './index'

// One continuous hollow sheet. The outer skin wraps around the bright
// edge and runs back down the inside. Its nine fingers fling nine drops.
export const fingers=9
export const direction=(i:number)=>TAU*(i+.175)/fingers

export function spill(root:Group){
  const segs=fingers*12
  const ring=[
    [0,0,'#157bc4'],[.23,0,'#0caff4'],[.61,0,'#049adc'],
    [.82,0,'#22d7fb'],[.94,0,'#50edff'],[1,.34,'#f8ffff'],
    [.982,.82,'#d3feff'],[.89,1,'#26bcff'],[.57,1,'#0096ce'],
    [.2,1,'#028acd'],[0,1,'#1256ab'],
  ] as const
  const indices:number[]=[],colors:number[]=[]
  for(const [r,[,,paint]] of ring.entries()){
    const c=new Color(paint)
    for(let j=0;j<segs;j++){
      colors.push(c.r,c.g,c.b)
      const a=r*segs+j,b=r*segs+(j+1)%segs
      if(r+1<ring.length)indices.push(a,b,a+segs,b,b+segs,a+segs)
    }
  }
  const g=new BufferGeometry()
  const v=new Float32BufferAttribute(new Float32Array(colors.length),3)
  g.setAttribute('position',v)
  g.setAttribute('color',new Float32BufferAttribute(colors,3))
  g.setIndex(indices)
  const sheet=part(g,porcelain,false)
  sheet.name='Overflow'
  root.add(sheet)
  return (t:number,brim:number)=>{
    sheet.position.y=brim
    const up=phase(t,clink,crest),descend=ramp(t,crest,.686)
    const rise=up*(2-up)*(1-descend)
    sheet.visible=rise>.002
    if(!sheet.visible)return
    const out=ramp(t,clink,.649)
    for(let j=0;j<segs;j++){
      const a=direction(j/12)
      const wave=(.5+.5*Math.cos(TAU*j/12))**2
      const high=.249+wave*(.406+.14*Math.sin(4*a))
      const side=.446+.096*Math.cos(3*a)+wave*.088
      const x=Math.sin(a),z=Math.cos(a)
      for(const [r,[u,w]] of ring.entries()){
        const y=u*rise*(high*u+.175*(1-u))+.043
        const radius=.283+u*out*(side+.061*Math.sin(TAU*u))-.064*w*rise
        v.setXYZ(r*segs+j,radius*x,y,radius*z)
      }
    }
    v.needsUpdate=true
    g.computeVertexNormals()
    g.computeBoundingSphere()
    if(g.boundingBox)g.computeBoundingBox()
  }
}
