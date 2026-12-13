import { BufferGeometry, CylinderGeometry, Group } from 'three'
import { tau, type Clay } from '../../src/art/sculpt'
import { opposite, ramp } from '../choreography/motion'
import { face, flat, make, reveal, sides, type Props } from '../props/frame'
import { aside, barrier, stepBack, tick, tock, watch } from './marks'

const brass='#f9bc4f', bronze='#985229', ink='#251429', gilt='#ffe090'
const rail=.452
function post(m:Clay,s:number){
  m.lathe(brass,[[0,0],[.102,0],[.108,.01],[.108,.024],[.097,.036],
    [.067,.043],[.047,.06],[.043,.092],[.029,.117],[.029,.399],[.04,.427],
    [.05,.437],[.05,rail+.017],[.035,rail+.037],[.035,rail+.068],[0,rail+.07]],[0,0,0])
  m.ring(bronze,[0,.032,0],.099,.006)
  m.ring(gilt,[0,.091,0],.042,.007)
  m.ring(gilt,[0,.405,0],.031,.006)
  m.ring(bronze,[0,rail+.02,0],.048,.007)
  m.ball(brass,[0,rail+.093,0],.082)
  m.drum(bronze,[0,rail,-s*.067],.031,.031,.077,face)
  m.drum(gilt,[0,rail,-s*.103],.052,.052,.056,face)
  m.ring(brass,[0,rail,-s*.126],.048,.007,flat)
}

// Preserve the thickness of the plush cord as it swings. The same
// vertices are reused when a player rewinds or changes speed.
function cord(m:Clay){
  const shell=new CylinderGeometry(.045,.045,1,14,40,true)
  m.stamp(shell,'#e0072d')
  shell.dispose()
}

function drape(g:BufferGeometry,sag:number,x:number,length:number,size:number){
  const p=g.attributes.position
  const ring=.1165*size
  const run=length-2*ring
  for(let j=0;j<=40;j++){
    const u=j/40
    const depth=4*u*(1-u)
    const dy=4*sag*(1-2*u)
    const factor=run/Math.hypot(run,dy)
    const bow=x*.554*depth**1.31
    for(let i=0;i<=14;i++){
      const a=tau*i/14,r=.046
      const h=-r*Math.sin(a)*factor
      p.setXYZ(15*j+i,size*r*Math.cos(a)-bow,size*(rail-depth*sag+h),ring+u*run+size*h*dy/run)
    }
  }
  p.needsUpdate=true
  g.computeVertexNormals()
  g.computeBoundingBox()
  g.computeBoundingSphere()
}

function timepiece(m:Clay){
  m.block('#552039',[0,0,-.056],[.35,.117,.041],.019)
  m.drum(ink,[0,0,-.021],.161,.161,.065,face,36)
  m.drum('#fff7d5',[0,0,.012],.144,.144,.016,face,36)
  for(let i=0;i<12;i++){
    const a=tau*i/12
    const big=i%3===0
    m.block(ink,[.115*Math.sin(a),.115*Math.cos(a),.022],
      [big?.017:.011,big?.036:.019,.007],.002,[0,0,-a])
  }
  m.block(ink,[-.032,.019,.03],[.092,.026,.008],.005,[0,0,-.55])
  m.ball('#c01032',[0,0,.041],.019)
}

export const queueProps:Props={
  lead:root=>{
    const dial=make(root,timepiece,'matte')
    dial.name='Wristwatch'
    make(dial,m=>{
      m.ring(brass,[0,0,.018],.149,.015,flat,36)
      m.drum(gilt,[0,.167,-.01],.02,.02,.028)
    },'metal')
    const minute=make(dial,m=>m.block('#9f001d',[0,.046,.035],[.017,.115,.009],.004))
    return c=>{
      const {t,s}=c
      reveal(dial,watch(t)*1.101)
      if(!dial.visible)return
      dial.position.copy(c.palm(opposite(s)))
      dial.position.z+=.119*dial.scale.x
      dial.rotation.set(-.46,-s*.053,0)
      minute.rotation.z=-.23-.715*ramp(t,tick-.019,tick)-.715*ramp(t,tock-.019,tock)
    }
  },
  partner:root=>{
    const pivot=new Group()
    pivot.matrixAutoUpdate=false
    root.add(pivot)
    const brasswork=new Group()
    pivot.add(brasswork)
    const posts=sides.map(s=>make(brasswork,m=>post(m,s),'metal'))
    for(const post of posts)post.name='Post'
    brasswork.name='Queue posts'
    const rope=make(brasswork,cord,'matte')
    rope.name='Velvet rope'
    return (c,actor)=>{
      const {t,s}=c
      const {x,y,z,sag,size,length}=barrier(t)
      brasswork.visible=size>.005
      if(!brasswork.visible)return
      pivot.matrix.copy(c.root.matrix).invert().multiply(actor.root.matrixWorld)
      pivot.matrixWorldNeedsUpdate=true
      brasswork.position.set(s*(x-(c.plush?stepBack(t):0)),c.floor-c.foot.y+y,aside(t)-z)
      posts[1].position.z=length
      for(const post of posts)reveal(post,size)
      // The swing leaves a bend in the middle until the feet land.
      const swing=ramp(t,.43,.51)*(1-ramp(t,.538,.577))
      drape(rope.geometry,sag,s*x*(1+.445*swing),length,size)
    }
  }
}
