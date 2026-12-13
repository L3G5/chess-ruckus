import { Float32BufferAttribute, Group, Mesh, type BufferGeometry } from 'three'
import type { Casting, Portrait } from '../../src/art/humans'
import { complexion } from '../ru-materials/finish'
import type { Face } from '../choreography/model'
import { expression, jawAmount } from './expression'
import { likeness } from './likeness'
import { sculpt } from './sculpt'
import { ease, Surface } from './surface'
import { hairstyle } from './hair'

const molds=new Map<string,BufferGeometry>()

function articulateJaw(g:BufferGeometry) {
  // Lower and retract the chin, carrying the lower beard with it. Attenuation
  // toward the ears keeps the attachments of the jaw and hair stationary.
  const pos=g.attributes.position
  const open=new Float32BufferAttribute(new Float32Array(pos.count*3),3)
  for(let i=0;i<pos.count;i++) {
    const y=pos.getY(i), z=pos.getZ(i)
    const weight=ease((-y-.087)/.047)*ease((z+.055)/.173)*ease((.12-Math.abs(pos.getX(i)))/.04)
    open.setXYZ(i,0,-weight*(z+.03)*.091,weight*(y+.032)*.064)
  }
  g.morphTargetsRelative=true
  g.morphAttributes.position=[open]
}

export function portrait(person:Casting):Portrait {
  const h=likeness(person), root=new Group()
  const key=[person.era,person.piece.role,!!person.piece.promoted,person.feminine,person.seed].join('/')
  let shape=molds.get(key)
  if(!shape) {
    const skull=new Surface()
    sculpt(skull,h)
    hairstyle(skull,h)
    shape=skull.bake()
    articulateJaw(shape)
    molds.set(key,shape)
  }
  const finish=complexion[person.era]
  const features=new Surface()
  let lastFace:Face='neutral', lastBlink=0, lastX=0, lastY=0
  const face=new Mesh(expression(features,h,lastFace,lastBlink),finish)
  const head=new Mesh(shape,finish)
  head.castShadow=true
  root.add(head,face)
  return {
    root,skin:h.skin,
    mask(covered){
      face.visible=!covered
      // The portrait replaces the brows, eyes and lips. Keep the original
      // ears and hair behind the setting, with room at the bridge.
      head.scale.z=covered ? .924 : 1
      head.position.z=covered?-.006:0
      head.morphTargetInfluences![0]=covered?0:jawAmount(lastFace)
    },
    express(face,blink,x=0,y=0) {
      if(face===lastFace && blink===lastBlink && x===lastX && y===lastY)return
      expression(features,h,face,blink,x,y)
      lastX=x
      lastY=y
      head.morphTargetInfluences![0]=jawAmount(face)
      lastFace=face
      lastBlink=blink
    },
    dispose() { features.geometry.dispose() },
  }
}
