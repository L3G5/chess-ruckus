import {Color,IcosahedronGeometry,OctahedronGeometry,PlaneGeometry} from 'three'
import {halfPi,type Clay,type Point} from '../../src/art/sculpt'
import {random} from '../choreography/motion'
import {face,flat,gold,sides} from '../props/frame'

const wool='#f22238',shade='#9b1136',rib='#ff4654'
export function mitten(m:Clay) {
  m.block(shade,[0,0,.024],[.214,.26,.297],.088)
  m.block(wool,[0,.013,.026],[.222,.257,.294],.084)
  for(let i=0;i<4;i++){
    const y=.1-.067*i,z=.158-i*i*.006
    m.ball(shade,[0,y-.01,z],[.104,.05,.084])
    m.ball(i%2?rib:'#ff3944',[0,y,z+.007],[.108,.048,.084])
  }
  m.drum('#33192f',[0,0,-.101],.132,.13,.094,face)
  m.drum('#e5891e',[0,0,-.094],.137,.136,.069,face)
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8
    m.ball(gold,[Math.sin(a)*.123,Math.cos(a)*.123,-.097],[.022,.022,.038])
  }
  m.ring(shade,[0,0,-.061],.127,.014,flat)
  m.ring('#fff1c9',[0,0,-.129],.128,.012,flat)
}

const profile:[number,number][]=[[0,-.19],[.74,-.16],[1,-.067],[1.11,.155],[.967,.376],[.953,.641],
  [.937,.76],[.86,.851],[.71,.922],[.532,.96],[.33,.987],[.06,1],[0,1]]

export function elastic(m:Clay) {
  m.lathe(wool,profile)
  for(const side of sides){
    for(let i=0;i<4;i++){
      const y=.168+i*.166,r=i===0?1.08:.932
      m.ball('#ff6573',[side*r,y,.178],[.038,.041,.085],[1.02,0,0])
    }
  }
}

export const dressing=.661

// Curve the perforated tape over the same profile as the thumb. The
// two strips cross above the knuckle, just below its rounded end.
export function bandage(m:Clay) {
  for(const side of sides)for(const k of sides){
    const spot=(x:number,y:number,offset=0):Point=>{
      const h=.189*k*x+.101*y
      const angle=-1.09*x+.223*k*y
      const i=profile.findIndex(([,v])=>v>=dressing+h)
      const [inner,lo]=profile[i-1],[outer,hi]=profile[i]
      const r=inner+(outer-inner)*(dressing+h-lo)/(hi-lo)+.055+.025*k+offset
      return [side*r*Math.cos(angle),h,side*r*Math.sin(angle)]
    }
    const strip=new PlaneGeometry(2,2,20,6)
    const v=strip.attributes.position
    for(let i=0;i<v.count;i++){
      const x=v.getX(i),y=v.getY(i)
      v.setXYZ(i,...spot(x*(1-.081*y**4),y*(1-.095*x**10)))
    }
    strip.computeVertexNormals()
    m.stamp(strip,k>0?'#fff8d8':'#ffd698')
    strip.dispose()
    for(const x of [-.634,.634])m.ball('#aa6d31',spot(x,0,.013),[.069,.022,.069])
  }
}

export function lump(m:Clay) {
  const ice=new Color(1.37,1.51,1.58), light=new Color(2.1,2.25,2.33)
  const crumb=new IcosahedronGeometry(1)
  m.block(ice,[0,0,0],[.278,.266,.276],.023)
  // Coarse grains in the mould, down to the chipped corners.
  for(let i=0;i<187;i++){
    const axis=i%3
    const at:Point=[0,0,0]
    at[axis]=(i%2?1:-1)*(axis===1?.13:.136)
    at[(axis+1)%3]=(random(i,3)-.5)*.245
    at[(axis+2)%3]=(random(i,4)-.5)*.245
    const r=.005+random(i,6)*.011
    m.stamp(crumb,i%5===1?light:i%5<4?ice:'#b6cee5',at,[r,r*.76,r],[i,2*i,.9*i])
  }
  crumb.dispose()
}

export function glint(m:Clay) {
  const crystal=new OctahedronGeometry(1), pearl=new Color(4,3.8,2.5)
  for(const a of [0,halfPi])m.stamp(crystal,pearl,[0,0,0],[.022,.107,.018],[a,0,0])
  m.stamp(crystal,pearl,[0,0,0],[.081,.019,.019])
  crystal.dispose()
}
