import {Mesh,Vector3} from 'three'
import type {Figure} from '../../src/art/carved'
import {accent, beat, ramp} from '../choreography/motion'
import {bronze,flat,gold,ink,make,reveal,straw,type Props,type PropFrame} from '../props/frame'
import {grip,peel,press,drop} from './marks'

const cast=new WeakMap<PropFrame,Figure>()
const violet='#522498', blue='#361a6b', paper='#fff6d6'
const rim=.156

// Measure the hat directly under the round ink pad. The height differs
// even between two modern pawns with different hair. Work in world
// coordinates so that a portrait or a rotating camera causes no slide.
function surface(actor:Figure,at:Vector3,disk:boolean){
  let h=disk?-Infinity:actor.head.matrixWorld.elements[13]
  actor.head.traverseVisible(m=>{
    if(!(m instanceof Mesh))return
    const v=m.geometry.attributes.position.array
    const a=m.matrixWorld.elements
    for(let i=0;i<v.length;i+=3){
      const x=v[i],y=v[i+1],z=v[i+2]
      const top=a[1]*x+a[5]*y+a[9]*z+a[13]
      if(top<=h)continue
      if(disk) {
        const u=a[0]*x+a[4]*y+a[8]*z+a[12]-at.x
        const w=a[2]*x+a[6]*y+a[10]*z+a[14]-at.z
        if(u*u+w*w>rim*rim)continue
      }
      h=top
    }
  })
  return h
}

export const timecardProps:Props={
  partner:()=> (c,actor)=>{cast.set(c,actor)},
  shared:root=>{
    const seal=make(root,m=>{
      m.lathe('#9d4220',[[0,.055],[.158,.055],[.163,.063],[.159,.089],[.143,.095],
        [.094,.096],[.064,.102],[.041,.119],[.038,.211],[.045,.248],
        [.064,.263],[.088,.281],[.097,.31],[.095,.33],[.076,.351],[.04,.366],[0,.369]])
    },'wood')
    seal.name='Clocking stamp'
    make(seal,m=>{
      m.ring(gold,[0,.267,0],.067,.008)
      m.ring(gold,[0,.111,0],.053,.008)
      m.ring(bronze,[0,.091,0],.151,.007)
      m.ring(straw,[0,.06,0],.162,.008)
      m.drum(gold,[0,.362,0],.044,.054,.018)
    },'metal')
    make(seal,m=>{
      m.drum(ink,[0,.043,0],.159,.157,.029)
      m.drum(violet,[0,.014,0],rim,rim-.002,.028)
      m.drum(violet,[0,.373,0],.042,.043,.01)
    })
    const pass=make(root,m=>{
      m.drum(paper,[0,0,0],.149,.149,.012,[Math.PI/2,0,0])
      m.ring(violet,[0,0,.006],.133,.013,flat,32)
      m.block(blue,[-.051,-.027,.009],[.1,.033,.01],.005,[0,0,-.82])
      m.block(blue,[.031,.002,.009],[.173,.033,.01],.005,[0,0,.926])
    },'matte')
    pass.name='Fresh impression'
    const forward=new Vector3(),near=new Vector3(),line=new Vector3()
    return (a,b)=>{
      const {s,t}=a
      const power=beat(t,.094,.178,.69,.746)
      const size=beat(t,.591,.617,.694,.748)
      reveal(seal,power)
      reveal(pass,size)
      if(!seal.visible&&!pass.visible)return
      forward.subVectors(b.foot,a.foot)
      forward.y=0
      forward.normalize()
      near.set(forward.z,0,-forward.x)
      const yaw=Math.atan2(forward.x,forward.z)
      const stop=beat(t,.36,.45,peel,.681)
      const actor=cast.get(b)!
      if(seal.visible){
        seal.position.copy(a.palm(s)).applyMatrix4(a.root.matrix)
        seal.rotation.set(-.43*beat(t,.077,.144,.329,.417)-.26*ramp(t,.628,.697),yaw,
          s*(-.189*accent(t,.12,.22,.34)-.141*accent(t,.642,.686,.764)),'YXZ')
        const reach=.1+.076*(1-power)
        seal.position.addScaledVector(forward,reach).addScaledVector(near,-s*(a.human?.084:.095))
        seal.position.add(line.set(0,-grip*power,0).applyQuaternion(seal.quaternion))
        const pin=beat(t,.436,press,peel,.618)
        if(stop>0){
          const contact=surface(actor,seal.position,true)
          if(Number.isFinite(contact)){
            const y=contact+.004
            seal.position.y=Math.max(y,seal.position.y*(1-pin)+pin*y)
          }
        }
      }
      if(pass.visible){
        // The proof of admission stays with its owner. The corner peels
        // up as the handle lets go, showing a mark on the pawn itself.
        const flip=ramp(t,.629,.665)
        const spin=ramp(t,drop,.75)
        pass.position.copy(b.head)
        pass.position.y=surface(actor,b.head,false)+.019+.154*flip*size
        pass.rotation.set(-Math.PI*.5+1.18*flip,a.facing??0,-.143*flip+.128*accent(t,.629,.66,.689)+spin*Math.PI*.61,'YXZ')
      }
    }
  }
}
