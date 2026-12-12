import { ExtrudeGeometry, Quaternion, Shape, Vector3 } from 'three'
import { accent, arc, beat, blink, ramp, wave } from '../choreography/motion'
import { flat, gold, make, reveal, sides } from '../props/frame'
import { amber, assembly, cherry, ivory, sky, shaft, walnut } from '../ru-props/helpers'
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
    p.headYaw=-.267*write-.341*invite+.472*answer
    p.headPitch=.192*(write+invite)-.174*love+.122*sample
    p.pitch=.074*sample-.071*love
    p.stretch=1+.124*love+.092*answer+(last?-.117*(1-answer):0)+.021*flourish
    p.face=setup?'oops':middle?t>.52?'kiss':'smile':move?'neutral':last&&t<.578?'sad':'smug'
    arm(p,-1,-.143+.073*love,.397+.162*love+.043*invite+.061*sample,.2+.094*sample,-.781)
    if(setup)arm(p,1,.152+.044*flourish,.481+.017*flourish,.192,-.373,'fist')
    else if(move)arm(p,1,.135,.448+.118*invite,.206,.69)
    else if(last)arm(p,1,.266-.174*answer,.273+.229*answer,.188,-.753,'point')
    else arm(p,1,.16+.142*sample,.427+.126*love,.189,.597*love-.646*sample)
    blink(p,love*.87)
  },
  build(root){
    const envelope=assembly(root,'From your greatest admirer')
    make(envelope,m=>{
      m.block('#fff1cb',[0,0,0],[.31,.192,.019],.006)
      for(const s of sides){
        m.tube('#d49167',[[s*.149,-.087,.014],[s*.064,-.027,.014],[0,.009,.014]],.004)
        m.tube('#dc875b',[[s*.15,.087,.013],[s*.071,.021,.013],[0,-.025,.013]],.006)
      }
      m.block('#da3967',[0,-.029,.019],[.065,.065,.009],.006,[0,0,.785])
      for(const s of sides)m.ball('#da3967',[s*.024,-.007,.02],[.024,.026,.008])
    },'matte')
    const note=make(envelope,m=>{
      m.block('#f6d6a7',[0,0,0],[.266,.159,.011],.005)
      m.block(walnut,[-.025,.044,.007],[.164,.009,.005],.002)
      m.block(walnut,[0,.019,.007],[.213,.009,.005],.002)
      m.block(cherry,[.039,-.021,.008],[.103,.013,.005],.002,[0,0,.134])
    })
    const plume=make(root,m=>{
      m.tube(walnut,[[0,0,0],[.054,.066,0],[.123,.161,0]],.009)
      m.ball('#9f1d54',[.127,.178,0],[.046,.101,.017],[0,0,-.647])
      m.ball('#fc7891',[.149,.172,.007],[.032,.092,.014],[0,0,-.641])
      m.tube(gold,[[.031,.034,0],[.106,.132,.021],[.181,.233,0]],.005)
    })
    return (a,{t,visible,setup,middle,move,last})=>{
      const reading=middle||move?ramp(t,.292,.483):0
      const toss=move?arc(t,.366,.622):0
      const seal=setup?accent(t,.471,.521,.589):0
      envelope.position.copy(a.left)
      envelope.position.x+=.073+.117*toss
      envelope.position.y+=.044+.101*toss-.021*seal
      if(move)envelope.position.y-=(a.puppet?.094:.059)*a.tilt
      envelope.position.z+=.111+.069*toss
      if(move&&a.puppet)envelope.position.z+=.033*a.tilt
      envelope.rotation.set((setup?-.741:-.133)-(move?.11:.322)*a.tilt,.096,.078+.147*toss)
      note.position.set(0,.101*reading,-.018)
      reveal(note,reading)
      reveal(envelope,visible*(last?ramp(t,.432,.598):1))
      plume.position.copy(a.right)
      plume.position.x-=.103
      plume.position.y-=.082
      plume.position.z+=.117
      plume.rotation.z=.04+.131*wave(t,6.148)
      reveal(plume,setup?visible*(1-ramp(t,.459,.551)):0)
    }
  },
}

const disguise:Routine={
  act(p,{t,setup,middle,move,take,last}){
    const up=masked(t,middle,take,last)
    const peer=take?accent(t,.342,.536,.749):move?ramp(t,.361,.68):0
    const surprise=middle?ramp(t,.356,.551):0
    const victory=last?ramp(t,.425,.611):0
    p.headYaw=setup?.511*wave(t-.099,1.017):move?.49*wave(t,1.41):take?.182*wave(t,2.431):-.218
    p.headRoll=.19*peer-.175*surprise-.112*victory
    p.headPitch=.204*peer-.163*victory
    p.pitch=.135*peer
    p.stretch=1+.083*peer+.133*surprise+.082*victory
    p.face=setup?'angry':middle?'oops':take?'neutral':last?'smile':'smug'
    arm(p,1,.277-.069*up,.327+.243*up,.192+.099*up,-.287,'fist')
    if(setup)arm(p,-1,-.198,.556,.208,.723)
    else if(middle)arm(p,-1,-.233,.384+.225*surprise,.17,.513)
    else if(last)arm(p,-1,-.26,.423+.227*victory,.109,.933)
    else arm(p,-1,-.268,.401+.158*peer,.139,.762,'point')
    blink(p,accent(t,.683,.718,.776))
  },
  build(root){
    const mask=make(root,m=>{
      for(const s of sides){
        m.ring('#5c247b',[.09*s,0,0],.079,.029,flat)
        m.ring(gold,[.09*s,0,.018],.066,.008,flat)
        m.ball('#732492',[.17*s,.055,0],[.037,.093,.021],[0,0,-s*.678])
        m.ball('#ce2775',[.192*s,.079,.013],[.018,.056,.014],[0,0,-s*.689])
        m.ball(amber,[.168*s,.022,.03],.013)
      }
      m.ball('#6c195d',[0,-.01,0],[.027,.043,.019])
      m.ball(sky,[0,.008,.019],[.019,.024,.009])
    })
    const rod=make(root,m=>m.drum('#c99c3f',[0,0,0],.01,.013,1))
    const point=new Vector3(),target=new Vector3(),dir=new Vector3(),q=new Quaternion()
    return (a,{t,visible,middle,take,last})=>{
      const up=masked(t,middle,take,last)
      const size=a.carved?.753:a.human?.714:1.062
      target.set(0,.005,a.puppet?.302:a.carved?.071:.193).applyMatrix4(a.face)
      q.setFromRotationMatrix(a.face).normalize()
      mask.position.copy(a.right)
      mask.position.x-=.116
      mask.position.y+=.086
      mask.position.z+=.053
      mask.position.lerp(target,up)
      mask.rotation.set(-.227-.364*a.tilt,-.036,-.155)
      mask.quaternion.slerp(q,up)
      reveal(mask,visible*size)
      point.set(.168*size*visible,-.019,0).applyQuaternion(mask.quaternion).add(mask.position)
      shaft(rod,a.right,point,dir,visible)
      rod.scale.y*=visible
    }
  },
}

function masked(t:number,middle:boolean,take:boolean,last:boolean){
  if(middle)return 0
  const up=ramp(t,.131,.319)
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
    p.headYaw=take?.343*wave(t,1.621):setup?-.363*fan:move?.44*wave(t-.112,1.068):0
    p.stretch=1-.171*swoon+.221*hey-.092*judge+.091*no
    p.lift=.119*hey
    p.face=setup?'smug':move?'oops':take?'angry':hey>.286?'shock':'sad'
    blink(p,(1-hey)*swoon)
    arm(p,-1,-.261,.418+.056*fan+.079*swoon,.171,-.546,'fist')
    if(setup)arm(p,1,.253,.412,.234,-.838)
    else if(take)arm(p,1,.344,.591+.058*no,.17,-.97,'point')
    else if(move)arm(p,1,.284,.362-.098*judge,.157,-2.084,'point')
    else arm(p,1,.166,.469+.24*swoon,.222,.773)
  },
  build(root){
    const hinge=assembly(root,'One faint per customer')
    const fabric=new Shape()
    fabric.moveTo(-.009,.048)
    fabric.lineTo(-.036,.211)
    fabric.quadraticCurveTo(0,.227,.036,.211)
    fabric.lineTo(.009,.048)
    fabric.closePath()
    const shape=new ExtrudeGeometry(fabric,{depth:.004,bevelEnabled:false,curveSegments:4})
    const sticks=Array.from({length:9},(_,i)=>{
      const rib=make(hinge,m=>{
        m.stamp(shape,i%2?'#eb4f60':'#a90f4b')
        m.block('#efb65a',[0,.092,.004],[.009,.184,.009],.003)
        m.ball(ivory,[0,.182,.009],[.013,.023,.005])
        m.ball(amber,[0,.211,.006],.009)
      })
      rib.position.z=-i*.0048
      return rib
    })
    shape.dispose()
    make(hinge,m=>m.ball(gold,[0,0,.007],.023))
    const mat=make(root,m=>{
      m.block('#742765',[0,.006,0],[.474,.012,.132],.005)
      m.block('#dd3c70',[0,.013,0],[.422,.005,.103],.002)
      for(let i=-2;i<=2;i++)m.block(gold,[i*.074,.017,0],[.046,.004,.046],.002,[0,.78,0])
      for(const s of sides)for(let i=-3;i<=3;i++)m.block(ivory,[s*.248,.004,i*.017],[.039,.006,.011],.003)
    },'matte')
    mat.position.z=.374
    return (a,{t,visible,move})=>{
      hinge.position.copy(a.left)
      hinge.position.z+=.091
      const fan=wave(t-.045,3.432)*beat(t,.231,.339,.619,.776)
      const open=beat(t,.212,.355,.722,.899)
      if(move&&a.puppet){
        hinge.position.y-=.081+.026*a.tilt
        hinge.position.x-=.021
      }
      hinge.rotation.set(-.111+.298*fan-(.181+.197*open)*a.tilt,.166,(move?.179:-.053)+.146*fan)
      for(const [i,blade] of sticks.entries())blade.rotation.z=(i-4)*(.009+.256*open)
      reveal(hinge,visible)
      reveal(mat,move?visible:0)
    }
  },
}

export const queens:Section={letter,disguise,faint}
