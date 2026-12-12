import { Vector3 } from 'three'
import { tau } from '../../src/art/sculpt'
import { accent, beat, ramp, wave } from '../choreography/motion'
import { across, face, flat, gold, make, reveal, sides } from '../props/frame'
import { amber, assembly, cherry, coal, ivory, shaft, teal, walnut } from '../ru-props/helpers'
import type { Book, Build } from './marks-frame'

const clock:Build=root=>{
  const body=assembly(root,'Midnight chess clock')
  body.position.set(0,.015,.309)
  make(body,m=>{
    m.block('#661f2c',[0,.131,0],[.564,.248,.177],.032)
    m.block('#411b21',[0,.01,0],[.595,.044,.212],.013)
    m.block(gold,[0,.025,.104],[.557,.01,.009],.003)
    for(const s of sides){
      const x=.138*s
      m.drum(gold,[x,.136,.092],.115,.115,.018,face)
      m.drum(ivory,[x,.136,.103],.105,.107,.012,face)
      m.ring(coal,[x,.136,.11],.105,.0055,flat)
      for(let i=0;i<12;i++){
        const u=tau*i/12
        m.block(coal,[x+.088*Math.sin(u),.136+.088*Math.cos(u),.11],[.01,i%3?.014:.027,.005],.002,[0,0,-u])
      }
      m.drum(gold,[.18*s,.253,0],.052,.06,.014)
      m.ball(coal,[x,.136,.129],.013)
    }
    m.block(gold,[0,.199,.09],[.029,.029,.013],.004,[0,0,.785])
  },'wood')
  const units=sides.map(s=>{
    const plunger=make(body,m=>{
      m.drum(coal,[0,-.029,0],.021,.021,.05)
      m.drum('#aa1827',[0,-.005,0],.064,.069,.024)
      m.drum(cherry,[0,.008,0],.061,.066,.015)
    })
    const minute=make(body,m=>{
      m.block(coal,[0,.032,0],[.013,.101,.009],.004)
      m.block(cherry,[0,.065,.005],[.012,.048,.006],.003)
    })
    const hour=make(body,m=>m.block(coal,[0,.02,0],[.021,.066,.009],.004))
    const pilot=make(body,m=>m.ball('#68ff54',[0,0,0],[.025,.014,.015]))
    const label=s===-1?'Left':'Right'
    minute.name=label+' minute'
    plunger.name=label+' button'
    pilot.name=label+' indicator'
    hour.position.set(.138*s,.136,.115)
    minute.position.set(.138*s,.136,.124)
    pilot.position.set(.138*s,.243,.115)
    return {plunger,minute,hour,pilot,s}
  })
  return t=>{
    const transfer=ramp(t,2.403,2.522)
    for(const {plunger,minute,hour,pilot,s} of units){
      const engaged=s===-1?1-transfer:transfer
      const elapsed=s===-1?Math.min(t,2.461):Math.max(0,t-2.461)
      const tick=elapsed*4.26
      const steps=Math.floor(tick)+ramp(tick%1,.71,.995)
      minute.rotation.z=-.178-steps*tau/12
      hour.rotation.z=s*.81-steps*tau/144
      plunger.position.set(s*.18,.275+.042*engaged,0)
      reveal(pilot,engaged)
    }
  }
}

const radiator:Build=root=>{
  const pipes=assembly(root,'The percussion section')
  pipes.position.set(-.939,.008,.334)
  make(pipes,m=>{
    for(const y of [.085,.327])m.drum('#68757e',[0,y,0],.029,.029,.433,across)
    for(const side of sides)m.block('#465461',[side*.12,.038,0],[.061,.075,.102],.014)
    m.block('#465461',[-.223,.329,0],[.057,.056,.055],.009)
    m.drum(gold,[-.223,.364,0],.015,.015,.061)
    m.ring(cherry,[-.223,.398,0],.054,.013)
    m.drum(cherry,[-.223,.397,0],.012,.012,.101,across)
  },'metal')
  const ribs=Array.from({length:5},(_,i)=>{
    const rib=make(pipes,m=>{
      m.block('#c6e2d9',[0,.216,0],[.063,.322,.121],.028)
      m.block('#60848b',[0,.219,.058],[.023,.232,.01],.004)
      m.block('#edf4e0',[.006,.223,.064],[.013,.223,.009],.004)
    })
    rib.position.x=(i-2)*.078
    return rib
  })
  return t=>{
    reveal(pipes,ramp(t,1.768,2.086))
    for(let i=0;i<ribs.length;i++){
      const p=t-Math.abs(2-i)*.015
      const knock=accent(p,2.131,2.18,2.29)+accent(p,2.362,2.411,2.515)
        +accent(p,2.587,2.636,2.752)+accent(p,3.19,3.239,3.484)
      const vibration=knock*wave(p,9)
      ribs[i].position.y=-.018*knock+.012*vibration
      ribs[i].rotation.z=.049*vibration
    }
  }
}

const kitchen:Build=root=>{
  const bay=assembly(root,'Kitchen window')
  bay.position.set(-1.11,.005,-.166)
  bay.rotation.y=.27
  make(bay,m=>{
    m.block('#154451',[0,.38,0],[.403,.762,.142],.025)
    m.block('#11152f',[0,.477,.071],[.338,.475,.013],.003)
    m.block('#6db5b2',[0,.594,.095],[.318,.021,.028],.005)
    m.block('#6db5b2',[0,.65,.093],[.019,.126,.028],.003)
    for(const side of sides){
      m.block('#84cebe',[side*.186,.489,.088],[.032,.478,.036],.009)
      m.block('#b4f2ea',[side*.145,.663,.083],[.011,.066,.006],.002,[0,0,-.485])
    }
    m.block(ivory,[0,.284,.161],[.445,.046,.264],.009)
    m.block(teal,[0,.024,.032],[.423,.044,.185],.008)
    for(const y of [.086,.152,.218])m.block('#235268',[0,y,.079],[.37,.052,.02],.004)
    m.block(ivory,[0,.742,.076],[.442,.063,.121],.014)
  },'wood')
  const cup=assembly(bay,'A very royal teacup')
  cup.position.set(-.035,.312,.18)
  cup.scale.setScalar(1.17)
  make(cup,m=>{
    m.drum(ivory,[0,.009,0],.124,.088,.016)
    m.ring(gold,[0,.018,0],.119,.005)
    m.lathe('#f3ebcc',[[0,.017],[.046,.017],[.057,.031],[.074,.099],[.074,.114],[.066,.115],[.058,.074],[0,.074]])
    m.drum('#82412b',[0,.101,0],.064,.064,.004)
    m.ring(gold,[0,.113,0],.073,.005)
    m.ring('#2863cc',[0,.044,0],.059,.008)
    m.ring(ivory,[.083,.078,0],.031,.01,flat)
    m.ball('#2863cc',[0,.076,.071],[.017,.019,.005])
  })
  const spoon=make(cup,m=>{
    m.drum('#cedee3',[0,.083,0],.011,.009,.194)
    m.ball('#f0f9ff',[0,.18,0],[.022,.036,.011])
  },'metal')
  spoon.position.y=.101
  return t=>{
    const clang=accent(t,2.747,2.88,3.194)
    const startle=beat(t,2.69,2.821,2.884,3.05)
    spoon.rotation.z=-.45+1.26*startle+clang*.627*wave(t-2.847,6.7)
    cup.position.y=.312+.051*clang
    cup.rotation.z=clang*.243*wave(t-2.847,4.6)
  }
}

const eyeTest:Build=root=>{
  const chart=assembly(root,'Optician’s chart')
  chart.position.set(0,.012,-.215)
  chart.rotation.set(-.097,.105,0)
  make(chart,m=>{
    m.block(walnut,[0,.024,0],[.331,.042,.145],.012)
    m.drum('#9c511d',[0,.212,0],.018,.023,.377)
    m.drum(gold,[0,.218,0],.03,.027,.037)
    m.block('#285e5f',[0,.586,0],[.443,.59,.055],.019)
    m.block('#fff7de',[0,.586,.03],[.406,.55,.017],.006)
    for(const s of sides)m.ball(gold,[.175*s,.838,.044],.009)
    // A tumbling E remains legible in either language.
    const rows=[[1,.11,.761],[2,.077,.632],[3,.05,.529],[4,.035,.445]]
    for(const [row,h,y] of rows)for(let i=0;i<row;i++){
      const x=(i-(row-1)/2)*h*1.883
      const a=Math.PI*.5*((i+row*3+1)%4)
      const mark=(dx:number,dy:number,w:number,b:number)=>{
        const u=dx*h,v=dy*h
        m.block(coal,[x+u*Math.cos(a)-v*Math.sin(a),y+u*Math.sin(a)+v*Math.cos(a),.041],
          [h*w,h*b,.006],.001,[0,0,a])
      }
      mark(-.36,0,.22,1)
      for(const k of [-1,0,1])mark(.087,.397*k,.684,.206)
    }
    m.block(cherry,[0,.488,.041],[.339,.009,.007],.003)
    m.block(teal,[0,.407,.041],[.339,.009,.007],.003)
    for(let i=-2;i<=2;i++)m.ball(coal,[i*.054,.371,.04],[.012,.011,.005])
  },'matte')
  const spectacle=make(root,m=>{
    for(const s of sides){
      m.ring('#823527',[.084*s,0,0],.079,.013,flat)
      m.ring('#ffd177',[.084*s,0,.011],.079,.005,flat)
      m.tube('#823527',[[.155*s,.017,.002],[.184*s,.018,-.021],[.188*s,.01,-.132],[.171*s,-.011,-.187]],.008)
      m.ball(amber,[s*.161,.022,.004],.013)
    }
    m.tube(gold,[[-.011,.013,.003],[0,.018,.013],[.011,.013,.003]],.009)
  })
  spectacle.matrixAutoUpdate=false
  // Hands alone leave the carved eyes well above the fingers. Let each
  // gesture bring up its own paddle. The patient keeps the first one.
  const covers=sides.map(s=>{
    const pad=make(root,m=>{
      m.drum('#0c5362',[0,0,0],.079,.089,.029,face)
      m.ring(ivory,[0,0,.011],.077,.009,flat)
      m.drum(coal,[0,0,.013],.068,.068,.006,face)
    })
    const handle=make(root,m=>m.drum('#077387',[0,0,0],.018,.014,1))
    pad.name=s===1?'Left eye':'Right eye'
    return {s,pad,handle}
  })
  const mark=new Vector3(),dir=new Vector3()
  return (t,a,b)=>{
    const human=a.human, large=a.style==='festival'
    spectacle.position.set(0,large?.003:-.007,large?.303:human?.187:.067)
    spectacle.scale.setScalar(large?1.115:human?.739:.852)
    spectacle.updateMatrix()
    spectacle.matrix.premultiply(a.face)
    spectacle.matrixWorldNeedsUpdate=true
    for(const {s,pad,handle} of covers){
      const where=s===1?.359:2.269
      const appear=ramp(t,where-.072,where+.135)
      const raise=ramp(t,where,where+.45)
      const hand=s===1?b.outside:b.inside
      mark.set(s*(large?.094:human?.067:.074),.009,large?.35:human?.247:.112).applyMatrix4(b.face)
      pad.position.copy(hand)
      pad.position.y+=.136
      pad.position.z+=.021
      pad.position.lerp(mark,raise)
      pad.quaternion.setFromRotationMatrix(b.face)
      pad.quaternion.normalize()
      reveal(pad,appear*(large?1.066:human?.733:.831))
      shaft(handle,hand,pad.position,dir,appear)
    }
  }
}

export const rhythm:Book={
  'lights-out':clock,
  'quiet-hours':radiator,
  'anybody-home':kitchen,
  'eye-test':eyeTest,
}
