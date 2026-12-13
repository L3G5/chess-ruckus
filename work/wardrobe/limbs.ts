import { type BufferGeometry, Group, MathUtils, Mesh, Quaternion, Vector3 } from 'three'
import { cast, type Clay, part, type Point } from '../../src/art/sculpt'
import { complexion, garment } from '../ru-materials/finish'
import type { Gesture, Glove, Role, Side } from '../choreography/model'
import { cord, type Fit, shape, tint } from './cut'

const down = new Vector3(0,-1,0)
const up = new Vector3(0,1,0)
const forward = new Vector3(0,0,1)
const span = .23

function sleeve(m:Clay, f:Fit) {
  const { c, modern, role, guard, feminine }=f
  const narrow=feminine && role!=='r'
  const puff=!modern && role==='q'
  const tone=guard? c.steel : !modern && role==='k'?c.velvet : c.coat
  const radius=narrow?.068:.084
  const elbow=narrow?.055:.065
  // Local +Y follows the humerus from shoulder to elbow.
  shape(m,tone,[
    [-.058,.002],[-.053,radius*.49],[-.037,radius*.82],[-.007,radius],
    [.041,radius*1.04],[.106,radius*.94],[.139,radius*.97],
    [.151,radius*.94],[.168,radius*.83],[.178,radius*.88],
    [.208,elbow],[.236,elbow*.97],[.262,elbow*.72],[.275,elbow*.4],[.279,.001],
  ],11,([x,y,z],a,i)=>[x,y+(i>=5&&i<=9?.014*Math.sin(a+i*.59):0),z*1.05])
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
    shape(m,c.silk,[[-.083,.025],[-.072,.083],[-.053,.096],[-.052,.096],[.033,.077],[.047,.067]],12)
    shape(m,c.gold,[[-.062,.09],[-.051,.098],[-.041,.096]],12)
  } else if(role==='n'||(modern&&role==='r')) {
    const trim=modern?c.color:c.gold
    const start=modern?.055:.018
    shape(m,trim,[[start,radius],[start+.002,radius*1.08],
      [start+.029,radius*1.07],[start+.031,radius*.98]],11,([x,y,z])=>[x,y,z*1.06])
    shape(m,modern?c.silk:c.shine,[[start+.035,radius*1.07],[start+.041,radius*1.06]],
      14,([x,y,z])=>[x,y,z*1.06])
  }
}

function forearm(m:Clay, f:Fit) {
  const { c, modern, role, guard, feminine }=f
  const r=feminine && role!=='r'?.055:.064
  const tone=guard?c.steel: !modern && role==='k'?c.velvet:c.coat
  shape(m,tone,[[-.047,.003],[-.04,.033],[-.019,r*.93],[.001,r],
    [.045,r*1.05],[.08,r],[.113,r*.9],[.125,r*.957],[.137,r*.902],
    [.144,r*.935],[.155,r*.86],[.204,r*.73],[.212,.012]],11,
    ([x,y,z],a,i)=>[x,y+(i>=5&&i<=10?.016*Math.sin(a+i*.72):0),z])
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

// Palm faces +Z. The curled fingertips meet the palm, with the knuckles
// staggered across the hand and the thumb folding over the first two fingers.
type HandPose=Gesture|'relaxed'|'handle'
function fingers(m:Clay, skin:string, side:Side, pose:HandPose) {
  const s=side
  const open=pose==='open', relaxed=pose==='relaxed'
  const base=tint(skin,.86)
  const nail=tint(skin,1.1)
  shape(m,skin,[[-.072,.03,.024],[-.063,.036,.03],[-.044,.037,.03],
    [-.02,.047,.032],[.008,.056,.033],[.034,.057,.031],[.046,.052,.028],
    [.054,.032,.02],[.056,.001,.001]],11)
  m.ball(skin,[-.02*s,-.004,.017],[.029,.045,.025],[.14,0,.2*s])
  for(let j=0;j<4;j++) {
    const x=s*(j-1.5)*.027
    const r=[.014,.015,.0137,.0125][j]
    const y=[.042,.047,.043,.031][j]
    if(relaxed) {
      const l=[.088,.096,.084,.06][j]
      cord(m,skin,[
        [x*.83,.02,.0,r],[x,y,0,r*1.08],[x,y+l*.37,.007,r],
        [x,y+l*.67,.023,r*.91],[x,y+l*.79,.04,r*.79],
        [x,y+l*.83,.054,r*.67],[x,y+l*.84,.059,.002],
      ],6)
    } else if(pose==='handle') {
      // Curl around the bar, leaving a channel from thumb to little finger.
      cord(m,skin,[
        [x*.96,.018,-.009,r*1.06],[x,y+.012,-.005,r*1.09],
        [x,.079,.015,r*1.08],[x,.085,.048,r],[x*.98,.078,.068,r*.96],
        [x*.94,.06,.081,r*.91],[x*.88,.037,.083,r*.79],[x*.86,.021,.074,.003],
      ],8)
      m.ball(nail,[x*.925,.044,.091],[.008,.012,.003])
    } else if(open || (pose==='point'&&j===0) || (pose==='rude'&&j===1)) {
      const l=[.099,.112,.102,.077][j]*(open?1:1.18)
      const d=open?x*.78:0
      const end=open?.023:.012
      cord(m,skin,[
        [x*.86,.017,0,r*1.1],[x,y,.003,r*1.06],[x+d*.32,y+l*.34,.004,r*.95],
        [x+d*.46,y+l*.46,.005,r],[x+d*.76,y+l*.74,end*.54,r*.83],
        [x+d*.93,y+l*.91,end*.86,r*.82],[x+d,y+l,end,.003],
      ])
      m.ball(nail,[x+d*.87,y+l*.85,end*.8-r*.68],[.007,.011,.003])
    } else {
      cord(m,skin,[
        [x*.96,.018,-.009,r*1.06],[x,y,-.009,r*1.12],[x,y+.014,.004,r*1.15],
        [x,y+.021,.028,r*1.03],[x*.96,y+.019,.043,r],
        [x*.92,y+.009,.05,r],[x*.89,y-.012,.049,r*.954],
        [x*.86,y-.025,.036,r*.73],
      ])
      m.ball(base,[x,y+.017,.044],[r*.74,r*.76,r*.65])
    }
  }
  if(relaxed) {
    cord(m,skin,[
      [-.025*s,-.027,.009,.019],[-.04*s,-.01,.024,.02],
      [-.061*s,.017,.044,.019],[-.063*s,.037,.058,.015],
      [-.059*s,.055,.068,.011],[-.056*s,.06,.072,.002],
    ],6)
  } else if(pose==='handle') {
    cord(m,skin,[
      [-.02*s,-.028,.02,.02],[-.039*s,-.017,.034,.024],
      [-.054*s,-.002,.054,.02],[-.045*s,.003,.073,.016],
      [-.022*s,.009,.084,.015],[-.004*s,.012,.084,.003],
    ],8)
    m.ball(nail,[-.02*s,.009,.093],[.012,.007,.003])
  } else if(open) {
    cord(m,skin,[
      [-.022*s,-.035,.003,.018],[-.039*s,-.016,.016,.023],
      [-.059*s,.004,.025,.019],[-.084*s,.03,.024,.016],
      [-.092*s,.048,.023,.014],[-.094*s,.056,.023,.003],
    ],8)
  } else {
    cord(m,skin,[
      [-.02*s,-.028,.02,.02],[-.039*s,-.01,.034,.024],
      [-.057*s,.016,.046,.018],[-.048*s,.03,.06,.017],
      [-.028*s,.038,.068,.016],[-.011*s,.041,.067,.014],[-.005*s,.04,.065,.003],
    ],8)
    m.ball(nail,[-.021*s,.039,.081],[.013,.008,.003])
  }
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

export function limb(body:Group, f:Fit, key:string, skin:string, side:Side, seed:number) {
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
  const stretch=(mesh:Mesh,a:Vector3,b:Vector3)=>{
    mesh.position.copy(a)
    dir.subVectors(b,a)
    mesh.scale.y=Math.max(.3,dir.length()/span)
    mesh.quaternion.setFromUnitVectors(up,dir.normalize())
  }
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
    wrist.copy(up).applyQuaternion(hand.quaternion).multiplyScalar(-.045*size).add(palm)
    stretch(upper,origin,elbow)
    stretch(lower,elbow,wrist)
    hand.position.copy(palm)
    hand.scale.setScalar(size)
    hand.geometry=handGeometry((pose.grasp??0)>.57?'handle':relax>.48&&gesture==='fist'?'relaxed':gesture)
  }
  return {hand,poseHand}
}
