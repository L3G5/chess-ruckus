import type { shoulders } from '../atelier-fit/shoulder'
import { fingers, type HandPose } from '../ru-palms/fingers'
import { seam, cuts } from '../atelier-fit/flex'
import { crease } from '../ru-tailoring/fit'
import { type BufferGeometry, Group, MathUtils, Quaternion, Vector3 } from 'three'
import { cast, type Clay, part, type Point } from '../../src/art/sculpt'
import { complexion, garment } from '../ru-materials/finish'
import type { Glove, Role, Side } from '../choreography/model'
import { type Fit, shape } from './cut'

const down = new Vector3(0,-1,0)
const up = new Vector3(0,1,0)
const forward = new Vector3(0,0,1)

function sleeve(m:Clay, f:Fit) {
  const { c, modern, role, guard, feminine }=f
  const narrow=feminine && role!=='r'
  const puff=!modern && role==='q'
  const tone=guard? c.steel : !modern && role==='k'?c.velvet : c.coat
  const radius=narrow?.068:.084
  const elbow=narrow?.055:.064
  // Local +Y follows the humerus from shoulder to elbow.
  shape(m,tone,[
    [-.063,.002],[-.052,radius*.54],[-.031,radius*.854],[-.002,radius*.979],
    [.041,radius*1.004],[.101,radius*.94],[.128,radius*.966],
    [.143,radius*.927],[.155,radius*.857],[.169,radius*.885],
    [.182,elbow*1.024],[.195,elbow*1.018],[.216,elbow*1.013],[.23,elbow],
  ],cuts,...crease(f,false))
  if(guard) {
    const r=role==='r'?.112:.098
    const plate=(y:number,s:number)=>shape(m,c.armor,[
      [y-.081,.01],[y-.078,.047],[y-.059,r*s*.77],[y-.031,r*s*.95],
      [y+.012,r*s],[y+.039,r*s*.98],[y+.052,r*s*.93],[y+.053,r*s*.72],
    ],12)
    plate(.043,.91)
    plate(.005,1)
    for(const [y,s] of [[.052,.941],[.094,.86]]) {
      shape(m,c.gold,[[y-.008,r*s],[y-.005,r*s+.002],[y,r*s+.002],[y+.002,r*s-.005]],12)
    }
  } else if(puff) {
    shape(m,c.silk,[[-.069,.009],[-.062,.048],[-.048,.085],[-.016,.107],
      [.026,.109],[.068,.096],[.094,.066],[.112,.049]],32,([x,y,z],a)=>{
      const r=1+.098*Math.cos(a*8)
      return [r*x,y,r*z]
    })
    shape(m,c.gold,[[.09,.063],[.094,.074],[.105,.072],[.11,.063]],12)
  } else if(role==='q') {
    // A returned edge hides the underlying sleeve from the side. The
    // gold is a continuous rolled welt pressed around the top of the cap.
    shape(m,c.silk,[[-.08,.014],[-.073,.063],[-.056,.089],[-.045,.093],[-.01,.09],
      [.036,.083],[.051,.079],[.055,.076],[.055,.058]],cuts)
    shape(m,c.gold,[[-.064,.072],[-.058,.09],[-.055,.093],[-.043,.096],[-.041,.093],[-.042,.09]],cuts)
    shape(m,c.gold,[[.039,.081],[.041,.084],[.046,.083],[.048,.078]],cuts)
  } else if(role==='n'||(modern&&role==='r')) {
    const trim=modern?c.color:c.gold
    const start=modern?.055:.018
    const stripe=([x,y,z]:Point):Point=>[x,y,z*1.042]
    shape(m,trim,[[start,radius*.925],[start+.002,radius*1.055],
      [start+.028,radius*1.047],[start+.03,radius*.91]],cuts,stripe)
    shape(m,modern?c.silk:c.shine,[[start+.033,radius*.91],[start+.034,radius*1.033],
      [start+.04,radius*1.028],[start+.041,radius*.91]],cuts,stripe)
  }
}

function forearm(m:Clay, f:Fit) {
  const { c, modern, role, guard, feminine }=f
  const r=feminine && role!=='r'?.055:.064
  const tone=guard?c.steel: !modern && role==='k'?c.velvet:c.coat
  shape(m,tone,[[0,r],[.019,r*1.007],[.04,r*1.052],[.067,r*1.032],
    [.084,r],[.103,r*.974],[.114,r*.922],[.125,r*.957],[.137,r*.905],
    [.148,r*.931],[.159,r*.86],[.204,r*.73],[.212,.012]],cuts,
    ...crease(f,true))
  const trim=role==='k' || role==='b' ? c.silk : c.gold
  const cuff=guard?c.belt : modern ? (role==='p'? c.silk : c.coat) : trim
  if(guard) {
    shape(m,c.armor,[[.04,r],[.041,r*1.15],[.056,r*1.14],[.12,r],[.155,r*.955],[.164,r*.8]],11)
    shape(m,c.gold,[[.039,r*1.16],[.048,r*1.165]],11)
  }
  shape(m,cuff,[[.148,r*.9],[.151,r*1.03],[.162,r],[.196,r*.93],
    [.202,r*.95],[.206,r*.9],[.207,.032]],11)
  shape(m,modern? c.linen : c.gold,[[.196,r*.95],[.2,r*.972],[.21,r*.958],[.213,.028]],11)
  shape(m,modern ? c.linen : c.silk,[[.209,.042],[.222,.042],[.227,.024]],12)
}

// Measurements of the relaxed pose. X increases away from the sternum.
// Change the dominant arm between actors without altering the performance.
type Rest = [palm:Point, elbow:Point, knuckles:Point, twist:number]
function stance(role:Role, lead:boolean, variation:number):Rest {
  const hip:Rest=[[.185,.25,.151],[.349,.303,-.03],[-.72,-.48,.21],-2.13]
  switch(role) {
    case 'p':
      return lead
        ? [[.249,.222+.03*variation,.168],[.243,.268,-.048],[-.46,-.42,.75],-1.46]
        : [[.265,.213,.101],[.262,.283,-.076],[-.16,-.63,.77],-1.47]
    case 'r':
      return lead
        ? [[-.076,.39,.214],[.254,.314,.087],[-.98,-.03,-.23],-2.94]
        : [[-.051,.282,.207],[.25,.263,.092],[-.91,-.05,-.38],-2.94]
    case 'n':
      return lead?[[.143,.37,.169],[.257,.23,.011],[-.22,.91,-.14],-2.31]:hip
    case 'b':
      return [[.065,.347,.211],[.238,.249,.034],[-.093,.968,.11],-1.62]
    case 'q':
      return lead?[[.128,.436,.183],[.266,.262,.043],[-.56,.73,-.28],-2.8]:hip
    case 'k':
      return lead?[[.04,.367,.239],[.26,.278,.029],[-.89,-.19,-.11],-2.65]
        :[[.046,.293,.206],[.261,.257,.024],[-.89,.19,.22],-1.59]
  }
}

export function limb(body:Group, f:Fit, key:string, skin:string, side:Side, seed:number, rise:ReturnType<typeof shoulders>) {
  const { shoulder, reach, role, modern } = f
  const origin=new Vector3(side*reach,shoulder,0)
  const upper=garment(f,key+'upper','upper',m=>sleeve(m,f))
  const lower=garment(f,key+'lower','lower',m=>forearm(m,f))
  const poses:Partial<Record<HandPose,BufferGeometry>>={}
  const handGeometry=(pose:HandPose)=>poses[pose]??=cast('hand:'+skin+side+pose,m=>fingers(m,skin,side,pose))
  const hand=part(handGeometry('relaxed'),modern?complexion.modern:complexion.medieval,false)
  const lead=(seed%2===0)===(side===1)
  const [target,joint,aim,twistRest]=stance(role,lead,(seed%13)/12)
  const mirror=([x,y,z]:Point)=>new Vector3(x*side,y,z)
  const restOffset=mirror(target).sub(mirror([.31,.37,.1]))
  const restElbow=mirror(joint)
  const overhand=new Quaternion().setFromAxisAngle(up,side*.291)
    .multiply(new Quaternion().setFromAxisAngle(new Vector3(1,0,0),1.38))
  const restHand=new Quaternion().setFromUnitVectors(up,mirror(aim).normalize())
    .multiply(new Quaternion().setFromAxisAngle(up,side*twistRest))
  const restScale=role==='r'?.94:.97
  body.add(upper,lower,hand)
  const axis=new Vector3(), elbow=new Vector3(), palm=new Vector3(), wrist=new Vector3()
  const pole=new Vector3(), dir=new Vector3(), bend=new Quaternion()
  const upperLength=shoulder-.197, foreLength=upperLength*.845+.058
  const scale=(f.feminine?.89:role==='r'?1.1:1)*(modern?1:1.015)
  const fit=seam(upper,lower)
  const poseHand=(pose:Glove)=>{
    const {gesture,roll,humanOffset}=pose
    const y=pose.y+(humanOffset?.y??0), z=pose.z+(humanOffset?.z??0)
    const distance=Math.hypot(pose.x,y,z,roll*.19)
    const relax=1-MathUtils.smoothstep(distance,.014,.186)
    const size=scale*pose.scale*(1+(restScale-1)*relax)
    palm.set(.31*side+pose.x,.37+y,.10+z).addScaledVector(restOffset,relax)
    // Keep the sweep of a long cross-body gesture in front of the face.
    const clearance=1-MathUtils.smoothstep(side*palm.x,.05,.25)
    palm.z=Math.max(palm.z,clearance*(.199+.1*MathUtils.smoothstep(palm.y,shoulder,shoulder+.18)))
    if(role==='r'&&!lead){
      // Slip the lower wrist out from under the folded arm before lifting.
      // The arc vanishes both at rest and at the authored hand mark.
      const unfold=4*relax*(1-relax)
      palm.y=MathUtils.lerp(palm.y,.302,unfold)
      palm.z=MathUtils.lerp(palm.z,.363,unfold)
    }
    // The gesture controls the palm position. Project a down-and-out pole
    // onto the arm plane and use the cosine rule to place the elbow.
    axis.subVectors(palm,origin)
    const d=Math.max(.043,axis.length())
    axis.normalize()
    const offset=(d*d+upperLength*upperLength-foreLength*foreLength)/(2*d)
    const height=Math.sqrt(Math.max(.0009, upperLength*upperLength-offset*offset))
    pole.set(.67*side,-1,-.18)
    pole.addScaledVector(axis,-axis.dot(pole))
    if(pole.lengthSq()<.0001) pole.copy(down)
    elbow.copy(origin).addScaledVector(axis,offset).addScaledVector(pole.normalize(),height)
    // The elbow can cross the chest only once it clears the torso. This
    // shares an unusually long reach between both segments of the sleeve.
    const outside=side*Math.max(reach+.024,side*elbow.x)
    elbow.x=MathUtils.lerp(outside,elbow.x,MathUtils.smoothstep(elbow.z,.176,.318))
    elbow.y=Math.max(.166,elbow.y)
    elbow.lerp(restElbow,relax)
    if(pose.compact)elbow.x=side*Math.min(side*elbow.x,role==='k'?.337:role==='q'?.352:.367)
    // A relaxed fist follows its forearm. The exposed palm turns to the
    // audience while pointed fingers follow the authored roll.
    dir.subVectors(palm,elbow).normalize()
    const lift=Math.min(1,Math.max(0,y*4))
    const relaxed=gesture==='fist'
    const twist=relaxed?-1.59:gesture==='open'?-.16:gesture==='rude'?Math.PI:-.9
    hand.quaternion.setFromUnitVectors(up,dir)
    bend.setFromAxisAngle(forward,roll)
    hand.quaternion.slerp(bend,relaxed?.34+.4*lift:.88)
    hand.rotateY(side*twist)
    hand.quaternion.slerp(restHand,relax)
    if(pose.grasp)hand.quaternion.slerp(overhand,pose.grasp)
    if(pose.cup)hand.rotateY(side*pose.cup)
    wrist.copy(up).applyQuaternion(hand.quaternion).multiplyScalar(-.045*size).add(palm)
    // Solve to the original hand and elbow marks before moving the deltoid.
    fit(rise(side,palm,relax),elbow,wrist)
    hand.position.copy(palm)
    hand.scale.setScalar(size)
    hand.geometry=handGeometry((pose.grasp??0)>.57?'handle':relax>.48&&gesture==='fist'?'relaxed':gesture)
  }
  return {hand,poseHand}
}
