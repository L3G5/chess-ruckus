import { PlaneGeometry, Vector3 } from 'three'
import { accent, beat, ramp, wave } from '../choreography/motion'
import { face, flat, gold, make, reveal, sides } from '../props/frame'
import { amber, assembly, cherry, coal, ivory, teal, up } from '../ru-props/helpers'
import type { Build } from './index'

const paper='#fff6dc'
export const textbook:Build=root=>{
  const book=assembly(root,'Chess for beginners')
  const square=new PlaneGeometry(.0216,.0216)
  for(const s of sides){
    const leaf=assembly(book,s===-1?'Diagram':'Annotation')
    leaf.rotation.y=-s*.153
    make(leaf,m=>{
      m.block('#ae2037',[s*.111,0,-.017],[.233,.288,.027],.009)
      m.block('#c89d67',[s*.109,0,.002],[.215,.272,.024],.007)
      m.block(paper,[s*.108,0,.016],[.212,.27,.014],.006)
      m.block(teal,[s*.11,.109,.024],[.158,.013,.004],.002)
      m.block('#6f6673',[s*.105,-.107,.024],[.103,.008,.003],.001)
      if(s!==-1)return
      m.block('#ffcb8b',[-.109,0,.023],[.176,.176,.003],.001)
      for(let x=0;x<8;x++)for(let y=0;y<8;y++)if((x+y)%2===0){
        m.stamp(square,'#24444b',[-.109+(x-3.5)*.0216,(y-3.5)*.0216,.026])
      }
    },'matte')
  }
  square.dispose()
  make(book,m=>{
    m.block('#deac6f',[0,0,.023],[.009,.261,.007],.003)
    m.block('#dd213e',[.026,-.143,.008],[.027,.062,.006],.002,[0,0,.124])
  })
  const marks=sides.map(s=>{
    const mark=make(book,m=>{
      const red='#c40c29'
      m.tube(red,[[-.03,.035,0],[-.02,.056,0],[.014,.058,0],[.026,.032,0],[.004,.006,0],[0,-.017,0]],.011,6,14)
      m.ball(red,[0,-.054,0],.015)
    },'matte')
    mark.position.set(.109+s*.046,0,.047+s*.007)
    mark.rotation.y=-.153
    mark.name=s===-1?'First question':'Second question'
    return {mark,when:s===-1?5.37:5.61}
  })
  return (t,a)=>{
    const show=beat(t,.911,1.267,1.478,1.872)+ramp(t,5.112,5.37)
    book.position.copy(a.middle)
    book.position.y-=.049+(a.human?.009:.057)*beat(t,.029,.225,1.496,1.846)
    book.position.z+=.106
    book.rotation.set(-.573+.284*show,.236-.191*show,.026)
    for(const {mark,when} of marks){
      reveal(mark,ramp(t,when-.079,when)+.167*accent(t,when-.034,when+.015,when+.097))
    }
  }
}

export const portrait:Build=root=>{
  const body=assembly(root,'Press camera')
  const chrome='#b8d6e1',leather='#452438'
  make(body,m=>{
    m.block(leather,[0,0,0],[.369,.206,.129],.027)
    for(const s of sides){
      m.block(chrome,[0,s*.091,.001],[.369,.035,.132],.012)
      m.block(coal,[s*.151,-.004,-.043],[.052,.159,.11],.022)
      m.drum(coal,[s*.129,.118,0],.034,.034,.024,flat,16)
    }
    m.block(chrome,[-.023,.112,0],[.121,.069,.116],.014)
    m.block(coal,[-.023,.118,.055],[.084,.039,.018],.005)
    m.block('#7dcceb',[-.023,.118,.065],[.056,.026,.006],.003)
    m.ball(cherry,[-.139,.029,.066],.019)
    m.drum(coal,[0,0,.097],.1,.102,.09,face)
    m.ring(gold,[0,0,.106],.099,.006,flat)
    m.ring(chrome,[0,0,.143],.093,.008,flat)
    m.ball('#125586',[0,0,.144],[.078,.078,.022])
    m.ball('#161528',[0,0,.155],[.057,.057,.017])
    m.ball('#cffcfc',[-.021,.028,.172],[.022,.012,.005],[0,0,.567])
    m.tube(chrome,[[-.144,.049,0],[-.217,.064,0],[-.221,.165,.021]],.014)
    m.lathe(chrome,[[0,-.034],[.04,-.023],[.08,.011],[.098,.04],[.092,.046],[.056,.018],[0,.011]],
      [-.221,.166,.009],face)
    m.ring(coal,[-.221,.166,.048],.096,.006,flat)
    m.ball('#fff6ca',[-.221,.166,.052],.049)
  })
  const flash=make(body,m=>{
    for(let i=0;i<8;i++){
      const angle=i*Math.PI/8
      m.ball(i%2?ivory:'#ffffff',[0,0,0],[.019,i%2?.176:.255,.012],[0,0,angle])
    }
    m.ball('#fffde4',[0,0,.014],[.093,.093,.046])
  })
  flash.position.set(-.221,.166,.116)
  flash.name='Flash'
  // Overexpose the bulb without lighting the whole theatre. Its color
  // attribute belongs to this mesh and shares the actors' finish.
  const colors=flash.geometry.attributes.color
  for(let i=0;i<colors.count;i++)colors.setXYZ(i,4,3.85,3.214)
  flash.castShadow=false
  return (t,a)=>{
    const click=accent(t,4.167,4.224,4.344)
    const aim=beat(t,2.776,3.426,4.437,4.826)
    body.position.copy(a.middle)
    body.position.y-=a.human?.069:.083
    body.position.z+=.152
    body.rotation.set(-.121-.079*click,.343+.127*aim,.047*aim)
    reveal(flash,click)
  }
}

export const cough:Build=root=>{
  const pad=assembly(root,'Prescription')
  make(pad,m=>{
    m.block(teal,[0,0,0],[.238,.27,.027],.012)
    m.block(paper,[0,-.003,.017],[.216,.242,.012],.004)
    for(let i=0;i<5;i++)m.ring(coal,[-.088+.044*i,.128,.009],.019,.005,[0,1.57,0],12)
    m.block(teal,[-.069,.076,.024],[.048,.017,.005],.002)
    m.block(teal,[-.069,.076,.024],[.017,.048,.005],.002)
    m.block('#517298',[.037,.077,.024],[.11,.011,.005],.002)
  },'matte')
  const lines=[0,1].map(i=>{
    const line=make(pad,m=>{
      m.tube('#274369',[[0,.004,0],[.016,.019,0],[.025,-.007,0],[.053,.016,0],[.079,.006,0],
        [.093,.019,0],[.109,-.003,0],[.162,.001,0]],.006,6,19)
    },'matte')
    line.position.set(-.082,.011-i*.067,.028)
    line.name='Puzzle '+(i+1)
    return line
  })
  const pencil=make(root,m=>{
    m.drum(amber,[0,.161,0],.015,.015,.247,flat,6)
    m.drum('#eca667',[0,.024,0],.015,.004,.031)
    m.drum(coal,[0,.006,0],.007,.001,.012)
    m.drum(cherry,[0,.294,0],.016,.016,.032)
    m.drum(gold,[0,.273,0],.018,.018,.018)
  })
  pencil.name='Pencil'
  const direction=new Vector3()
  return (t,a)=>{
    const note=beat(t,3.641,4.106,4.547,4.808)
    const present=beat(t,4.536,4.842,5.608,6.19)
    pad.position.copy(a.outside)
    pad.position.x+=.052+.046*present
    pad.position.y-=.028+.057*note
    pad.position.z+=.088
    pad.rotation.set(-.34-.91*note,.183+.236*present,-.118+.172*present)
    const first=ramp(t,4.087,4.232),second=ramp(t,4.341,4.487)
    for(const [i,o] of lines.entries()){
      o.scale.x=i?second:first
      o.visible=o.scale.x>.005
    }
    const down=ramp(t,4.236,4.327)
    pencil.position.set(-.082+.162*(first-down+second),.017-.067*down+.013*wave(t,14),
      .031+.021*accent(t,4.232,4.278,4.341))
    pencil.position.applyQuaternion(pad.quaternion).add(pad.position)
    direction.subVectors(a.inside,pencil.position)
    direction.y+=.042
    direction.z+=.066
    pencil.quaternion.setFromUnitVectors(up,direction.normalize())
    reveal(pencil,beat(t,3.97,4.082,4.492,4.627))
  }
}
