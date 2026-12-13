import { Group } from 'three'
import type { Casting, Wardrobe } from '../../src/art/humans'
import { garment } from '../ru-materials/finish'
import { restPose } from '../choreography/model'
import { fitting } from './cut'
import { limb } from './limbs'
import { shoulders } from '../atelier-fit/shoulder'
import { headwear } from '../atelier-headwear'
import { modernTailor } from '../atelier-modern'
import { medievalTailor } from '../atelier-medieval'

export function wardrobe(person:Casting, skin:string):Wardrobe {
  const body=new Group(), hat=new Group()
  const f=fitting(person)
  const key='dress:'+person.era+person.piece.color+f.role
  const cut=key+Number(person.feminine)
  const tailor=f.modern?modernTailor:medievalTailor
  const jacket=garment(f,cut+skin,'torso',m=>tailor(m,f,skin))
  const reach=shoulders(jacket,f)
  body.add(jacket)
  if(!f.modern || f.role!=='p') {
    hat.add(garment(f,key+'hat','hat',m=>headwear(m,f)))
  }
  const left=limb(body,f,cut,skin,-1,person.seed,reach), right=limb(body,f,cut,skin,1,person.seed,reach)
  const result:Wardrobe={
    body, hat, handAnchor:side=>side===-1?left.hand:right.hand,
    gesture:pose=>{ left.poseHand(pose.left); right.poseHand(pose.right) },
  }
  result.gesture(restPose())
  return result
}
