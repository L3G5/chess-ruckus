import {BufferGeometry,Float32BufferAttribute} from 'three'
import type {Clay,Point} from '../../src/art/sculpt'
import {sides} from '../props/frame'
import {TAU} from '../choreography/motion'

const blue='#2561bc',white='#fff9ec',cornflower='#6dc5ff',gold='#ffb82c'
const w=.348,h=.193

// Two slightly puckered sheets, one seam. Let the corners poke out and
// curl up like a pillow that's been grabbed by the edge.
function puff(x:number,y:number,side=0):Point{
  const v=(1-x*x)*(1-y*y)
  const height=.013+.106*Math.max(v,0)**.48
  return [x*w*(.953+.066*y*y),y*h*(.937+.106*x*x),side*height+.022*x*y]
}

export function pillow(m:Clay){
  const cotton=new BufferGeometry()
  for(const side of sides){
    for(let i=0;i<11;i++){
      const points:number[]=[],triangles:number[]=[]
      for(let u=0;u<=4;u++)for(let v=0;v<=16;v++){
        points.push(...puff((i+u/4)*2/11-1,side*(v/8-1),side))
        const k=u*17+v
        if(u<4&&v<16)triangles.push(k,k+17,k+1,k+1,k+17,k+18)
      }
      cotton.setAttribute('position',new Float32BufferAttribute(points,3))
      cotton.setIndex(triangles)
      cotton.computeVertexNormals()
      m.stamp(cotton,i%2?white:cornflower)
    }
    for(const across of [true,false]){
      const line:Point[]=[]
      for(let i=-8;i<=8;i++)line.push(across?puff(i/8,side):puff(side,i/8))
      m.tube(blue,line,.018,8,20,false)
    }
    for(const wall of sides){
      const [x,y,z]=puff(side,wall)
      m.ball(gold,[x,y,z],.027)
      m.ball('#fee48e',[x*1.038,y*1.09,z],[.024,.036,.024],[0,0,-wall*side*.49])
    }
  }
  cotton.dispose()
  // Crescent sewn into the ticking. The far side shows the same motif
  // when the pillow rolls in flight.
  for(const s of sides){
    const outer:Point[]=[]
    for(let i=0;i<=19;i++){
      const a=(i/19*.611+.197)*TAU
      const x=Math.cos(a)*.103,y=Math.sin(a)*.103
      outer.push(puff(x/w,y/h,s))
    }
    m.tube(blue,outer,.013,7,26)
    for(let i=0;i<16;i++){
      const f=i/15
      const y=(f-.5)*.172
      const x=-.092+.119*(f-.5)**2*2.9
      const pos=puff(x/w,y/h,s)
      m.ball(gold,[x,y,pos[2]],[.051-.033*(f-.5)**2*4,.026,.021])
    }
  }
}
