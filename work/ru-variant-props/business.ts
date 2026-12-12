import { BufferGeometry, Color, DynamicDrawUsage, Float32BufferAttribute, Vector3 } from 'three'
import { details, part, tau } from '../../src/art/sculpt'
import { accent, arc, beat, phase, ramp, wave } from '../choreography/motion'
import { face, flat, gold, make, reveal, sides } from '../props/frame'
import { amber, assembly, cherry, coal, ivory } from '../ru-props/helpers'
import { wear } from '../ru-serial-acting/stage'
import type { Build } from './index'

/** One piece of fabric with two pinned corners. The rows run from the king's
 * shoulder down to the rook's foot. The gold edges share the folds. */
function train(){
  const cloth=new BufferGeometry()
  const steps=28,width=10,columns=width+1
  const points=new Float32BufferAttribute(new Float32Array((steps+1)*columns*3),3)
  points.setUsage(DynamicDrawUsage)
  const faces:number[]=[],colors:number[]=[]
  for(let i=0;i<=steps;i++)for(let j=0;j<=width;j++){
    const n=i*columns+j
    const edge=j===1||j===width-1
    const red=j%3===1?'#a7062d':j%3===0?'#ef1a39':'#cc0e36'
    const color=new Color(edge?gold:red)
    colors.push(color.r,color.g,color.b)
    if(i<steps&&j<width)faces.push(n,n+1,n+columns,n+columns,n+1,n+columns+1)
  }
  cloth.setAttribute('position',points)
  cloth.setAttribute('color',new Float32BufferAttribute(colors,3))
  cloth.setIndex(faces)
  const mesh=part(cloth,details)
  mesh.name='Trailing velvet'
  return {mesh,drape:(start:Vector3,end:Vector3,tight:number,t:number)=>{
    for(let i=0;i<=steps;i++){
      const u=i/steps,hump=arc(u)
      const sag=(1-tight)*.197*hump
      const x=start.x+(end.x-start.x)*u
      const y=Math.max(.024,start.y+(end.y-start.y)*u-sag)
      const z=start.z+(end.z-start.z)*u+.101*hump
      const lift=ramp(y,.025,.249)*(1-ramp(u,.843,1))
      const flutter=.012*hump*(1-tight)*wave(u-t*.769,2.916)
      const r=.031+.063*ramp(u,0,.314)
      for(let j=0;j<=width;j++){
        const v=j*2/width-1
        const curl=Math.cos(v*2.1*Math.PI)
        points.setXYZ(i*columns+j,x-.033*v*lift,
          y+flutter*lift-r*v*.644*lift+.011*curl,
          z+r*v*(1-.687*lift)+.017*curl*lift)
      }
    }
    points.needsUpdate=true
    cloth.computeVertexNormals()
    cloth.computeBoundingSphere()
  }}
}

export const cloak:Build=root=>{
  const {mesh,drape}=train()
  const hem=new Vector3()
  root.add(mesh)
  const pin=make(root,m=>{
    m.drum(amber,[0,0,0],.056,.056,.023,face)
    m.ring(gold,[0,0,.012],.051,.009,flat,16)
    m.ball('#ce0931',[0,0,.018],[.036,.038,.018])
    m.ball(ivory,[-.013,.013,.033],.008)
  })
  pin.name='Cloak clasp'
  const shears=assembly(root,'Dressmaking scissors')
  const jaw=sides.map(s=>{
    const half=make(shears,m=>{
      m.drum(s===1?'#daefff':'#86add3',[0,.111,0],.002,.033,.222,flat,5)
      m.tube('#3a5a7b',[[0,0,0],[s*.017,-.062,0],[s*.043,-.098,0]],.015,6,6)
      m.ring(cherry,[s*.059,-.128,0],.049,.019,flat,18)
      m.ring(amber,[s*.059,-.128,.01],.052,.006,flat,16)
    })
    half.name=s>0?'Top blade':'Lower blade'
    half.position.z=s*.013
    return {half,s}
  })
  make(shears,m=>{
    m.drum(coal,[0,0,.026],.039,.039,.013,face,16)
    m.ball(gold,[0,0,.032],[.027,.027,.011])
  })
  return (t,a,b)=>{
    const tug=beat(t,.021,.351,.463,.722)+beat(t,1.059,1.334,1.449,1.728)+beat(t,2.066,2.319,2.472,2.824)
    const open=ramp(t,3.8,4.13),lower=ramp(t,4.85,5.227)
    const snip=accent(t,5.211,5.31,5.428)+accent(t,5.424,5.53,5.659)
    pin.position.set(a.human?.153:a.style==='court'?.141:.195,a.human?.582:a.style==='court'?.646:.45,
      a.human?.127:a.style==='court'?.117:.177).applyMatrix4(a.torso)
    hem.set(-.187,.037,.215).applyMatrix4(b.torso)
    drape(pin.position,hem,tug,t)
    shears.rotation.set(-.213,.087,.43+1.324*lower+.074*snip)
    shears.position.set(0,.123,.056).applyQuaternion(shears.quaternion).multiplyScalar(open).add(b.outside)
    for(const {half,s} of jaw)half.rotation.z=s*(.331-.32*snip)
    reveal(shears,open)
  }
}

export const dust:Build=root=>{
  const sand='#c77f41',sun='#f4c266',clay='#88412b'
  const specks=make(root,m=>{
    for(let j=0;j<13;j++){
      const a=j*2.418
      m.ball(j%2?sand:clay,[Math.sin(a)*.081,.055*Math.cos(a),.016*Math.sin(a*2)],
        [.018+.012*(j%3),.021,.016])
    }
  },'matte')
  specks.name='Road dust'
  const mist=make(root,m=>{
    for(let j=0;j<22;j++){
      const a=j*2.418
      const r=j*.009
      const size=.077-j*.0028
      m.ball(j%2?sun:'#ffdea0',[Math.cos(a)*r,Math.sin(a)*r,.024*Math.sin(j)],
        [size*1.2,size,size*.811])
    }
  },'matte')
  mist.name='Puff'
  const flecks=make(root,m=>{
    for(let j=0;j<14;j++){
      const a=j*tau/14
      m.ball(j%3?sand:sun,[.212*Math.cos(a),.179*Math.sin(a),.027*(j%3)],
        [.016,.033,.012],[0,0,a-1.571])
    }
  },'matte')
  flecks.name='Achoo'
  const spot=new Vector3(),nose=new Vector3(),hit=new Vector3()
  return (t,a,b)=>{
    const lifted=ramp(t,1.21,1.846)
    const brush=phase(t,1.19,1.42)+phase(t,1.42,1.65)+phase(t,1.65,1.88)
    const puff=arc(brush%1)
    const wind=beat(t,1.826,1.984,2.453,2.566)
    const fly=phase(t,2.63,2.84)
    const hitTime=ramp(t,2.809,2.973)
    const fade=ramp(t,3.566,3.871)
    const wood=a.style==='court'
    spot.set(wood?.139:.188,a.human?.56:wood?.614:.458,a.human?.103:wood?.067:.159).applyMatrix4(a.torso)
    nose.set(0,a.style==='court'?-.058:-.061,a.human?.219:a.style==='festival'?.334:.073).applyMatrix4(a.face)
    hit.set(0,b.style==='court'?-.041:-.057,b.human?.225:b.style==='festival'?.355:.069).applyMatrix4(b.face)
    specks.position.copy(spot).lerp(nose,lifted).lerp(hit,fly)
    specks.position.x+=.039*puff+.069*wind
    specks.position.y+=.037*puff+.02*wind
    specks.rotation.z=.17+lifted*.94-1.171*fly
    reveal(specks,(1-.397*lifted+.477*fly)*(1-fade))
    mist.position.copy(specks.position)
    mist.position.x+=.047*puff+.155*hitTime
    mist.position.y+=.021*puff+.071*arc(fly)+.111*hitTime
    mist.position.z+=.117*fly+.055*puff
    mist.rotation.z=brush*.41+fly*1.094
    reveal(mist,.44*puff+.192*wind+beat(t,2.619,2.754,2.839,3.064))
    flecks.position.copy(mist.position)
    flecks.rotation.z=.277*fly
    reveal(flecks,beat(t,2.619,2.805,2.931,3.212))
  }
}

export const whiskers:Build=root=>{
  const cat=assembly(root,'Whiskers')
  const sidesOfFace=sides.map(s=>{
    const brush=make(cat,m=>{
      for(let i=-1;i<=1;i++){
        m.tube(coal,[[.041*s,.011*i,0],[.157*s,.035*i,.011],[.274*s,.091*i,.008]],.014,6,6)
        m.tube(ivory,[[.067*s,.011*i+.004,.011],[.157*s,.035*i+.004,.023],
          [.274*s,.091*i+.004,.019]],.006,5,5,false)
      }
    },'matte')
    brush.name=s>0?'Right whiskers':'Left whiskers'
    return {s,brush}
  })
  make(cat,m=>{
    for(const s of sides)m.ball('#ffebbe',[s*.037,-.008,.014],[.049,.034,.02])
    m.ball('#9a274b',[0,.018,.031],[.039,.029,.017])
    m.ball('#ff8399',[0,.024,.043],[.035,.021,.011])
  },'matte')
  return (t,a)=>{
    const show=ramp(t,4.998,5.15)
    const lick=accent(t,5.241,5.41,5.572)
    const twitch=accent(t,5.115,5.17,5.363)+accent(t,5.657,5.776,5.922)
    const y=a.style==='court'?-.054:a.human?-.058:-.065
    const z=a.style==='court'?.064:a.human?.193:.338
    const curl=ramp(t,5.529,5.741)
    for(const {s,brush} of sidesOfFace){
      brush.rotation.y=s>0?-1.092*curl:0
      brush.scale.x=1-(s>0?.334*curl:0)
    }
    wear(cat,a.face,0,y+.011*lick,z,(a.human?.958:a.style==='court'?1:1.199)*show*(1+.099*twitch),0,0,.072*lick)
  }
}
