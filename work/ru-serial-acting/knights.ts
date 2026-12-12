import { Vector3 } from 'three'
import { tau } from '../../src/art/sculpt'
import { accent, arc, beat, blink, phase, ramp, wave } from '../choreography/motion'
import { face, flat, gold, make, reveal, sides } from '../props/frame'
import { amber, assembly, cherry, coal, ivory, shaft, sky, teal } from '../ru-props/helpers'
import { jump } from '../ru-acting/business'
import { arm, type Routine, type Section } from './stage'

const scales:Routine={
  act(p,{t,setup,middle,move,take,last}){
    const fly=jump(p,t,.222,.729,move?.347:setup?.24:.298)
    const down=ramp(t,.546,.763)
    const count=setup?Math.abs(wave(t-.177,2.658)):0
    const hide=move?beat(t,.413,.577,.718,.869):0
    const cake=middle?ramp(t,.413,.625):0
    const eat=take?accent(t,.265,.497,.731):0
    p.headPitch+=.169*fly+.179*down-.131*count-.414*cake
    p.headYaw=-.434*cake+.289*hide+.42*eat
    p.roll=.091*fly*(move?1:-1)
    p.stretch+=.103*fly-.165*down+.092*cake
    p.face=setup?'smug':middle?'smile':move?'scared':take?'oops':last?'smug':'sad'
    arm(p,-1,-.247-.063*fly-.086*cake,.431+.149*fly-.039*cake,.219,-.562)
    arm(p,1,.258-.135*hide,.377+.194*fly+.122*count-.184*hide+.073*eat,.162+.101*hide,
      -.509-1.65*hide,setup||move?'point':take?'fist':'open')
  },
  build(root){
    const scale=assembly(root,'Zero in midair')
    make(scale,m=>{
      m.block('#9c1927',[0,.036,0],[.362,.071,.192],.029)
      m.block(cherry,[0,.072,0],[.36,.043,.187],.019)
      for(const s of sides)m.block(coal,[.142*s,.093,0],[.047,.012,.137],.006)
    })
    const dial=assembly(scale,'Bathroom dial')
    dial.position.set(0,.107,.025)
    dial.rotation.x=-.71
    make(dial,m=>{
      m.drum(gold,[0,0,0],.12,.12,.03,face)
      m.drum(ivory,[0,0,.019],.108,.111,.014,face)
      m.ring(coal,[0,0,.024],.103,.006,flat)
      for(let i=0;i<14;i++){
        const a=i*tau/14
        m.block(i===0?teal:coal,[.085*Math.sin(a),.085*Math.cos(a),.029],
          [i===0?.021:.009,i===0?.03:.017,.008],.003,[0,0,-a])
      }
      m.ball(coal,[0,0,.045],.015)
    })
    const needle=make(dial,m=>m.block(cherry,[0,.034,0],[.017,.108,.009],.004))
    needle.position.z=.038
    needle.name='Scale needle'
    const pie=make(root,m=>{
      m.drum(ivory,[0,0,0],.131,.102,.024)
      m.drum('#c27426',[0,.031,0],.109,.089,.043)
      m.drum('#b2224b',[0,.056,0],.097,.097,.01)
      m.ring('#f09d42',[0,.056,0],.099,.012)
      for(const s of sides)for(let i=-1;i<=1;i++){
        m.block('#ffd17f',[.04*i,.067,0],[.019,.013,.139],.005,[0,s*.48,0])
      }
    })
    return (a,{t,visible,middle,move})=>{
      const airborne=beat(t,.227,.391,.565,.721)
      const shove=move?ramp(t,.491,.678):0
      scale.position.set(.308*shove,.003,.417-(.237-.217*a.tilt)*airborne-.109*shove)
      scale.rotation.y=-.316*shove
      reveal(scale,visible*(1-.183*shove))
      needle.rotation.z=-2.108*(1-airborne)-.41*accent(t,.328,.413,.466)+.268*accent(t,.682,.752,.839)
      pie.position.copy(a.left)
      pie.position.y+=.046
      pie.position.z+=.026
      reveal(pie,middle?visible*ramp(t,.478,.664):0)
    }
  },
}

const ice:Routine={
  act(p,{t,setup,middle,move,take,last}){
    const flight=setup?jump(p,t,.185,.591,.274):0
    const sky=setup?ramp(t,.39,.568):middle?beat(t,.371,.553,.738,.871):0
    const read=move?beat(t,.152,.366,.479,.699):0
    const see=take?ramp(t,.399,.541):0
    const mine=last?beat(t,.13,.416,.656,.86):0
    const present=move?ramp(t,.479,.683):0
    p.headPitch+=-.487*sky+.247*read+.319*see-.148*mine
    p.headYaw=(middle?.58*wave(t-.327,1.442)*sky:.175)-.474*see+.239*read
    p.headRoll=.136*flight+.272*read-.165*sky
    p.stretch+=.101*read+.085*see+.081*present-.082*mine
    p.face=setup?(t<.423?'smug':'shock'):middle?'oops':move?'smile':take?'shock':'angry'
    arm(p,1,.352+.026*read,.478+.072*flight+.175*present+.09*mine,.138+.099*mine,-.216,'fist')
    if(setup)arm(p,-1,-.341,.364+.194*flight,.135,.779)
    if(middle)arm(p,-1,-.19,.413+.304*sky,.168+.119*sky,-.682)
    if(move)arm(p,-1,-.24,.443+.193*present,.156,1.07,'point')
    if(take)arm(p,-1,-.248,.511-.125*see,.26,1.64,'point')
    if(last)arm(p,-1,-.226,.374+.141*mine,.202+.116*mine,-.711)
  },
  build(root){
    const stick=assembly(root,'The prize')
    make(stick,m=>{
      m.block('#f1c585',[0,.079,0],[.062,.325,.029],.013)
      m.block('#975334',[0,.139,.016],[.046,.065,.006],.003)
    },'wood')
    const prize=make(stick,m=>{
      for(let j=0;j<4;j++)m.block(amber,[0,.156,.026],[.028,.101,.008],.004,[0,0,j*.785])
      m.ball(cherry,[0,.156,.035],.021)
    })
    const choc=make(root,m=>{
      m.block('#63311c',[0,.076,0],[.157,.239,.107],.047)
      m.block('#fff2bd',[0,.066,0],[.155,.09,.112],.017)
      m.block('#8e4724',[0,.143,0],[.162,.141,.112],.029)
      for(let i=0;i<8;i++){
        const x=(i%3-1)*.044,y=.103+.029*Math.floor(i/3)
        m.block([sky,amber,cherry,ivory][i%4],[x,y,.057],[.009,.024,.007],.003,[0,0,i*.742])
      }
      m.ball('#8e4724',[.014,.063,.055],[.014,.037,.008])
    })
    return (a,{t,visible,setup,take,move,last})=>{
      stick.position.copy(a.right)
      stick.position.z+=.054
      stick.rotation.set(-.122-.241*a.tilt,-.142,move?.162:.026)
      reveal(stick,visible)
      reveal(prize,move||last?ramp(t,.372,.588):0)
      choc.position.copy(stick.position)
      choc.position.y+=.121
      if(setup){
        const off=phase(t,.364,.652)
        choc.position.y+=.662*off+.182*arc(off)
        choc.position.x-=.124*off
        choc.rotation.set(-.108,0,-.819*off)
        reveal(choc,visible*(1-ramp(t,.57,.651)))
      }else{
        const fall=phase(t,.117,.674)
        choc.position.set(-.417,1.431-.899*fall*fall,.189)
        choc.rotation.set(.16,.35,.532-1.421*fall)
        reveal(choc,take?visible*(1-ramp(t,.593,.744)):0)
      }
    }
  },
}

const elastic:Routine={
  act(p,{t,setup,middle,move,take,last}){
    const ask=setup?beat(t,.102,.276,.553,.737):0
    const hop=middle?jump(p,t,.182,.477,.188):0
    const rear=middle?ramp(t,.39,.661):0
    const raise=move?ramp(t,.244,.584):0
    const catchFoot=take?accent(t,.29,.47,.658):0
    const teeth=last?ramp(t,.219,.546):0
    p.headPitch+=.259*(ask+catchFoot)-.126*raise
    p.headYaw=.8*rear-.35*ask-.284*raise
    p.yaw=.311*rear
    p.roll=.094*hop-.103*rear+.144*ask
    p.stretch+=.188*raise-.136*teeth+.107*catchFoot
    p.face=setup?'oops':middle?'shock':move?'smug':take?'angry':'scared'
    for(const s of sides){
      arm(p,s,s*(.331+.042*ask-.061*teeth),
        .308+.259*raise+.231*teeth+.051*ask*s+.106*hop-.067*catchFoot,.237,-s*.319,'fist')
    }
    blink(p,accent(t,.4,.463,.529))
  },
  build(root){
    const bands=Array.from({length:4},(_,i)=>make(root,m=>m.drum(i<2?'#f61c6a':amber,[0,0,0],.015,.015,1)))
    const bows=sides.map(s=>make(root,m=>{
      m.ball(cherry,[0,0,0],.023)
      for(const k of sides)m.ring('#ff6d8f',[.034*k,.013*k,.017],.028,.008,flat)
      m.tube(cherry,[[0,0,0],[s*.025,-.05,.006],[s*.026,-.097,-.011]],.01)
    }))
    const l=new Vector3(),r=new Vector3(),center=new Vector3(),dir=new Vector3()
    return (a,{t,visible,take,last,middle,move})=>{
      const twang=beat(t,.189,.321,.651,.798)*wave(t,4.37)
      const sag=take?-.129*accent(t,.296,.487,.661):last?.08*ramp(t,.361,.511):0
      for(const i of [0,1]){
        l.copy(a.left);r.copy(a.right)
        l.z+=.03;r.z+=.03
        const lift=.069*i
        l.y+=lift;r.y+=lift
        center.copy(l).lerp(r,.5)
        center.y+=sag+.019*twang
        center.z+=.111+(middle?.064:move?.121:.011)
        shaft(bands[2*i],l,center,dir,visible)
        shaft(bands[2*i+1],r,center,dir,visible)
        for(const j of [0,1])bands[2*i+j].position.lerp(center,1-visible)
        if(i===0){
          bows[0].position.copy(l).lerp(center,1-visible)
          bows[1].position.copy(r).lerp(center,1-visible)
          for(const o of bows)reveal(o,visible)
        }
      }
      for(const band of bands)band.scale.y*=visible
    }
  },
}

export const knights:Section={scales,ice,elastic}
