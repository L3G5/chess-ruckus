import { tau } from '../../src/art/sculpt'
import { accent, arc, beat, phase, ramp, wave } from '../choreography/motion'
import { across, flat, gold, make, reveal, sides } from '../props/frame'
import { amber, assembly, cherry, coal, ivory, mint, sky, teal, walnut } from '../ru-props/helpers'
import type { Book, Build } from './marks-frame'

const file:Build=root=>{
  const board=assembly(root,'Proof of residence')
  make(board,m=>{
    m.block('#823517',[0,0,0],[.467,.024,.321],.009)
    m.block('#ffefa6',[0,.017,0],[.448,.018,.304],.005)
    m.block(ivory,[0,.032,0],[.428,.013,.282],.004)
    m.block('#9e8d69',[0,.03,-.137],[.118,.029,.053],.012)
    m.drum(gold,[0,.041,-.142],.013,.013,.085,across)
    m.block('#3d5c77',[0,.04,-.085],[.344,.004,.018],.001)
    for(let i=0;i<4;i++)m.block('#69818b',[.075,.04,-.033+.032*i],[.188-.015*i,.004,.012],.001)
  })
  const stamp=make(root,m=>{
    m.block('#e62b28',[0,-.066,0],[.125,.017,.099],.006)
    m.block('#622218',[0,-.052,0],[.139,.024,.118],.008)
    m.drum(walnut,[0,-.028,0],.021,.039,.038)
    m.drum(gold,[0,-.012,0],.035,.035,.012)
    m.ball(cherry,[0,.031,0],[.049,.058,.043])
  })
  const seals=[0,1].map(i=>make(board,m=>{
    const x=-.154+.094*i
    m.ring(cherry,[x,.041,.03],.042,.008)
    m.drum(cherry,[x,.041,.03],.019,.019,.005)
  }))
  return (t,a)=>{
    const change=ramp(t,4.15,4.591)
    const arrival=ramp(t,.025,.216)
    const thump=accent(t,.497,.573,.753)+accent(t,2.34,2.46,2.619)
    board.position.copy(a.inside)
    board.position.x-=.187
    board.position.y-=.105
    board.position.z+=.101
    board.position.x+=change*(a.outside.x+.116-board.position.x)
    board.position.y+=change*(a.outside.y-.028-board.position.y)
    board.position.z+=change*(a.outside.z+.107-board.position.z)
    board.rotation.set(.107+1.079*change,.188-.368*change,-.053*thump)
    stamp.position.copy(a.outside)
    stamp.position.x+=.051+ramp(t,1.39,1.985)*.087
    stamp.position.z+=.071
    stamp.position.y+=.018
    stamp.rotation.set(.065,.219,.11-.11*thump)
    reveal(board,arrival)
    reveal(stamp,beat(t,.106,.254,4.046,4.249))
    for(const [i,seal] of seals.entries())seal.visible=t>=(i===0?.573:2.46)
  }
}

const drink:Build=root=>{
  const glass=assembly(root,'Enamel garden mug')
  make(glass,m=>{
    m.lathe('#e3f7fb',[[0,-.078],[.071,-.078],[.079,-.063],[.085,.084],[.077,.084],[.071,-.069],[0,-.069]])
    m.ring('#154e8a',[0,.087,0],.082,.008)
    m.ring('#154e8a',[0,-.074,0],.066,.008)
    m.tube('#275f99',[[.073,.052,0],[.124,.054,0],[.136,.001,0],[.119,-.048,0],[.073,-.051,0]],.012)
    for(let i=0;i<6;i++){
      const u=tau*i/6
      m.ball('#2f76bc',[.026*Math.sin(u),.026*Math.cos(u),.081],[.011,.016,.005],[0,0,-u])
    }
    m.ball(amber,[0,0,.084],[.014,.014,.006])
  })
  const water=make(glass,m=>m.drum(sky,[0,0,0],.077,.071,.112))
  return (t,_a,b)=>{
    const gulp=beat(t,1.165,1.423,1.625,1.836)
    const stay=ramp(t,3.568,3.899)
    glass.position.copy(b.outside).lerp(b.middle,stay)
    glass.position.x-=.092*(1-stay)
    glass.position.z+=.057+.029*stay-.074*gulp
    glass.position.y+=.022+.016*gulp
    glass.rotation.set(-.698*gulp,-.221,.21*gulp)
    water.position.y=.009-.047*ramp(t,1.387,1.697)
    reveal(glass,beat(t,.91,1.183,1.894,2.229)+ramp(t,3.549,3.779))
  }
}

const key:Build=root=>{
  const key=make(root,m=>{
    m.ring('#dca135',[0,-.061,0],.047,.012,flat)
    m.ring(amber,[0,-.163,0],.061,.015,flat)
    m.drum(gold,[0,-.281,0],.016,.017,.157)
    m.drum('#bd6722',[0,-.233,0],.025,.025,.024)
    m.block(gold,[.026,-.348,0],[.083,.025,.034],.005)
    m.block(gold,[.015,-.309,0],[.061,.019,.028],.004)
    m.block('#db2e37',[-.067,-.112,0],[.073,.109,.022],.012,[0,0,-.647])
    m.ball(gold,[-.042,-.079,.011],.012)
  },'metal')
  return (t,_a,b)=>{
    const swing=beat(t,.969,1.342,1.61,2.287)+beat(t,2.889,3.36,3.681,4.29)
    key.position.copy(b.outside)
    key.position.z+=.043
    key.rotation.set(-.164,-.168,.202+.633*wave(t-1.016,1.165)*swing)
    reveal(key,ramp(t,.84,1.217)*Math.min(1,key.position.y/.377))
  }
}

const suitcase:Build=root=>{
  const caseBody=assembly(root,'Long journey')
  caseBody.position.set(-.816,.012,.418)
  caseBody.rotation.y=.197
  make(caseBody,m=>{
    m.block('#af3e26',[0,.13,0],[.476,.253,.19],.032)
    m.block('#ca6237',[0,.13,.088],[.459,.233,.041],.016)
    for(const s of sides){
      m.block(walnut,[.144*s,.136,.011],[.043,.268,.213],.012)
      m.block(gold,[.144*s,.164,.123],[.057,.069,.013],.004)
      m.block('#6c3124',[.144*s,.17,.132],[.035,.022,.008],.003)
      for(const y of [.033,.226])m.block('#592d23',[s*.209,y,.087],[.061,.056,.049],.014)
    }
    m.tube(walnut,[[-.059,.243,0],[-.059,.311,0],[.058,.311,0],[.059,.243,0]],.017)
    m.block(ivory,[-.013,.132,.115],[.139,.119,.014],.009,[0,0,-.112])
    m.ball(teal,[.011,.136,.125],[.032,.032,.007])
    m.block(amber,[-.045,.138,.13],[.017,.08,.009],.003,[0,0,-.113])
    m.tube('#eeb65b',[[.089,.252,0],[.101,.294,.09],[.099,.206,.16]],.006)
    m.block('#dc2741',[.083,.195,.156],[.064,.093,.016],.008,[0,0,-.318])
    m.ball(gold,[.093,.221,.166],.008)
  })
  return ()=>{}
}

const lunch:Build=root=>{
  const box=assembly(root,'Lunch for one')
  make(box,m=>{
    m.block('#ce4528',[0,-.182,0],[.261,.16,.134],.028)
    m.block('#ffc35a',[0,-.107,0],[.274,.061,.142],.023)
    m.block(gold,[0,-.143,.076],[.043,.039,.009],.004)
    m.tube(coal,[[-.073,-.09,0],[-.066,-.011,0],[.069,-.011,0],[.072,-.086,0]],.011)
    m.ball(ivory,[0,-.202,.066],[.043,.04,.009])
    m.ball(cherry,[0,-.202,.077],[.023,.021,.005])
    m.ball(mint,[.013,-.177,.078],[.012,.009,.006],[0,0,.53])
  })
  return (t,_a,b)=>{
    const swing=accent(t,1.172,1.633,2.424)
    box.position.copy(b.outside)
    box.position.y=Math.max(.286,box.position.y)
    box.position.z+=.051
    box.rotation.set(-.104,-.337,-.411*wave(t-1,1.183)*swing)
    reveal(box,beat(t,1.076,1.372,2.196,2.789))
  }
}

const bag:Build=root=>{
  const bag=assembly(root,'Take me with you')
  make(bag,m=>{
    m.lathe('#304052',[[0,0],[.131,0],[.168,.043],[.163,.158],[.109,.247],[.033,.286],[.033,.334],[.086,.376],[0,.384]],undefined,flat,13)
    for(let i=0;i<9;i++){
      const u=i*tau/9
      m.ball('#394d63',[.097*Math.sin(u),.138,.097*Math.cos(u)],[.081,.138,.081])
    }
    m.ring(cherry,[0,.297,0],.052,.014)
    m.tube(cherry,[[.014,.304,.064],[.06,.346,.108],[.113,.319,.145],[.019,.304,.095],[-.048,.211,.128]],.011)
    m.tube(amber,[[.061,.233,0],[.149,.297,.018],[.218,.262,.014],[.248,.18,.039]],.029)
    m.ball(walnut,[.248,.18,.039],.024)
    m.tube('#ffe474',[[.156,.29,.018],[.184,.272,.056],[.221,.209,.106]],.024)
  },'matte')
  return t=>{
    const transfer=phase(t,2.345,2.78)
    const hop=arc(transfer)
    const settle=arc(t,2.78,2.93)
    bag.position.set(-.105+.184*transfer,.007+.134*hop+.029*settle,.381)
    bag.rotation.z=.107*hop-.131*settle
    bag.rotation.y=-.251+transfer*.476
  }
}

export const household:Book={
  'office-hours':file,
  'summer-guest':drink,
  'to-let':key,
  'lower-bunk':suitcase,
  'pay-talk':lunch,
  'after-dinner':bag,
}
