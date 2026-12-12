import { ExtrudeGeometry, Shape } from 'three'
import { tau } from '../../src/art/sculpt'
import { accent, arc, beat, blink, ramp, wave } from '../choreography/motion'
import { flat, gold, make, reveal, sides } from '../props/frame'
import { amber, assembly, cherry, coal, ivory, mint, teal, walnut } from '../ru-props/helpers'
import { jump } from '../ru-acting/business'
import { arm, wear, type Routine, type Section } from './stage'

const parrot:Routine={
  act(p,{t,setup,middle,move,take,last}){
    const shout=accent(t,.242,.37,.514)
    const surprise=ramp(t,.417,.582)
    const fly=middle?jump(p,t,.414,.678,.19):0
    const teach=move?shout:0
    const point=take?beat(t,.31,.481,.717,.817):0
    const alarm=last?accent(t,.456,.609,.78):0
    p.pitch+=.139*teach-.119*alarm
    p.roll=-.061*fly+.053*teach-.076*alarm
    p.stretch+=.142*alarm+.061*fly-.107*point+.049*teach
    p.headYaw=-.661*(1-surprise)+.719*alarm+(move?-.451*surprise:0)+.313*point
    p.headPitch+=.106*(1-surprise)-.173*fly-.162*alarm
    p.headRoll=-.181*shout-.129*fly+.124*point
    p.face=setup?(t<.387?'smug':'oops'):middle?'shock':move?(t<.44?'angry':'smile'):take?'angry':t<.493?'neutral':'scared'
    arm(p,-1,-.316,.527+.043*shout,.077,-.644)
    arm(p,1,.259-.102*teach,.339+.244*(point+alarm)+.21*fly+.202*teach,.156,-.736*point-.355*alarm,
      take?'point':'open')
  },
  build(root){
    const bird=assembly(root,'Kesha')
    make(bird,m=>{
      m.ball('#13a76c',[0,.086,0],[.085,.096,.072])
      m.ball(mint,[.021,.146,.011],[.077,.081,.074])
      m.ball('#ffe382',[.033,.157,.069],[.048,.054,.014])
      m.ball(coal,[.043,.17,.082],.017)
      m.ball(ivory,[.052,.175,.094],.006)
      m.ball('#ffa721',[.093,.142,.042],[.047,.025,.03])
      m.ball(cherry,[-.031,.224,.024],[.021,.055,.021],[0,0,.66])
      m.ball('#2881c5',[-.077,.006,-.032],[.034,.097,.024],[0,0,-.494])
      for(const s of sides)m.ball(amber,[s*.031,.006,.019],[.024,.014,.034])
    })
    const jaw=make(bird,m=>m.ball('#b34d14',[.027,-.008,0],[.04,.015,.027]))
    jaw.position.set(.051,.123,.044)
    const wing=make(bird,m=>{
      m.ball(teal,[-.047,-.015,0],[.071,.043,.02],[0,0,.34])
      for(let i=0;i<3;i++)m.ball(i===1?'#2277c9':'#3db8d2',[-.087,-.052+i*.022,.004],
        [.057,.015,.013],[0,0,.416-i*.095])
    })
    wing.position.set(-.005,.101,.066)
    return (a,{t,setup,middle,move,take,visible})=>{
      const chirp=setup||middle?beat(t,.297,.37,.412,.478)+accent(t,.439,.477,.531):take?accent(t,.163,.25,.309):0
      const leap=move?arc(t,.407,.658):0
      bird.position.copy(a.left)
      bird.position.y+=.039+.227*leap
      bird.position.x-=(a.puppet?.071+.029*a.tilt:.02)+.018*leap
      bird.position.z+=.081
      bird.rotation.set(-.124-.21*a.tilt,-.517-.389*a.tilt,-.137*chirp+.078*wave(t,2.65))
      jaw.rotation.z=-.963*chirp
      wing.rotation.z=-(.348+.339*wave(t,5.214))*(chirp+leap)
      reveal(bird,visible*.912)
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
    p.headYaw=-.436+.346*roar-.127*snack
    p.headRoll=.129*roar-.172*muzzle
    p.headPitch=.17-.104*roar+(setup?-.25:0)
    p.pitch=-.157*fear+.127*help
    p.roll=-.103*fear
    p.stretch=1+.154*fear-.123*snack+.139*help
    p.face=setup?'smug':middle?'shock':move?'angry':take?'smile':'scared'
    arm(p,-1,-.14-.055*fear,.423+.028*(setup?1:0),.218+.044*help,-.35,'fist')
    arm(p,1,.277-.223*snack,.361+.241*(fear+help)+.097*snack+.168*muzzle,.183+.139*snack,-.833*help,
      move||last?'point':take?'fist':'open')
    blink(p,accent(t,.329,.373,.441))
  },
  build(root){
    const sign=assembly(root,'Royal arms')
    const profile=new Shape()
    profile.moveTo(-.173,.163)
    profile.lineTo(.173,.163)
    profile.bezierCurveTo(.184,-.076,.132,-.129,0,-.199)
    profile.bezierCurveTo(-.132,-.129,-.184,-.076,-.173,.163)
    const blank=new ExtrudeGeometry(profile,{depth:.022,bevelSize:.009,bevelThickness:.009,bevelSegments:1,curveSegments:6})
    make(sign,m=>{
      m.stamp(blank,gold)
      m.stamp(blank,'#1e4a79',[0,0,.021],[.907,.901,.657])
      for(const s of sides)m.ball(amber,[s*.135,.127,.042],.012)
    })
    blank.dispose()
    const lion=assembly(sign,'Lion on call')
    make(lion,m=>{
      for(let i=0;i<10;i++){
        const u=tau*i/10
        m.ball(i%2?'#c84d1e':'#9a3419',[.089*Math.sin(u),.089*Math.cos(u),0],.044)
      }
      m.ball('#ffaf22',[0,.024,.034],[.085,.073,.027])
      m.ball('#621b20',[0,-.032,.038],[.061,.074,.023])
      for(const s of sides){
        m.ball(amber,[s*.061,.081,.026],.023)
        m.ball(coal,[s*.034,.044,.061],.011)
        m.ball(ivory,[s*.021,.003,.07],[.032,.025,.012])
        m.drum(ivory,[s*.034,-.019,.06],.011,.001,.033,flat,8)
      }
      m.ball(coal,[0,.014,.082],[.021,.017,.008])
    })
    const jaw=make(lion,m=>{
      m.ball(amber,[0,0,0],[.058,.029,.017])
      m.ball('#fb6591',[0,.016,.008],[.027,.018,.012])
    })
    const guard=make(lion,m=>{
      for(let i=-1;i<=1;i++)m.block('#aec1ce',[i*.032,0,0],[.014,.096,.011],.004)
      for(const s of sides)m.block(coal,[0,s*.031,0],[.112,.017,.017],.004)
    })
    guard.position.set(0,-.032,.109)
    const biscuit=make(root,m=>{
      m.ball('#cd712c',[0,0,0],[.046,.045,.017])
      for(const x of [-.016,.016])m.ball(walnut,[x,.009,.017],.008)
    })
    return (a,{t,visible,move,take,last})=>{
      const open=beat(t,.286,.371,.478,.58)
      sign.position.copy(a.left)
      sign.position.z+=a.human?.063:.082
      sign.position.y-=.089
      sign.rotation.set(-.118-.16*a.tilt,.137,-.049)
      const come=last?ramp(t,.381,.625):0
      lion.position.set(.147*come,.074*come,.054+.059*come)
      lion.scale.setScalar(1+.228*come)
      jaw.position.set(0,-.036-.049*open,.063)
      reveal(guard,move?ramp(t,.452,.591):0)
      reveal(sign,visible)
      biscuit.position.copy(a.right)
      biscuit.position.x-=.089
      biscuit.position.z+=.047
      reveal(biscuit,take?visible*(1-ramp(t,.47,.58)):0)
    }
  },
}

const tooth:Routine={
  act(p,{t,setup,middle,move,take,last}){
    const speech=beat(t,.241,.34,.54,.689)
    const sit=move?ramp(t,.547,.728):0
    const chew=take?wave(t,4.47)*beat(t,.217,.353,.58,.75):0
    const call=last?ramp(t,.462,.642):0
    p.headYaw=setup?.532*wave(t,1.147):last?.389*wave(t,2.188):-.114*speech
    p.headRoll=setup?.186:.072+.093*chew-.182*call
    p.headPitch=setup?.182:-.178*speech+.112*chew+.218*sit
    p.stretch=1+.097*speech-.112*sit+.043*chew+.116*call
    p.roll=.071*call
    p.face=setup?'sad':take?'smile':last&&t>.563?'scared':speech>.298?'shock':middle?'oops':'angry'
    arm(p,-1,-.172,.576+.026*chew,.193,.348)
    arm(p,1,.268,.419+.131*speech-.128*sit+.208*call,.147+.077*call,-.68-1.413*sit,move?'point':'open')
    blink(p,accent(t,.329,.393,.463))
  },
  build(root){
    const kerchief=make(root,m=>{
      m.tube('#f9f1d7',[[.19,.046,-.089],[.205,-.113,-.029],[.13,-.191,.005],
        [0,-.213,.034],[-.142,-.188,.009],[-.201,-.061,-.026],[-.183,.123,-.042]],.039)
      m.tube('#348596',[[.18,-.148,-.002],[.136,-.183,.041],[0,-.204,.072],[-.139,-.181,.044],[-.211,-.096,-.01]],.008)
      m.ball(teal,[-.203,.089,-.038],.049)
    })
    const ties=sides.map(()=>make(root,m=>{
      m.ball(ivory,[0,.075,0],[.041,.093,.026])
      m.ball(teal,[0,.105,.018],[.039,.023,.011])
      m.ball('#65b1b9',[0,.053,.023],[.042,.013,.009])
    }))
    const court=Array.from({length:3},(_,i)=>{
      const stand=assembly(root,'The court rises')
      make(stand,m=>{
        m.lathe(i===1?'#802a59':'#295c84',[[0,.002],[.071,.002],[.071,.021],[.041,.097],[.029,.116],[0,.118]],undefined,flat,12)
        m.ring(gold,[0,.028,0],.061,.008)
        m.ball(ivory,[0,.128,0],.049)
        for(const s of sides)m.ball(coal,[.017*s,.135,.047],.006)
        m.drum('#922947',[0,.169,0],.036,.057,.026,flat,12)
        m.ball(amber,[0,.188,0],.014)
      })
      return stand
    })
    return (a,{t,visible,setup,move})=>{
      const z=a.carved?.034:a.puppet?.199:.119,size=a.carved?.786:a.puppet?1.189:.791
      wear(kerchief,a.face,0,0,z,visible*size)
      for(const [i,s] of sides.entries())wear(ties[i],a.face,-.203*size,.104*size,z-.042*size,
        visible*size,-.146,.12,.728+.683*s+.114*wave(t,3.382))
      for(const [i,j] of court.entries()){
        const u=t-i*.031
        const rise=setup?1:ramp(u,.41,.534)*(move?1-ramp(u,.628,.724):1)
        j.position.set(.186*(i-1),.009+.045*arc(u,.504,.635)*(setup?0:1),i===1?.416:.368)
        j.scale.set(visible,visible*(.451+.577*rise),visible)
        j.rotation.z=(1-i)*.093
      }
    }
  },
}

export const kings:Section={parrot,crest,tooth}
