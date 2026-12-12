import { Vector3 } from 'three'
import { accent, beat, ramp, wave } from '../choreography/motion'
import { flat, gold, make, reveal, sides } from '../props/frame'
import { amber, assembly, cherry, coal, ivory, teal, up, walnut } from '../ru-props/helpers'
import type { Book, Build } from './marks-frame'

const fence:Build=root=>{
  const pickets=assembly(root,'The fence')
  pickets.position.set(-.077,.005,.425)
  pickets.rotation.y=-.874
  make(pickets,m=>{
    for(let i=-2;i<=2;i++){
      m.block('#bc703c',[i*.087,.123,0],[.066,.244,.04],.007)
      m.block('#de9356',[i*.087,.239,0],[.048,.048,.04],.005,[0,0,.785])
    }
    for(const h of [.076,.191]){
      m.block('#f7ae6b',[0,h,.027],[.443,.038,.036],.005)
      for(let i=-2;i<=2;i++)m.ball(coal,[i*.087,h,.046],.008)
    }
  },'wood')
  const crowd=Array.from({length:3},(_,i)=>{
    const body=assembly(root,'No volunteers')
    make(body,m=>{
      m.lathe(ivory,[[0,.001],[.069,.001],[.07,.019],[.047,.037],[.026,.084],[.046,.094],[.034,.108],[0,.108]],undefined,flat,14)
      m.ring([cherry,teal,amber][i],[0,.094,0],.044,.013)
      m.ring(walnut,[0,.016,0],.064,.007)
    })
    const head=make(body,m=>{
      m.ball(ivory,[0,0,0],.059)
      for(const s of sides){
        m.ball(coal,[s*.021,.008,.054],[.008,.013,.005])
        m.block(coal,[s*.021,.024,.054],[.024,.007,.008],.003,[0,0,s*.276])
      }
      m.block(coal,[0,-.016,.057],[.026,.007,.005],.003)
    })
    head.position.y=.15
    return {body,head,i}
  })
  return t=>{
    reveal(pickets,ramp(t,1.077,1.302))
    for(const {body,head,i} of crowd){
      const u=t-i*.159
      const refuse=beat(u,1.93,2.121,2.614,2.941)
      const march=ramp(u,1.147,1.819)
      const stamps=Math.abs(wave(march,1.5))
      body.position.set(.171+i*.207+.392*(1-march),.005+.042*stamps,.475+i*.029)
      body.rotation.y=-.83+.786*ramp(u,1.853,2.168)-.628*ramp(u,3.738,4.354)
      head.rotation.y=.915*wave(u-2.154,2.2)*refuse
      head.rotation.x=-.35*accent(u,4.233,4.546,4.838)
      reveal(body,ramp(u,1.11,1.326))
    }
  }
}

const slate:Build=root=>{
  const board=assembly(root,'Wake me on take eight')
  const arm=assembly(board,'Clapper')
  arm.position.set(-.208,.044,0)
  make(board,m=>{
    m.block('#192531',[0,-.059,0],[.444,.224,.037],.011)
    m.block('#e1d6bb',[0,.004,.018],[.441,.039,.012],.005)
    m.block(ivory,[0,-.099,.018],[.411,.007,.009],.002)
    for(const s of sides)m.block(ivory,[.072*s,-.127,.02],[.007,.054,.009],.002)
    for(let i=-2;i<=2;i++)m.block(coal,[i*.078,.005,.027],[.046,.041,.009],.003,[0,0,.367])
    m.ring(ivory,[-.119,-.061,.02],.015,.006,flat)
    m.ring(ivory,[-.119,-.035,.02],.012,.006,flat)
    m.block(ivory,[.058,-.051,.019],[.195,.018,.009],.004)
    m.ball(cherry,[.168,-.128,.02],.014)
  },'matte')
  make(arm,m=>{
    m.block(coal,[.209,0,0],[.444,.047,.046],.007)
    for(let i=-2;i<=2;i++)m.block(ivory,[.209+i*.078,0,.024],[.039,.041,.009],.003,[0,0,-.373])
    m.ball(gold,[.009,0,.019],[.015,.014,.013])
  })
  return (t,a)=>{
    const open=beat(t,.065,.352,.529,.641)+beat(t,3.429,3.694,3.772,3.877)
    board.position.copy(a.middle)
    board.position.y-=.012
    board.position.z+=.1
    board.rotation.set(-.066,.202,-.043)
    arm.rotation.z=.488*open
    reveal(board,beat(t,.056,.244,1.631,1.932)+ramp(t,3.357,3.619))
  }
}

const bronze:Build=root=>{
  const sketch=make(root,m=>{
    m.block(teal,[0,0,0],[.354,.024,.248],.011)
    m.block('#fff1cb',[0,.015,0],[.342,.018,.217],.006)
    for(let i=0;i<6;i++)m.ring(coal,[-.135+i*.054,.008,-.115],.016,.005,[0,1.57,0])
    for(let i=0;i<3;i++)m.block('#464f5e',[.025,.025,.051-i*.048],[.213-.025*i,.006,.011],.002)
  },'matte')
  const pencil=make(root,m=>{
    m.drum(amber,[0,.063,0],.018,.018,.286,flat,7)
    m.drum('#ffd9a0',[0,-.094,0],.018,.004,.037)
    m.drum(coal,[0,-.111,0],.006,.001,.015)
    m.drum('#c6d5e3',[0,.181,0],.021,.021,.026)
    m.drum(cherry,[0,.212,0],.018,.018,.037)
  })
  const king=assembly(root,'The prompt delivery')
  const tip=new Vector3(),toward=new Vector3()
  king.position.set(0,.006,.103)
  make(king,m=>{
    m.block('#285754',[0,.033,0],[.342,.061,.273],.016)
    m.block('#436c63',[0,.079,0],[.29,.056,.226],.014)
    m.block('#184d54',[0,.113,0],[.322,.026,.251],.009)
    m.block(gold,[0,.075,.114],[.182,.031,.009],.005)
    for(const s of sides)m.ball(walnut,[.069*s,.077,.119],.006)
  })
  make(king,m=>{
    m.lathe('#cd7437',[[0,.119],[.124,.119],[.138,.148],[.113,.169],[.086,.178],[.077,.204],[.043,.312],[.079,.352],[.084,.362],[.044,.38],[0,.393]])
    m.ball('#dd8547',[0,.422,0],.075)
    m.ring(gold,[0,.451,0],.079,.012)
    m.drum('#bf6d32',[0,.484,0],.105,.079,.06)
    m.ring('#e1a456',[0,.514,0],.099,.009)
    m.block(gold,[0,.554,0],[.027,.095,.024],.006)
    m.block(gold,[0,.561,0],[.078,.025,.025],.005)
    m.ring(gold,[0,.17,0],.111,.007)
    m.ring(gold,[0,.359,0],.081,.006)
  },'metal')
  return (t,_a,b)=>{
    const write=beat(t,.742,.971,2.881,3.148)
    sketch.position.copy(b.inside)
    sketch.position.y-=.029
    sketch.position.x+=.097
    sketch.position.z+=.076
    sketch.rotation.set(.097,-.205,.012)
    tip.set(.086+.034*wave(t,3.511),.026,.018+.05*wave(t,1.022))
    tip.applyQuaternion(sketch.quaternion).add(sketch.position)
    toward.subVectors(b.outside,tip)
    toward.z+=.05
    toward.y+=.025
    pencil.quaternion.setFromUnitVectors(up,toward.normalize())
    pencil.position.copy(tip).addScaledVector(toward,.119)
    reveal(sketch,write)
    reveal(pencil,write)
    const rise=ramp(t,4.319,4.674)
    const bounce=accent(t,4.595,4.671,4.792)
    king.visible=rise>.004
    king.scale.set(rise,rise+.066*bounce,rise)
    king.rotation.y=.6*(1-rise)
  }
}

export const theatre:Book={
  'counting-pawns':fence,
  'screen-test':slate,
  'monument':bronze,
}
