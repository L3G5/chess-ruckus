import { Group, Matrix4, Vector3 } from 'three'
import { halfPi, tau } from '../../src/art/sculpt'
import { accent, beat, phase, ramp, wave } from '../choreography/motion'
import { bronze, gold, ink, make, reveal, silk, type Builder } from '../props/frame'
import { answer, buff, hoop, listen } from './acting'

const red='#e60825'

export const earTrumpet:Builder=root=>{
  const hook=make(root,m=>{
    m.tube(gold,[[0,0,0],[-.012,.051,0],[-.064,.079,0],[-.145,.073,0],[-.3,0,0]],.027)
    m.drum(ink,[-.295,.003,0],.044,.057,.042,[0,0,halfPi+.325])
    m.ball(bronze,[0,0,0],.052)
    m.ring(gold,[0,0,0],.051,.01)
  })
  hook.name='Receiver'
  const upright=new Group()
  upright.matrixAutoUpdate=false
  root.add(upright)
  const neck=make(upright,m=>{
    m.drum(bronze,[0,-.5,0],.026,.04,1)
    m.drum(gold,[0,-.302,0],.037,.039,.32)
    m.drum(ink,[0,-.511,0],.041,.039,.09)
    m.drum(gold,[0,-.76,0],.047,.05,.43)
  })
  neck.name='Slide'
  const bell=make(upright,m=>{
    m.lathe(red,[[.203,.013],[.212,.025],[.193,.053],[.124,.092],[.083,.144],[.056,.206],[.05,.248],[.034,.248]])
    m.lathe('#cf1523',[[.04,.218],[.061,.143],[.094,.088],[.163,.033],[.203,.014]])
    m.drum(ink,[0,.111,0],.081,.077,.014)
    m.lathe(ink,[[.177,.016],[.181,0],[.208,0],[.219,.014],[.215,.024],[.196,.033]])
    m.ring(gold,[0,.024,0],.191,.018)
    m.ring(silk,[0,.039,0],.198,.011)
    m.ring(gold,[0,.19,0],.063,.011)
    m.drum(ink,[0,.232,0],.058,.055,.041)
    m.ring(gold,[0,.25,0],.056,.009)
  })
  bell.name='Bell'
  const inverse=new Matrix4(),pose=new Matrix4()
  const palm=new Vector3(),across=new Vector3()
  const tip=new Vector3(),away=new Vector3()
  return (c,actor)=>{
    const {s,t}=c
    const size=beat(t,.071,.165,.851,.949)
    reveal(hook,size)
    upright.visible=hook.visible
    if(!hook.visible)return
    // Seat the rubber cup on the ear or the reporter's headphones.
    c.palm(s,.009,.022,palm)
    const ear=c.plush?.254:c.style==='modern'?.217:c.human?.154:.182
    tip.set(s*ear,c.human?-.01:c.plush?0:-.043,-.005).applyMatrix4(actor.head.matrixWorld)
      .applyMatrix4(inverse.copy(root.matrix).invert()).sub(palm)
    hook.position.copy(palm)
    hook.scale.x*=s*tip.length()/.314
    hook.quaternion.setFromUnitVectors(away.set(-s,0,0),tip.normalize())
    palm.applyMatrix4(root.matrix)
    across.setFromMatrixColumn(root.matrix,0)
    const yaw=Math.atan2(-across.z,across.x)
    const drop=listen(t)
    const recoil=answer(t)
    const open=beat(t,.056,.19,.293,.483)
    const tilt=1.997*open+.643*(1-drop)+1.315*recoil
    // Work in world space so the bell sits flat when the bishop leans.
    const reach=palm.y-c.floor
    // Telescope before swivelling back up. Even a knight on the next
    // diagonal square has to clear the return sweep of the bell.
    const fold=beat(t,.281,.355,.426,.471)+beat(t,.742,.771,.835,.913)
    const extend=drop*beat(t,.418,.491,.742,.766)
    const length=(.398-.111*fold)*size*(1-extend)+(reach-.001)*extend
    const narrow=c.plush?beat(t,.097,.19,.409,.497)+beat(t,.55,.61,.65,.705)+beat(t,.732,.777,.892,.94):0
    const brim=(.98+.158*recoil-(.41*recoil+.198)*narrow)*size
    const extra=Math.max(0,length*Math.cos(tilt)+.224*brim*Math.sin(tilt)-reach+.001)
    const span=length-extra
    pose.makeRotationY(yaw).multiply(inverse.makeRotationZ(s*tilt)).setPosition(palm)
    upright.matrix.multiplyMatrices(inverse.copy(root.matrix).invert(),pose)
    upright.matrixWorldNeedsUpdate=true
    neck.scale.set(size,span-.204*brim,size)
    bell.position.y=-span
    bell.scale.setScalar(brim)
  }
}

export const halo:Builder=root=>{
  const ring=make(root,m=>{
    m.ring(ink,[0,0,0],.256,.018,undefined,40)
    m.ring(ink,[0,0,0],.193,.016,undefined,40)
    m.ring('#f49d00',[0,0,0],.223,.039,undefined,40)
    m.ring('#ffdc32',[0,.011,0],.224,.034,undefined,40)
    m.ring(silk,[0,.039,0],.224,.008,undefined,40)
    for(const [z,color] of [[.213,ink],[.236,red]] as const){
      const w=color===ink?1.11:1
      m.ball(color,[0,color===ink?0:.009,z],[.118*w,.068*w,.068*w])
    }
    m.ball('#ff7896',[-.019,.067,.25],[.046,.013,.019])
  })
  ring.name='Halo'
  const cloth=make(root,m=>{
    m.ball('#1073bc',[0,0,0],[.078,.067,.093])
    for(let i=-1;i<2;i++){
      m.ball('#39ddef',[i*.042,-.01,.052],[.032,.089+i*.017,.043],[.31,0,i*.146])
      m.ball(silk,[i*.043,-.064-i*.01,.054],[.023,.016,.017])
    }
  })
  cloth.name='Cloth'
  const flash=make(root,m=>{
    for(let i=0;i<4;i++){
      const a=i*halfPi
      m.drum(silk,[Math.sin(a)*.056,Math.cos(a)*.056,0],.001,.036,.13,[0,0,-a],6)
    }
  })
  flash.name='Gleam'
  const palm=new Vector3()
  return c=>{
    const {s,t}=c
    const size=beat(t,.077,.172,.837,.925)
    const snug=c.plush?beat(t,.075,.165,.889,.938):0
    const fall=phase(t,.427,.58)**2
    const orbit=hoop(t)
    const bob=wave(orbit)
    const out=wave(orbit,1,.25)
    const polish=buff(t)
    const shine=accent(t,.349,.421,.523)
    c.palm(s,0,.014,palm)
    reveal(ring,size*(1-.103*snug-.055*fall-.064*snug*fall))
    // The finger touches the inner rim as the red stone describes a
    // circle. Stand the hoop steeper beside the Festival bishop's collar.
    const tip=.525+.192*fall+.424*snug+.061*snug*fall+.125*snug*beat(t,.714,.773,.867,.94)+.06*bob
    const dx=(.149-.02*snug)*out,dr=(.149-.014*snug)*bob
    ring.position.set(palm.x+s*size*(.213*(1-fall)+dx*fall),
      palm.y+.044-dr*Math.sin(tip)*fall,palm.z*(1-fall)*(1-.95*snug)+dr*Math.cos(tip)*fall)
    ring.rotation.set(tip,s*(.587*polish-orbit*tau),s*(.173*polish-.217*out*fall),'ZXY')
    reveal(cloth,beat(t,.074,.166,.412,.49))
    cloth.position.copy(palm)
    cloth.position.x+=s*.011
    cloth.position.y+=.042
    cloth.rotation.z=s*(.281+.91*polish)
    reveal(flash,shine)
    flash.rotation.set(-.535,0,.14+shine*.48)
    flash.position.copy(ring.position)
    flash.position.x+=s*.173
    flash.position.z+=.11
  }
}
