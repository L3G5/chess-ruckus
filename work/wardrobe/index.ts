import { Group } from 'three'
import type { Casting, Wardrobe } from '../../src/art/humans'
import { cast, part } from '../../src/art/sculpt'
import { restPose } from '../choreography/model'
import { cloth, fitting } from './cut'
import { limb } from './limbs'
import { headwear } from './millinery'
import { tailor } from './tailor'

export function wardrobe(person:Casting, skin:string):Wardrobe {
  const body=new Group(), hat=new Group()
  const f=fitting(person)
  const key='dress:'+person.era+person.piece.color+f.role
  const cut=key+Number(person.feminine)
  const polished=f.guard||f.role==='n'||f.role==='q'||f.role==='k'
  const material=f.guard?cloth.polished:polished?cloth.satin:cloth.wool
  body.add(part(cast(cut+skin,m=>tailor(m,f,skin)),material))
  if(!f.modern || f.role!=='p') {
    hat.add(part(cast(key+'hat',m=>headwear(m,f)),polished?cloth.polished:cloth.satin))
  }
  const left=limb(body,f,cut,skin,-1,person.seed), right=limb(body,f,cut,skin,1,person.seed)
  const result:Wardrobe={
    body, hat, handAnchor:side=>side===-1?left.hand:right.hand,
    gesture:pose=>{ left.poseHand(pose.left); right.poseHand(pose.right) },
  }
  result.gesture(restPose())
  return result
}
