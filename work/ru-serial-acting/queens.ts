import { maskMount } from '../ru-queen-stories/mask'
import { fanKit, stationery } from '../ru-queen-stories/wardrobe'
import { Vector3 } from 'three'
import { accent, arc, beat, blink, ramp, wave } from '../choreography/motion'
import { gold, make, reveal, sides } from '../props/frame'
import { cherry, ivory, shaft, up, walnut } from '../ru-props/helpers'
import { arm, type Routine, type Section } from './stage'

const letter:Routine={
  act(p,{t,setup,middle,move,take,last}){
    const write=setup?beat(t,.125,.209,.413,.522):0
    const flourish=write*wave(t,6.148)
    const love=middle?beat(t,.335,.522,.728,.845):0
    const invite=move?beat(t,.191,.322,.566,.704):0
    const answer=last?ramp(t,.512,.66):0
    const sample=take?ramp(t,.246,.457):0
    p.headRoll=.243*love-.156*invite+.112*answer
    p.headYaw=-.197*write-.218*invite+.259*answer
    p.lookX=-.47*write-.592*invite+.763*answer
    p.headPitch=.192*(write+invite)-.174*love+.122*sample
    p.pitch=.074*sample-.071*love
    p.stretch=1+.124*love+.092*answer+(last?-.117*(1-answer):0)+.021*flourish
    p.face=setup?'oops':middle?t>.52?'kiss':'smile':move?'neutral':last&&t<.578?'sad':'smug'
    arm(p,-1,-.241+.062*love,.313+.049*love+.031*invite+.042*sample,.363+.057*sample,-.781,'fist')
    if(setup)arm(p,1,.142+.027*flourish,.437+.017*flourish,.395,-.373,'fist')
    else if(move)arm(p,1,.347,.415+.131*invite,.188,-.521)
    else if(last)arm(p,1,.31+.073*answer,.273+.229*answer,.187,-.753,'point')
    else arm(p,1,.321+.095*sample,.383+.126*love,.189,-.192-.646*sample)
    blink(p,love*.87)
  },
  build(root){
    const envelope=stationery(root)
    const note=make(envelope,m=>{
      m.block('#f6d6a7',[0,0,0],[.266,.159,.011],.005)
      m.block(walnut,[-.025,.044,.007],[.164,.009,.005],.002)
      m.block(walnut,[0,.019,.007],[.213,.009,.005],.002)
      m.block(cherry,[.039,-.021,.008],[.103,.013,.005],.002,[0,0,.134])
    })
    const pen=make(root,m=>m.drum(walnut,[0,0,0],.011,.007,1))
    pen.name='Quill'
    const plume=make(root,m=>{
      m.tube(walnut,[[0,0,0],[.003,.066,0],[-.012,.161,0]],.01)
      m.ball('#9f1d54',[-.016,.163,0],[.046,.117,.017],[0,0,.218])
      m.ball('#fc7891',[.01,.156,.007],[.032,.101,.014],[0,0,.211])
      m.tube(gold,[[0,.054,0],[.003,.157,.021],[-.03,.255,0]],.005)
    })
    const nib=new Vector3(),line=new Vector3()
    return (a,{t,visible,setup,middle,move,last})=>{
      const reading=middle||move?ramp(t,.292,.483):0
      const toss=move?arc(t,.366,.622):0
      const seal=setup?accent(t,.471,.521,.589):0
      envelope.position.copy(a.left)
      envelope.position.x+=.073+.069*toss
      envelope.position.y+=.026+.059*toss-.021*seal
      envelope.position.z+=(a.human?.026:a.carved?.041:.048)+.047*toss
      envelope.rotation.set((setup?-.554:-.133)-.233*a.tilt,.096,.078+.147*toss)
      note.position.set(0,.101*reading,-.018)
      reveal(note,reading)
      reveal(envelope,visible*(last?ramp(t,.432,.598):1))
      // Derive the stroke at the surface of the moving paper first.
      // The actual fist sets the angle and length of the quill.
      const ink=setup?visible*(1-ramp(t,.459,.551)):0
      envelope.updateMatrix()
      nib.set(.061+.036*wave(t,6.148),.013+.012*wave(t,12.296),.012).applyMatrix4(envelope.matrix)
      shaft(pen,nib,a.right,line,ink)
      plume.position.copy(a.right)
      plume.quaternion.setFromUnitVectors(up,line)
      reveal(plume,ink)
    }
  },
}

const disguise:Routine={
  act(p,{t,setup,middle,move,take,last}){
    const up=masked(t,middle,take,last)
    const peer=take?accent(t,.342,.536,.749):move?ramp(t,.361,.68):0
    const surprise=middle?ramp(t,.356,.551):0
    const victory=last?ramp(t,.425,.611):0
    p.headYaw=setup?.287*wave(t-.099,1.017):move?.272*wave(t,1.41):take?.182*wave(t,2.431):-.218
    p.lookX=2.92*p.headYaw
    p.headRoll=.19*peer-.175*surprise-.112*victory
    p.headPitch=.204*peer-.163*victory
    p.pitch=.135*peer
    p.stretch=1+.083*peer+.133*surprise+.082*victory
    p.face=setup?'angry':middle?'oops':take?'neutral':last?'smile':'smug'
    arm(p,1,.341+.021*up,.317+.161*up,.283+.105*up,-.287,'fist')
    if(setup)arm(p,-1,-.4,.556,.208,.723)
    else if(middle)arm(p,-1,-.37,.384+.225*surprise,.17,.513)
    else if(last)arm(p,-1,-.369,.423+.227*victory,.109,.933)
    else arm(p,-1,-.357,.401+.158*peer,.139,.762,'point')
    blink(p,accent(t,.683,.718,.776))
  },
  build(root){
    const {place}=maskMount(root)
    return (a,{t,visible,middle,take,last})=>{
      const up=masked(t,middle,take,last)
      place(a.portrait?a.print:a.face,a.portrait,a.puppet,a.human,a.right,1,visible,up,a.tilt)
    }
  },
}

function masked(t:number,middle:boolean,take:boolean,last:boolean){
  if(middle)return 0
  const up=beat(t,.131,.319,.788,.91)
  if(last)return up*(1-ramp(t,.479,.677))
  if(take)return up*(1-beat(t,.314,.431,.52,.612))
  return up
}

const faint:Routine={
  act(p,{t,setup,middle,move,take,last}){
    const swoon=(middle||last)?beat(t,.353,.638,last?.682:.721,.84):0
    const fan=wave(t-.045,3.432)*beat(t,.231,.339,.619,.776)
    const judge=move?ramp(t,.229,.562):0
    const no=take?accent(t,.29,.464,.66):0
    const hey=last?accent(t,.594,.695,.77):0
    p.pitch=.139*judge-.094*swoon+.088*no
    p.roll=-.204*swoon+.097*hey
    p.headRoll=-.269*swoon+.153*judge+.109*fan
    p.headPitch=-.231*swoon+.343*judge-.084*no
    p.headYaw=take?.265*wave(t,1.621):setup?-.243*fan:move?.248*wave(t-.112,1.068):0
    p.lookX=2.65*p.headYaw
    p.lookY=-.79*judge
    p.stretch=1-.171*swoon+.221*hey-.092*judge+.091*no
    p.lift=.119*hey
    p.face=setup?'smug':move?'oops':take?'angry':hey>.286?'shock':'sad'
    blink(p,(1-hey)*swoon)
    arm(p,-1,-.439,.348+.056*fan+.069*swoon,.231,-.546,'fist')
    if(setup)arm(p,1,.319,.412,.234,-.838)
    else if(take)arm(p,1,.344,.591+.058*no,.17,-.97,'point')
    else if(move)arm(p,1,.284,.362-.098*judge,.157,-2.084,'point')
    else arm(p,1,.371,.42+.249*swoon,.217,-.773)
  },
  build(root){
    const {hinge,sticks}=fanKit(root)
    const mat=make(root,m=>{
      m.block('#742765',[0,.006,0],[.474,.012,.132],.005)
      m.block('#dd3c70',[0,.013,0],[.422,.005,.103],.002)
      for(let i=-2;i<=2;i++)m.block(gold,[i*.074,.017,0],[.046,.004,.046],.002,[0,.78,0])
      for(const s of sides)for(let i=-3;i<=3;i++)m.block(ivory,[s*.248,.004,i*.017],[.039,.006,.011],.003)
    },'matte')
    mat.position.set(0,.001,.374)
    return (a,{t,visible,move})=>{
      hinge.position.copy(a.left)
      hinge.position.z+=a.puppet?.053:.041
      const fan=wave(t-.045,3.432)*beat(t,.231,.339,.619,.776)
      const open=beat(t,.212,.355,.722,.899)
      hinge.rotation.set(-.111+.298*fan-(.181+.197*open)*a.tilt,.166,.301+.146*fan)
      for(const [i,blade] of sticks.entries())blade.rotation.z=(i-4)*(.009+.256*open)
      reveal(hinge,visible)
      reveal(mat,move?visible:0)
    }
  },
}

export const queens:Section={letter,disguise,faint}
