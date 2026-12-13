import { CylinderGeometry, type Group, type Vector3 } from 'three'
import { halfPi, tau, type Clay } from '../../src/art/sculpt'
import { across, make, sides } from '../props/frame'

const dark='#201931',red='#e8132b',brass='#ffb531',light='#ffe5ad',cork='#d77b34'
const tangerine='#ff6705',lemon='#ffc627'

export function fish(m:Clay){
  // Wide red tail, scalloped fins, protruding eyes on both cheeks.
  for(const s of sides){
    m.ball(red,[.061*s,.081,0],[.056,.103,.029],[0,0,.665*s])
    m.ball(tangerine,[.054*s,.083,.016],[.041,.095,.024],[0,0,.665*s])
    m.ball(tangerine,[.054*s,.083,-.016],[.041,.095,.024],[0,0,.665*s])
  }
  m.ball(red,[-.104,.24,0],[.058,.146,.036],[0,0,.473])
  m.lathe(lemon,[[0,.088],[.038,.099],[.05,.142],[.091,.202],[.13,.271],[.137,.314],
    [.128,.364],[.098,.402],[.064,.427],[0,.431]],undefined,undefined,24,[1,1,.81])
  m.ball(tangerine,[-.073,.307,0],[.072,.093,.096])
  for(const s of sides){
    m.ball(tangerine,[0,.217,s*.08],[.045,.082,.031],[0,0,-.593])
    m.ball('#fff3a8',[.066,.282,s*.091],[.033,.016,.007])
    m.ball('#fffef0',[.028,.355,s*.093],[.058,.058,.033])
    m.ball(dark,[.038,.364,s*.114],[.034,.034,.019])
    m.ball('#ffffff',[.047,.376,s*.132],.009)
  }
  m.ring(red,[.017,.428,0],.048,.019)
  m.drum(dark,[.017,.427,0],.038,.029,.014)
}

export function float(m:Clay){
  m.lathe('#fffced',[[0,-.106],[.056,-.094],[.091,-.06],[.107,-.022],[.108,.003]])
  m.lathe(red,[[.108,.002],[.105,.034],[.084,.072],[.053,.094],[.037,.099],[.033,.123],[0,.128]])
  m.drum(dark,[0,.161,0],.017,.017,.083)
  m.ball(red,[0,.206,0],.032)
  m.drum(dark,[0,-.004,0],.11,.11,.024)
  m.ring(light,[0,.018,0],.108,.005)
  m.drum(dark,[0,-.116,0],.025,.019,.036)
}

export function handle(m:Clay){
  m.lathe(cork,[[0,-.031],[.036,-.025],[.043,.121],[.036,.165],[0,.165]])
  for(const h of [.087,.112,.139])m.ring(dark,[0,h,0],.048,.008)
  m.ring(brass,[0,.16,0],.039,.009)
  m.block(dark,[0,.124,.071],[.059,.064,.134],.018)
}

export function spool(m:Clay){
  m.drum(dark,[0,0,0],.116,.116,.128,across)
  for(const s of sides){
    m.drum(red,[s*.065,0,0],.139,.139,.032,across)
    m.drum(dark,[s*.082,0,0],.094,.094,.011,across)
    m.drum(brass,[s*.09,0,0],.046,.046,.029,across)
    for(let i=0;i<8;i++){
      const a=tau*i/8
      m.ball(brass,[s*.088,.111*Math.cos(a),.111*Math.sin(a)],.011)
    }
  }
  for(let i=0;i<8;i++)m.ring(light,[-.049+i*.014,0,0],.117,.007,[0,halfPi,0])
}

export function winder(m:Clay){
  for(const s of sides){
    m.block(brass,[.099*s,0,.037],[.026,.035,.106],.008)
    m.drum(dark,[s*.129,0,.083],.022,.022,.074,across)
    m.ball(brass,[s*.162,0,.083],[.032,.028,.028])
  }
}

// Store a tapered rod and a cord in one indexed buffer each. The
// circular rows follow the current cubic, in coordinates of the cast.
export function flex(parent:Group,line=false){
  const count=line?24:64
  const ring=10
  const mesh=make(parent,m=>{
    const section=new CylinderGeometry(1,1,1,ring,count,true)
    m.stamp(section,line?'#ffedaa':'#d71e30')
    section.dispose()
  },'matte')
  const g=mesh.geometry,p=g.attributes.position,color=g.attributes.color
  const marked=(u:number)=>u%16<2||u>=count-2
  if(!line)for(let i=0;i<=count;i++)for(let j=0;j<=ring;j++){
    if(marked(i))color.setXYZ(i*(ring+1)+j,.05,.015,.02)
    if(i%16===1||i===count-2)color.setXYZ(i*(ring+1)+j,1,.6,.04)
  }
  mesh.name=line?'Fishing line':'Fishing rod'
  return (a:Vector3,b:Vector3,c:Vector3,d:Vector3,size:number)=>{
    for(let i=0;i<=count;i++){
      const t=i/count,u=1-t
      const x=u*u*u*a.x+3*t*u*u*b.x+3*t*t*u*c.x+t*t*t*d.x
      const y=u*u*u*a.y+3*t*u*u*b.y+3*t*t*u*c.y+t*t*t*d.y
      const z=u*u*u*a.z+3*t*u*u*b.z+3*t*t*u*c.z+t*t*t*d.z
      const dy=u*u*(b.y-a.y)+2*t*u*(c.y-b.y)+t*t*(d.y-c.y)
      const dz=u*u*(b.z-a.z)+2*t*u*(c.z-b.z)+t*t*(d.z-c.z)
      const h=Math.hypot(dy,dz)||1
      const r=size*(line?.013:.036-.016*t+(marked(i)?.006:0))
      for(let j=0;j<=ring;j++){
        const w=tau*j/ring
        const span=r*Math.cos(w)/h
        p.setXYZ(i*(ring+1)+j,x+r*Math.sin(w),y+dz*span,z-dy*span)
      }
    }
    p.needsUpdate=true
    g.computeVertexNormals()
    g.computeBoundingSphere()
    g.computeBoundingBox()
  }
}
