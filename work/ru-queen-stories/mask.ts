import {ExtrudeGeometry,Matrix4,Quaternion,Shape,Vector3,type Group,type Object3D} from 'three'
import {Cameo} from '../../src/art/cameo'
import type {Point} from '../../src/art/sculpt'
import type {Side} from '../choreography/model'
import {accent,arc,beat,ramp,TAU} from '../choreography/motion'
import {gold,make,reveal,ruby,sides,straw,type Builder} from '../props/frame'
import {assembly,shaft,sky} from '../ru-props/helpers'
import {domino} from './wardrobe'
import {coronet,hide,revealFace,salute} from './walks'

// The base of the lorgnette always meets the gloved hand. The top
// pivots on a pin in the outer ring, even as the head turns.
export function maskMount(root:Group){
  const mask=domino(root)
  const rod=make(root,m=>{
    m.drum('#85224d',[0,0,0],.015,.018,1)
    for(const s of sides)m.drum(gold,[0,.409*s,0],.021,.021,.103)
  })
  rod.name='Mask handle'
  const target=new Vector3(),pin=new Vector3(),dir=new Vector3()
  const q=new Quaternion(),turn=new Matrix4()
  function place(face:Matrix4,portrait:boolean,plush:boolean,human:boolean,
    palm:Vector3,s:Side,amount:number,up:number,tilt:number,show=0,bow=0){
    const size=amount*(plush?1.053:human?.822:.84)
    if(portrait)target.set(0,.246,.409)
    else target.set(0,.014,plush?.357:human?.277:.122+.126*tilt)
    target.applyMatrix4(face)
    q.setFromRotationMatrix(turn.extractRotation(face)).normalize()
    mask.position.copy(palm)
    mask.position.x+=s*(.031+.014*show)
    mask.position.y+=(.129+.046*show-.027*bow)*amount
    mask.position.z+=.174
    mask.position.lerp(target,up)
    // Take the long way around the bevel of the photograph.
    mask.position.z+=.181*arc(up)
    mask.rotation.set(-.267-.244*tilt+.189*bow,-s*.119,-s*(.141+.17*show))
    mask.quaternion.slerp(q,up)
    reveal(mask,size)
    pin.set(.167*size*s,-.029*size,0).applyQuaternion(mask.quaternion).add(mask.position)
    shaft(rod,palm,pin,dir,amount)
  }
  return {mask,place}
}

function crown(root:Object3D){
  const cut=new Shape()
  cut.moveTo(-.103,0)
  cut.lineTo(-.15,.157)
  cut.lineTo(-.061,.091)
  cut.lineTo(0,.213)
  cut.lineTo(.061,.091)
  cut.lineTo(.15,.157)
  cut.lineTo(.103,0)
  cut.closePath()
  const plaque=new ExtrudeGeometry(cut,{depth:.018,curveSegments:4,bevelThickness:.005,bevelSize:.005,bevelSegments:1})
  const jewel=make(root,m=>{
    m.drum(gold,[0,.001,0],.045,.046,.014)
    m.stamp(plaque,'#ed9319')
    m.stamp(plaque,gold,[0,.013,.008],[.92,.92,1])
    m.block('#802367',[0,.034,.028],[.215,.028,.026],.009)
    m.block(ruby,[0,.092,.038],[.063,.063,.025],.011,[0,0,.785])
    m.ball(straw,[0,.217,.016],.027)
    for(const s of sides){
      m.ball(straw,[.15*s,.161,.014],.021)
      m.ball(sky,[.081*s,.034,.043],.017)
    }
  },'metal')
  plaque.dispose()
  jewel.name='Secret crown'
  const wire:Point[]=Array.from({length:53},(_,i)=>{
    const a=TAU*3*i/52
    return [.038*Math.sin(a),.122*i/52,.038*Math.cos(a)]
  })
  const spring=make(root,m=>{
    m.drum(gold,[0,0,0],.047,.045,.015)
    m.tube(gold,wire,.009,6,54)
  })
  spring.name='Crown spring'
  return (t:number)=>{
    const pop=ramp(t,revealFace,coronet)
    const bounce=pop+.373*arc(t,.646,.73)-.234*arc(t,.73,.796)+.081*arc(t,.796,.86)
    spring.position.set(0,.024,0)
    reveal(spring,pop)
    spring.scale.y=bounce
    jewel.position.set(0,.024+.122*bounce,0)
    jewel.rotation.z=.176*arc(t,.674,.766)-.081*arc(t,.766,.842)
    reveal(jewel,pop)
  }
}

export const masquerade:Builder=root=>{
  const stage=assembly(root,'Masquerade')
  const {mask,place}=maskMount(stage)
  const announce=crown(mask)
  const basis=new Matrix4(),palm=new Vector3()
  return (c,actor)=>{
    const {t,s}=c
    const amount=beat(t,.086,.172,.865,.946)
    stage.visible=amount>.005
    if(!stage.visible)return
    const face=actor.mask??actor.head
    const print=face.children.find(node=>node instanceof Cameo)
    basis.copy(c.root.matrix).invert().multiply((print??face).matrixWorld)
    c.palm(s,c.human?.039:.049,.019,palm)
    // The raised relief on the carved piece tilts up towards the
    // camera independently of the crown. Clear the rim on high views.
    const tilt=actor.mask?ramp(-actor.mask.rotation.x,.548,1.172):0
    place(basis,!!print,c.plush,c.human,palm,s,amount,hide(t),tilt,accent(t,.521,.711,.921),salute(t))
    announce(t)
  }
}
