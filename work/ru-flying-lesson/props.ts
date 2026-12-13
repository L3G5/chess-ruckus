import {BufferGeometry,Float32BufferAttribute} from 'three'
import {type Clay,type Point} from '../../src/art/sculpt'
import {accent,beat,phase,ramp,TAU} from '../choreography/motion'
import {face,flat,ink,make,reveal,sides,type Builder,type Props} from '../props/frame'
import {impact,pin,silk,start,tug} from './index'

const red='#ed1832',wine='#94102c',cream='#fff3c6',sun='#ffb727',navy='#14213b'

// A small aerobatic trainer. Both planes have a cut-out at the cockpit,
// fabric ribs, a painted tip and a pair of crossed interplane struts.
const trainer:Builder=root=>{
  const wings=sides.map(s=>{
    const wing=make(root,m=>{
      for(const deck of [0,1]){
        const y=deck?.675:.132, z=deck?-.168:-.022
        const x=deck?.681:.582,w=deck?.43:.621
        m.block(red,[s*x,y,z],[w,.075,.312],.041)
        m.ball(red,[s*.879,y,z],[.068,.036,.153])
        for(const at of [.493,.632,.767])m.block(wine,[s*at,y,z-.129],[.014,.077,.049],.005)
        m.block(cream,[s*.816,y,z],[.071,.078,.311],.035)
        m.block(sun,[s*.874,y,z],[.027,.076,.302],.012)
        m.tube(sun,[[s*(x-w/2),y,z+.145],[s*.871,y,z+.145]],.017,7,3)
      }
      for(const k of sides){
        const a:Point=[s*.716,.167,-.022+.116*k]
        const b:Point=[s*.736,.639,-.168-.116*k]
        m.tube(navy,[a,b],.023,8,4)
        m.ball(sun,a,.034)
        m.ball(sun,b,.034)
      }
      m.tube(navy,[[s*.41,.143,-.128],[s*.514,.637,-.243]],.02,7,4)
    })
    wing.name=s===-1?'Port wing':'Starboard wing'
    return wing
  })
  const engine=make(root,m=>{
    m.drum(wine,[0,.217,.306],.159,.166,.213,face,18)
    m.drum(ink,[0,.217,.431],.137,.138,.053,face,18)
    m.ring(sun,[0,.217,.45],.129,.018,flat)
    for(let i=0;i<8;i++){
      const a=TAU*i/8
      m.ball(cream,[.081*Math.cos(a),.217+.081*Math.sin(a),.456],.014)
    }
  })
  engine.name='Biplane'
  const rotor=make(engine,m=>{
    for(const s of sides){
      m.ball('#76402c',[0,s*.151,0],[.057,.154,.019],[0,.51,0])
      m.ball(sun,[0,s*.226,0],[.056,.089,.021],[0,.51,0])
      m.ball(cream,[0,s*.226,.006],[.059,.019,.021],[0,.51,0])
    }
    m.drum('#cf702a',[0,0,0],.067,.072,.101,face,16)
    m.ball(red,[0,0,.059],[.075,.075,.089])
    m.ball(cream,[-.011,.019,.14],.012)
  })
  rotor.name='Air screw'
  rotor.position.set(0,.217,.516)
  return c=>{
    const {t}=c
    const on=beat(t,.106,.172,.348,.411)
    // Open the span after the first bank. The outer tips can then
    // clear the back rank and a speech bubble above the starting tile.
    const span=beat(t,.115,.194,.344,.414)
    const height=beat(t,.121,.189,.335,.401)
    for(const [i,side] of sides.entries()){
      const wing=wings[i]
      wing.visible=span>.005
      wing.scale.set(span,.106*span+.894*height,span)
      wing.position.set(side*.272*(1-span),.126*(1-wing.scale.y),-.102*(1-span))
    }
    reveal(engine,on)
    engine.position.set(0,.212*(1-on),.318*(1-on)+(c.plush?.075*on:0))
    rotor.rotation.z=TAU*3.17*phase(t,start,.425)+.47
  }
}

// Billow each gore's centre and let the hem droop between suspension
// points. Paint the inside separately so the canopy reads from below, too.
function panel(m:Clay,index:number,total:number){
  const cols=7,rows=9
  const points:number[]=[],triangles:number[]=[]
  for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
    const u=j/cols,a=(index+u)*TAU/total
    const v=i/rows*Math.PI/2, puff=Math.sin(u*Math.PI)*Math.sin(v)
    const r=.046+.586*Math.sin(v)+.052*puff
    points.push(Math.sin(a)*r,.627+.484*Math.cos(v)+puff*(.094*Math.cos(v)-.066),Math.cos(a)*r)
    if(i===rows||j===cols)continue
    const k=i*(cols+1)+j,b=k+cols+1
    triangles.push(k,b,k+1,b,b+1,k+1)
  }
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(points,3))
  g.setIndex(triangles)
  g.computeVertexNormals()
  m.stamp(g,index%2?cream:red)
  g.setIndex(triangles.reverse())
  g.computeVertexNormals()
  m.stamp(g,index%2?'#e8af72':wine)
  g.dispose()
}

const parachute:Builder=root=>{
  const shoe=make(root,m=>{
    const path:Point[]=[]
    for(let i=0;i<=14;i++){
      const a=-2.187+4.374*i/14
      path.push([Math.sin(a)*.187,-.014,Math.cos(a)*.206])
    }
    m.tube(sun,path,.041,8,23)
    for(const i of [1,3,5,9,11,13])m.ball(ink,[path[i][0],-.052,path[i][2]],.014)
    for(const s of sides)m.tube(sun,[[s*.167,-.031,-.079],[0,-.081,0]],.021,7,4)
    m.ball(wine,[0,-.067,0],.043)
  },'metal')
  shoe.name='Flying horseshoe'
  const canopy=make(root,m=>{
    const count=12
    for(let i=0;i<count;i++){
      panel(m,i,count)
      const a=i*TAU/count
      const here:Point=[Math.sin(a)*.632,.627,Math.cos(a)*.632]
      m.ball(sun,here,.022)
      m.tube(i%2?'#94512b':'#ffcd6d',[[0,0,0],here],i%2?.009:.014,6,3)
    }
    m.ring(sun,[0,1.105,0],.049,.021)
    m.ball(wine,[0,.048,0],[.051,.076,.051])
    m.ring(sun,[0,.047,0],.05,.021)
  })
  canopy.name='Wrong-way parachute'
  return c=>{
    const {t}=c
    const pack=ramp(t,impact-.032,impact)
    reveal(shoe,pack)
    const draw=ramp(t,.523,pin)
    const bloom=ramp(t,pin,silk)
    const drag=accent(t,silk,tug,.642)
    const flutter=accent(t,.592,.633,.68)
    const spread=.138*draw+.862*bloom+.083*accent(t,.555,silk,.588)-.143*drag
    canopy.visible=draw>.005
    canopy.position.set(0,-.083,0)
    canopy.rotation.set(-.289,0,-c.roll-.174*drag+.138*flutter,'ZXY')
    canopy.scale.set(spread,.754*draw+.246*bloom+.153*drag-.067*flutter,spread)
  }
}

export const flyingLessonProps:Props={lead:trainer,partner:parachute}
