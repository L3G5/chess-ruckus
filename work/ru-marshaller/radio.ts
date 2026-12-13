import {Group} from 'three'
import {Cameo} from '../../src/art/cameo'
import {beat} from '../choreography/motion'
import {across,gold,ink,make,reveal,sides,type Builder} from '../props/frame'
import {aviator} from './scarf'

export const pilot:Builder=root=>{
  const scarf=aviator(root)
  const radio=new Group()
  root.add(radio)
  const pads=sides.map(side=>{
    const pad=make(radio,m=>{
      m.drum('#342038',[0,0,0],.111,.111,.076,across,18)
      m.drum(gold,[side*.029,0,0],.103,.103,.05,across,18)
      m.drum('#05283d',[side*.063,0,0],.086,.086,.048,across,18)
      m.drum('#13a5bc',[side*.092,0,0],.069,.069,.024,across,18)
      m.ball('#ffcd61',[side*.102,0,0],[.014,.028,.028])
    })
    pad.name='Pilot headphones'
    return pad
  })
  const boom=make(radio,m=>{
    m.tube(ink,[[0,-.028,0],[.008,-.083,.084],[.002,-.097,.222],[-.016,-.112,.314]],.016)
    m.ball('#183756',[-.016,-.112,.314],[.049,.052,.071],[0,-.41,-.143])
    m.ball('#ff6d32',[-.036,-.109,.377],.018)
  })
  boom.name='Radio boom'
  return (c,actor)=>{
    scarf(c,actor)
    const {t,s}=c
    const on=beat(t,.081,.158,.864,.959)
    // The boom would cross the image. On the carved horse a large
    // angled frame also occupies one ear, so omit the pads there.
    const frame=(actor.mask??actor.head).children.some(m=>m instanceof Cameo)
    radio.visible=on>.005&&(!actor.mask||!frame)
    if(!radio.visible)return
    radio.position.copy(actor.head.position)
    radio.quaternion.copy(actor.head.quaternion)
    radio.scale.copy(actor.head.scale)
    const x=c.plush?.221:c.human?.183:.128
    const y=c.plush?.071:c.human?.052:.126
    const z=c.plush?.023:c.human?-.029:-.025
    for(const [i,side] of sides.entries()){
      pads[i].position.set(side*x,y,z)
      reveal(pads[i],on)
    }
    boom.position.set(s*(x+.066*on),y,z)
    const reach=beat(t,.151,.188,.854,.878)
    boom.scale.set(s*reach,reach,reach*(c.plush?1.219:c.human?.858:1.118))
    boom.visible=!frame&&reach>.005
  }
}
