import { CatmullRomCurve3, Vector3, type Group } from 'three'
import type { Point } from '../../src/art/sculpt'
import { accent, arc, beat, blink, ramp, wave } from '../choreography/motion'
import { make, reveal, sides } from '../props/frame'
import { assembly, coal, ivory, teal, walnut } from '../ru-props/helpers'
import { crest as insignia, crossbar, enamelGrip, minister, parrot as kesha } from '../ru-king-stories/company'
import { jump } from '../ru-acting/business'
import { arm, wear, type Routine, type Section } from './stage'

const parrot:Routine={
  act(p,{t,setup,middle,move,take,last}){
    const shout=accent(t,.242,.37,.514)
    const surprise=ramp(t,.417,.582)
    const fly=middle?jump(p,t,.414,.678,.19):0
    const recoil=middle?accent(t,.612,.709,.853):0
    const teach=move?shout:0
    const point=take?beat(t,.31,.481,.717,.817):0
    const alarm=last?accent(t,.456,.609,.78):0
    p.pitch+=.139*teach-.119*alarm+.054*recoil
    p.roll=-.061*fly+.053*teach-.076*alarm
    p.stretch+=.142*alarm+.061*fly-.107*point+.049*teach+.032*recoil
    p.headYaw=-.233*(1-surprise)+.314*alarm+(move?-.264*surprise:0)+.313*point
    p.lookX=-.881*(1-surprise)+.799*alarm+(move?-.791*surprise:0)+.813*point
    p.lookY=-.29*(1-surprise)+(move?.74*arc(t,.407,.658):0)
    p.headPitch+=.067*(1-surprise)-.173*fly-.162*alarm-.069*recoil
    p.headRoll=-.181*shout-.129*fly+.124*point
    p.face=setup?(t<.387?'smug':'oops'):middle?'shock':move?(t<.44?'angry':'smile'):take?'angry':t<.493?'neutral':'scared'
    arm(p,-1,-.468,.427+.043*shout,.125,-.151,'fist')
    arm(p,1,.301+.071*(teach+alarm),.339+.244*(point+alarm)+.21*fly+.202*teach,.127,-.736*point-.355*alarm,
      take?'point':'open')
  },
  build(root){
    const stand=assembly(root,'Bird stand')
    crossbar(stand)
    const {bird,body,head,jaw,wing}=kesha(stand)
    return (a,{t,setup,middle,move,take,visible})=>{
      const chirp=setup||middle?beat(t,.297,.37,.412,.478)+accent(t,.439,.477,.531):take?accent(t,.163,.25,.309):0
      const leap=move?arc(t,.407,.658):0
      stand.position.copy(a.left)
      stand.position.z+=.034
      stand.rotation.x=-.097-.181*a.tilt
      bird.position.set((a.puppet?-.049:0)-.032*leap,.161+.246*leap,0)
      body.rotation.z=.139*chirp+.074*wave(t,2.65)
      head.rotation.z=.141*chirp-.133*leap
      jaw.rotation.z=-1.067*chirp
      wing.rotation.z=-(.903+.687*wave(t,5.214))*(chirp+leap)
      reveal(stand,visible*.941)
    }
  },
}

const crest:Routine={
  act(p,{t,setup,middle,move,take,last}){
    const roar=accent(t,.236,.44,.608)
    const fear=middle?roar:0
    const muzzle=move?ramp(t,.376,.661):0
    const snack=take?beat(t,.209,.416,.532,.714):0
    const help=last?beat(t,.288,.47,.697,.851):0
    p.headYaw=-.336+.261*roar-.113*snack
    p.lookX=-.752+.396*roar-.183*snack
    p.lookY=-.614+.279*roar
    p.headRoll=.129*roar-.172*muzzle
    p.headPitch=.156-.104*roar-.059*snack+(setup?-.25:0)
    p.pitch=-.157*fear+.127*help+.056*snack
    p.roll=-.103*fear
    p.stretch=1+.154*fear-.091*snack+.139*help
    p.face=setup?'smug':middle?'shock':move?'angry':take?'smile':'scared'
    arm(p,-1,-.188-.055*fear,.423+.028*(setup?1:0),.238+.044*help,-.35,'fist')
    arm(p,1,.3-.223*snack,.361+.241*(fear+help)+.097*snack+.168*muzzle,.183+.139*snack,-.833*help,
      move||last?'point':take?'fist':'open')
    blink(p,accent(t,.329,.373,.441))
  },
  build(root){
    const {sign,lion,jaw}=insignia(root)
    const grip=enamelGrip(sign)
    const guard=make(lion,m=>{
      for(let i=-1;i<=1;i++)m.block('#aec1ce',[i*.032,0,0],[.014,.096,.011],.004)
      for(const s of sides)m.block(coal,[0,s*.031,0],[.112,.017,.017],.004)
    })
    const biscuit=make(root,m=>{
      m.ball('#cd712c',[0,0,0],[.046,.045,.017])
      for(const x of [-.016,.016])m.ball(walnut,[x,.009,.017],.008)
    })
    biscuit.name='Biscuit'
    const mouth=new Vector3()
    return (a,{t,visible,move,take,last})=>{
      const open=beat(t,.286,.371,.478,.58)
      sign.rotation.set(-.118-.16*a.tilt,.137,-.049)
      const wide=a.portrait&&a.puppet
      grip.position.set(0,wide?.091:.071,wide?-.129:a.human?-.062:-.079)
      grip.scale.z=-grip.position.z/.123
      sign.position.copy(grip.position).applyQuaternion(sign.quaternion).multiplyScalar(-visible).add(a.left)
      const come=last?ramp(t,.381,.625):0
      lion.position.set(.147*come,.074*come,.054+.059*come)
      lion.scale.setScalar(1+.228*come)
      jaw.position.set(0,-.036-.049*open,.063)
      const cover=move?ramp(t,.452,.591):0
      guard.position.set(0,-.032-.11*(1-cover),.109)
      reveal(guard,cover)
      reveal(sign,visible)
      biscuit.position.copy(a.right)
      biscuit.position.x-=.042
      biscuit.position.z+=.059
      const give=ramp(t,.342,.488)
      mouth.set(0,-.041,.146).applyQuaternion(sign.quaternion).add(sign.position)
      biscuit.position.lerp(mouth,give)
      biscuit.position.z+=.08*arc(give)
      biscuit.rotation.z=1.199*give
      reveal(biscuit,take?visible*(1-ramp(t,.47,.561)):0)
    }
  },
}

// Wind the fabric up both sides of the jaw. Scaling a whole U from
// the centre of the face would sweep it across the eyes in close-up.
function bandage(root:Group){
  const scarf=assembly(root,'Kerchief')
  const paths:Point[][]=[
    [[.207,.033,-.027],[.197,-.113,-.003],[.13,-.191,.005],[0,-.219,.013],
     [-.142,-.188,.009],[-.216,-.061,-.011],[-.207,.089,-.02]],
    [[.18,-.148,.028],[.136,-.183,.041],[0,-.218,.047],[-.139,-.181,.044],[-.211,-.096,.016]],
  ]
  const steps=48
  const wrap=paths.map((path,i)=>{
    const strip=make(scarf,m=>m.tube(i?'#348596':'#f9f1d7',path,i?.008:.035,7,steps,false))
    strip.name=i?'Piping':'Chin wrap'
    const count=strip.geometry.index!.count/steps
    return (n:number)=>strip.geometry.setDrawRange((steps/2-n)*count,2*n*count)
  })
  const curve=new CatmullRomCurve3(paths[0].map(p=>new Vector3(...p)))
  const caps=sides.map(()=>make(scarf,m=>m.ball('#f9f1d7',[0,0,0],.035)))
  const knot=make(scarf,m=>m.ball(teal,[0,0,0],.049))
  knot.position.set(-.207,.089,-.021)
  const ties=sides.map(()=>make(scarf,m=>{
    m.ball(ivory,[0,.075,0],[.041,.093,.026])
    m.ball(teal,[0,.105,.018],[.039,.023,.011])
    m.ball('#65b1b9',[0,.053,.023],[.042,.013,.009])
  }))
  return {scarf,wind(t:number,visible:number){
    const run=ramp(visible,0,.84)
    const length=Math.round(steps*.5*run)
    wrap[0](length)
    wrap[1](Math.min(steps/2,Math.floor(1.44*length)))
    const tie=ramp(visible,.763,1)
    reveal(knot,tie)
    for(const [i,s] of sides.entries()){
      curve.getPointAt(.5+s*length/steps,caps[i].position)
      reveal(caps[i],ramp(visible,0,.15))
      ties[i].position.copy(knot.position)
      ties[i].rotation.set(-.146,.12,.728+.683*s+.114*wave(t,3.382),'YXZ')
      reveal(ties[i],tie)
    }
  }}
}

const tooth:Routine={
  act(p,{t,setup,middle,move,take,last}){
    const speech=beat(t,.241,.34,.54,.689)
    const sit=move?ramp(t,.547,.728):0
    const chew=take?wave(t,4.47)*beat(t,.217,.353,.58,.75):0
    const call=last?ramp(t,.462,.642):0
    p.headYaw=setup?.259*wave(t,1.147):last?.278*wave(t,2.188):-.114*speech
    p.lookX=setup||last?2.92*p.headYaw:.642*wave(t,1.14)*speech
    p.lookY=-.581*speech-.375*sit+.469*call
    p.headRoll=setup?.186:.072+.093*chew-.182*call
    p.headPitch=setup?.158:-.178*speech+.112*chew+.118*sit
    p.pitch=.075*sit
    p.stretch=1+.097*speech-.072*sit+.043*chew+.116*call
    p.roll=.071*call
    p.face=setup?'sad':take?'smile':last&&t>.563?'scared':speech>.298?'shock':middle?'oops':'angry'
    arm(p,-1,-.366,.541+.026*chew,.103,.348)
    arm(p,1,.344+.063*call,.419+.131*speech-.128*sit+.208*call,.135-.039*call,-.68-1.413*sit,move?'point':'open')
    blink(p,accent(t,.329,.393,.463))
  },
  build(root){
    const {scarf,wind}=bandage(root)
    const court=[0,1,2].map(i=>minister(root,i))
    return (a,{t,visible,setup,move})=>{
      // The cameo's own axes include the portrait radius and the pitch
      // of the mount. Bring the knot around the outside of the rim.
      const basis=a.portrait?a.print:a.face
      const size=a.portrait?5.59:a.carved?.791:a.puppet?1.19:.813
      const z=a.portrait?.47:a.carved?.137:a.puppet?.315:.242
      wear(scarf,basis,0,0,z,size)
      wind(t,visible)
      for(const [i,minister] of court.entries()){
        const u=t-i*.031
        const rise=setup?1:ramp(u,.41,.534)*(move?1-ramp(u,.628,.724):1)
        const hop=setup?0:arc(u,.504,.635)
        const bow=setup?accent(u,.411,.569,.719):0
        const j=minister(visible,rise,-.271*hop+.481*bow)
        j.position.set(.186*(i-1),.009+.045*hop+.011*bow,i===1?.463:.414)
        j.rotation.set(.192*bow,(1-i)*.191,(1-i)*.093)
      }
    }
  },
}

export const kings:Section={parrot,crest,tooth}
