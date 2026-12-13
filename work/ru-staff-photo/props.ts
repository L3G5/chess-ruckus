import {Euler,Group,Matrix4,Quaternion,Vector3} from 'three'
import {accent,arc,beat,opposite,phase,ramp,wave} from '../choreography/motion'
import {make,reveal,sides,type Props} from '../props/frame'
import {barrel,bird,body,dish,flare,lens,pleats,spring,wing} from './camera'
import {birdie,catchFoot,catchPrint,focus,gone,land,lensZ,offsetY,offsetZ,palmZ,print,proud,snap} from './index'
import {picture} from './print'

// Both pieces of equipment are carried by the pawn. In particular the
// print must survive a rewind to a time after the queen's disappearance.
export const staffPhotoProps:Props={
  lead:root=>{
    const rack=new Group()
    rack.matrixAutoUpdate=false
    root.add(rack)
    const box=make(rack,body)
    const cloth=make(box,pleats,'matte'),glass=make(box,lens)
    const bulb=make(box,dish),flash=make(bulb,flare,'matte')
    const chick=make(box,bird),coil=make(box,spring)
    const wings=sides.map(()=>make(chick,wing))
    const prints=[make(rack,m=>picture(m,true),'matte'),make(rack,m=>picture(m,false),'matte')]
    box.name='Camera body'
    cloth.name='Red bellows'
    glass.name='Brass lens'
    bulb.name='Reflector'
    flash.name='Shutter flash'
    flash.castShadow=false
    chick.name='Canary'
    coil.name='Canary spring'
    for(const wing of wings)wing.name='Canary wing'
    for(const [i,card] of prints.entries())card.name=i?'Print white queen':'Print black queen'
    const euler=new Euler(0,0,0,'YXZ'),turn=new Quaternion(),frame=new Matrix4()
    const point=new Vector3(),margin=new Vector3()
    return (c,actor)=>{
      const {t,s}=c
      const scale=beat(t,.077,.174,.628,.675)
      // The card finishes enlarging as the pawn comes down. This keeps
      // its top corners inside the close-up at the top of the leap.
      const paper=beat(t,.629,.726,.91,.96)*(.823+.177*ramp(t,.739,land))
      rack.visible=scale>.005||paper>.005
      if(!rack.visible)return
      // Cancel the actor's stretching. Track both articulated palms
      // without changing the proportions of the camera and the print.
      rack.matrix.copy(c.root.matrix).invert()
      rack.matrixWorldNeedsUpdate=true
      frame.extractRotation(c.root.matrix)
      turn.setFromRotationMatrix(frame)
      const extend=beat(t,.159,focus,.234,.312)
      const expose=beat(t,.278,.412,.51,.535)
      const snatch=beat(t,.506,.555,gone,.657)
      const intake=accent(t,.551,catchFoot,.647)
      const press=accent(t,.475,snap,.538)
      const chirp=beat(t,.247,.296,.433,.525)
      const flaps=wave(phase(t,.243,.416),2)*chirp
      const duck=ramp(t,.52,.611)
      const height=beat(t,.139,.246,.326,.449)
      reveal(box,scale)
      box.position.copy(c.between(0,0)).applyMatrix4(c.root.matrix)
      box.quaternion.copy(turn)
      box.rotateX(-.309*height-.246*expose+.079*press)
      box.position.add(point.set(0,offsetY,offsetZ).applyQuaternion(box.quaternion).multiplyScalar(scale))
      const rest=.085
      const unfolded=lensZ-(palmZ+offsetZ)-rest-barrel
      const length=.019+unfolded*(1.133*extend+1.163*expose+snatch)-.019*snatch
      cloth.position.set(0,0,rest)
      cloth.scale.z=length
      glass.position.set(0,0,rest+length)
      glass.scale.set(1+.238*intake,1+.238*intake,1)
      bulb.position.set(.104*s,.337,.002)
      bulb.rotation.set(-.242,s*1.083,0,'YXZ')
      flash.position.set(0,0,.097)
      reveal(flash,accent(t,.477,snap,.541))
      flash.rotation.z=.147*wave(phase(t,.477,.541))
      reveal(chick,beat(t,.184,.247,.529,.613))
      chick.position.set(-s*.078,.248+.097*chirp+.023*flaps-.056*duck,.142+.055*chirp)
      chick.rotation.set(-.562*accent(t,.23,birdie,.407)+.38*press,.305*s,-.124*s)
      coil.visible=chick.visible
      coil.position.set(chick.position.x,.12,.105)
      point.copy(chick.position).sub(coil.position)
      point.y-=.068*chick.scale.y
      coil.scale.set(chick.scale.x,point.length()/.16,chick.scale.z)
      coil.quaternion.setFromUnitVectors(coil.up,point.normalize())
      for(const [i,h] of sides.entries()){
        const limb=wings[i]
        limb.position.set(.064*h,.005,.023)
        limb.rotation.set(.269+.443*chirp+.747*flaps,-h*.376,h*.193)
      }
      // The exposed card leaves the slot, flicks around its bottom edge
      // and lands between the fingers. Keep the front towards the viewer.
      const take=ramp(t,print,catchPrint)
      const show=accent(t,.801,proud,.944)
      const hand=opposite(s)
      for(const [i,card] of prints.entries()){
        reveal(card,i===(actor.piece.color==='w'?0:1)?paper:0)
        if(!card.visible)continue
        const facing=c.facing??actor.root.rotation.y
        card.quaternion.setFromEuler(euler.set(-.367,facing,s*(-.298+.138*show+.49*arc(t,print,catchPrint)),'YXZ'))
        card.position.set(0,-.116,.125+.139*arc(t,.642,.713)).applyQuaternion(box.quaternion).add(box.position)
        point.copy(c.palm(hand)).applyMatrix4(c.root.matrix)
        point.add(margin.set(.124*hand,.015,.002).multiplyScalar(paper).applyQuaternion(card.quaternion))
        card.position.lerp(point,take)
        card.position.y+=.211*arc(t,.629,catchPrint)
      }
    }
  }
}
