import {BufferGeometry,Float32BufferAttribute} from 'three'
import type {Clay,Point} from '../../src/art/sculpt'
import {TAU} from '../choreography/motion'

const jade='#068451',basil='#64c328',fern='#315c29'

// A petal wraps around the next one. Shade the interior of each cup,
// roll the lip back and pick out the edge so the spiral survives reduction.
export function bloom(m:Clay){
  const rows=7,cols=14
  const shell=new BufferGeometry()
  for(const [i,count,radius,top,outer,inner] of [
    [0,5,.224,.2,'#ce0339','#ed1239'],
    [1,4,.158,.245,'#eb1833','#fc384d'],
    [2,3,.098,.256,'#bd0225','#ff4057']
  ] as const){
    for(let j=0;j<count;j++){
      const edge:Point[]=[],xyz:number[]=[],indices:number[]=[],shade:number[]=[]
      const angle=j*TAU/count+1.89*i
      for(let v=0;v<=rows;v++)for(let u=0;u<=cols;u++){
        const a=2*u/cols-1, t=v/rows
        const theta=angle+4.69*a/count+.232*t
        const r=radius*(.175+.85*Math.sin(t*1.79)+.098*a+.039*Math.cos(a*5.8)+.132*t**6)
        const p:Point=[r*Math.sin(theta),top*(t*(1-.477*a*a)-.085*t**6)+.012*t*Math.cos(5*a+j),r*Math.cos(theta)]
        xyz.push(...p)
        shade.push(.35+.64*t-.14*a*a)
        if(v===rows)edge.push(p)
        if(v&&u){
          const k=v*(cols+1)+u
          indices.push(k-cols-2,k-cols-1,k,k,k-1,k-cols-2)
        }
      }
      shell.setAttribute('position',new Float32BufferAttribute(xyz,3))
      shell.setAttribute('occlusion',new Float32BufferAttribute(shade,1))
      for(const tint of [outer,inner]){
        shell.setIndex(indices)
        shell.computeVertexNormals()
        m.stamp(shell,tint)
        indices.reverse()
      }
      m.tube(i?'#ff7278':'#ff4147',edge,.008,5,15)
    }
  }
  shell.dispose()
  m.ball('#8e0028',[0,.182,0],[.069,.052,.069])
  const roll:Point[]=[]
  for(let i=0;i<18;i++){
    const a=i*.519,r=.06-.003*i
    roll.push([r*Math.sin(a),.21+.0016*i,r*Math.cos(a)])
  }
  m.tube('#ff6866',roll,.009,6,24)
  m.ball(fern,[0,.017,0],[.076,.05,.074])
  for(let i=0;i<5;i++){
    const a=TAU*i/5
    m.ball(jade,[.071*Math.sin(a),.037,.071*Math.cos(a)],[.041,.017,.083],[-.42,a,0])
  }
}

export function stem(m:Clay){
  m.tube(fern,[[0,-.146,0],[0,0,0],[0,.162,0]],.023)
  m.tube(basil,[[0,-.146,.013],[0,0,.013],[0,.162,.013]],.014)
  m.ring('#ebbf45',[0,-.139,0],.025,.009)
}

export function stalk(m:Clay){
  m.tube(jade,[[0,-.006,0],[.007,.143,0],[0,.237,0]],.022)
}

export function blade(m:Clay){
  m.ball(jade,[.114,0,0],[.113,.066,.026],[0,0,.056])
  m.ball(basil,[.147,.018,.007],[.116,.046,.023],[0,0,.315])
  m.tube('#c4ea57',[[.016,-.019,.014],[.138,.005,.031],[.243,.048,.012]],.008)
}
