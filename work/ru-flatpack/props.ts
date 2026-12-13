import {Group,Matrix4,Vector3} from 'three'
import {halfPi,tau,type Clay,type Point} from '../../src/art/sculpt'
import {accent,arc,beat,ramp} from '../choreography/motion'
import {face,gold,make,reveal,sides,type Props} from '../props/frame'
import {bounce,boxHeight,echo,flatten,fold,grip,handle,mark,peek,pop,shut,stride,thread} from './marks'

// Chunky enamel wings make quarter-turns visible at phone size. The
// continuous brass helix follows a darker central core between the fists.
function fastener(m:Clay){
  const red='#dc1932',edge='#ff6c3b'
  m.drum('#733523',[0,0,.277],.034,.034,.461,face,16)
  m.drum('#ffaf3f',[0,0,.49],.041,.033,.032,face,16)
  m.drum('#9a3c2e',[0,0,.197],.089,.09,.046,face,16)
  m.drum(gold,[0,0,.22],.084,.096,.021,face,16)
  m.drum(red,[0,0,.101],.092,.092,.143,face,6)
  m.drum('#ff5440',[0,0,.044],.096,.098,.032,face,6)
  for(const k of sides){
    m.block(red,[0,k*.118,.148],[.076,.193,.087],.036,[k*.174,0,0])
    m.drum(red,[0,k*.183,.16],.055,.055,.081,face,12)
    m.drum(edge,[0,k*.185,.16],.04,.04,.086,face,12)
    m.drum(gold,[0,k*.185,.16],.022,.022,.091,face,12)
  }
  const helix:Point[]=[]
  for(let i=0;i<=43;i++){
    const a=tau*i/8
    helix.push([.05*Math.sin(a),.05*Math.cos(a),.242+.00546*i])
  }
  m.tube('#ffdf86',helix,.021,6,60)
}

const kraft='#d98c40',dark='#844325',light='#ffcb73',tape='#f43636'
const blue='#122d51',paper='#fff8d5'
const half=.395,depth=.361
const arrow:Point=[0,Math.PI,halfPi]

// Ink is set into the front and back of the carton. No text or textures.
// A little castle and a fat hooked arrow mark the box for return.
function tray(m:Clay){
  m.block(dark,[0,.018,0],[2*depth,.032,2*half],.012)
  m.block('#ab5d32',[0,.036,0],[2*depth-.031,.009,2*half-.031],.004)
  for(const k of sides){
    m.block(kraft,[0,boxHeight/2,half*k],[depth*2,.344,.025],.006)
    m.block(dark,[0,.164,.382*k],[depth*2-.024,.301,.009],.003)
    m.block(kraft,[depth*k,boxHeight/2,0],[.022,.344,2*half+.018],.006)
    m.block(light,[depth*k,.336,0],[.026,.019,2*half+.019],.006)
    m.block(tape,[k*.374,.174,.32],[.009,.338,.071],.003)
    m.block(paper,[k*.375,.175,-.058],[.01,.265,.512],.01)
    const x=k*.381,z=-.18
    m.block(blue,[x,.172,z],[.012,.114,.14],.003)
    for(let i=-1;i<=1;i++)m.block(blue,[x,.241,z+.062*i],[.012,.046,.037],.003)
    m.block(blue,[x,.1,z],[.013,.034,.174],.004)
    m.block(paper,[k*.39,.124,z],[.009,.079,.044],.004)
    m.tube(tape,[[x,.134,-.012],[x,.134,.11],[x,.158,.14],[x,.205,.141],[x,.227,.108],[x,.227,.02]],.021,7,16)
    m.drum(tape,[k*.386,.227,.012],.071,.071,.021,arrow,3)
  }
}

function lid(m:Clay){
  m.block(kraft,[0,half*.5,0],[2*depth+.036,half-.004,.025],.006)
  m.block(light,[0,half-.013,0],[2*depth+.034,.019,.029],.004)
  m.block(tape,[0,.192,.014],[.113,.386,.008],.003)
  m.block('#ff704d',[.031,.192,.018],[.017,.386,.005],.002)
  m.block(dark,[0,.014,0],[2*depth+.029,.024,.036],.006)
  m.block('#c07238',[0,.187,-.012],[2*depth-.017,.319,.009],.004)
}

export const flatpackProps:Props={lead:root=>{
  const stage=new Group(),box=new Group()
  stage.matrixAutoUpdate=false
  root.add(stage)
  stage.add(box)
  const screw=make(stage,fastener)
  screw.name='Wing screw'
  make(box,tray,'matte').name='Returns carton'
  const lids=sides.map(k=>{
    const flap=make(box,lid,'matte')
    flap.position.set(0,boxHeight,k*half)
    flap.name='Carton flap'
    return flap
  })
  const palm=new Vector3(),local=new Matrix4()
  return (c,actor)=>{
    const {t,s}=c
    // Put the apparatus in the upright frame at the foot of the mover.
    // This cancels its lean, stretch and spin but leaves the path intact.
    stage.matrix.copy(c.root.matrix).invert().multiply(actor.root.matrixWorld)
    stage.matrixWorldNeedsUpdate=true
    const q=handle(t)
    const show=beat(t,.139,.205,.884,.93)
    const catchAt=ramp(t,.238,grip)
    local.copy(actor.root.matrixWorld).invert().multiply(c.root.matrix)
    c.palm(s,0,0,palm).applyMatrix4(local)
    const pull=ramp(t,pop,.537)
    const lift=accent(t,.51,.559,.622)
    const doubt=beat(t,.743,.813,.927,.957)
    const reply=accent(t,.819,echo,.917)
    reveal(screw,show)
    screw.position.set(s*q.x,q.y-(c.foot.y-c.floor),q.reach+thread*(1-show)).lerp(palm,catchAt)
    screw.rotation.set(-1.112*pull-.135*lift-.05*doubt+.355*reply,
      -.021*s*pull,s*(q.spin+.298*lift+.84*reply),'YXZ')

    // Both carton doors open upright, then spring back for the
    // customer's last look. The seal flattens under the repairer's weight.
    const up=flatten(t)
    const thump=accent(t,.593,fold,.652)
    const plead=accent(t,.623,peek,.687)
    const down=ramp(t,.663,shut)
    const rebound=.081*arc(t,shut,.731)
    reveal(box,ramp(t,.516,.54))
    box.visible=up>.002
    box.scale.y*=up*bounce(t)
    box.position.set(0,c.floor-c.foot.y,mark*(1-stride(t)))
    lids.forEach((lid,i)=>{
      const k=sides[i]
      const close=i?down:ramp(t,.656,.699)
      lid.rotation.set(.201+.091*thump-.176*plead+rebound-close*(halfPi+.201),k===1?0:Math.PI,0,'YXZ')
    })
  }
}}
