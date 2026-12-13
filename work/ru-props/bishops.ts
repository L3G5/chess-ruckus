import { Vector3 } from 'three'
import { halfPi, tau } from '../../src/art/sculpt'
import { accent, arc, beat, opposite, ramp } from '../choreography/motion'
import { face, flat, gold, make, reveal, sides, type Builder, type PropFrame, type Props } from '../props/frame'
import { amber, assembly, atGrip, cherry, coal, ivory, mint, onHead, shaft, sky, teal, walnut } from './helpers'

const sunflower: Builder = root => {
  const shells=sides.map(s=>make(root,m=>{
    m.ball(coal,[0,0,0],[.037,.091,.042])
    for(const z of sides) {
      m.tube(ivory,[[0,-.082,z*.018],[.011,0,z*.042],[0,.086,z*.011]],.006,5,6)
      m.tube('#a58977',[[s*.016,-.068,z*.016],[s*.025,0,z*.031],[s*.008,.081,z*.013]],.004,4,5)
    }
  },'matte'))
  return c=>{
    const {t,s}=c
    const crack=ramp(t,.442,.578)*(1-ramp(t,.593,.617))
    const size=beat(t,.145,.233,.514,.594)+beat(t,.634,.716,.784,.857)
    for(const [i,dir] of sides.entries()){
      const husk=shells[i]
      husk.position.copy(c.palm(s))
      husk.position.x+=dir*(.018+.161*crack)-s*.314*crack
      husk.position.y+=.119+.213*arc(t,.438,.596)+.442*crack
      husk.position.z+=.076-.008*crack
      husk.rotation.z=dir*crack*3.696
      reveal(husk,size)
    }
  }
}

const mushroom: Builder = root => {
  const cap=make(root,m=>{
    m.lathe('#783415',[[0,.008],[.398,.008],[.451,.052],[.46,.097],
      [.447,.133]],undefined,undefined,34)
    m.lathe('#b85318',[[.447,.133],[.429,.185],[.344,.256],[.204,.294],[.097,.313],[0,.317]])
    m.lathe('#fdd28e',[[0,-.042],[.27,-.043],[.419,.009],[.451,.048]])
    for(let i=0;i<17;i++) {
      const a=i*tau/17
      m.tube('#d99947',[[.225*Math.sin(a),-.041,.225*Math.cos(a)],
        [.414*Math.sin(a),.004,.414*Math.cos(a)]],.009,4,3)
    }
    m.ring('#ffd97a',[0,.045,0],.438,.014)
    // One tiny leaf remains on the cap.
    m.ball(mint,[.126,.299,-.094],[.118,.026,.057],[-.143,.192,-.215])
    m.tube('#455a24',[[.032,.335,-.082],[.204,.289,-.106]],.007)
  })
  return (c,actor)=>{
    const rise=accent(c.t,.39,.483,.538)
    onHead(cap,actor,(c.style==='modern'?.118:.166)+.047*rise)
    cap.rotation.z+=.114*c.s*rise
    reveal(cap,ramp(c.t,.095,.211)*(c.human?.947:1))
  }
}

const basket: Builder = root => {
  const weave=make(root,m=>{
    m.lathe('#945022',[[0,-.088],[.171,-.088],[.213,.073],[.192,.081],[.154,-.067],[0,-.067]])
    for(let j=0;j<4;j++)m.ring(j%2?'#f7bb54':'#d98727',[0,-.062+j*.042,0],.18+.01*j,.014)
    for(let i=0;i<13;++i){
      const a=i*tau/13
      m.tube('#c67d31',[[.17*Math.sin(a),-.073,.17*Math.cos(a)],[.208*Math.sin(a),.083,.208*Math.cos(a)]],.009,5,3)
    }
    m.tube('#cc7f25',[[-.19,0,0],[-.161,.197,0],[0,.276,0],[.161,.197,0],[.19,0,0]],.017)
  },'wood')
  return c=>{
    const pack=accent(c.t,.517,.642,.751)
    weave.position.copy(c.between(0,0))
    weave.position.y+=.016-.039*pack
    weave.position.z+=.122
    weave.rotation.set(-c.pitch,0,-c.roll*.78)
    reveal(weave,beat(c.t,.357,.433,.554,.667))
  }
}

function tinPosition(c: PropFrame, pos: Vector3) {
  atGrip(c,pos)
  pos.z+=.078
  pos.y+=.04
  return pos
}

function tin(listener: boolean):Builder {
  return root=>{
    const can=make(root,m=>{
      m.lathe(listener?teal:cherry,[[0,-.064],[.095,-.064],[.093,.086],[.084,.086],[.084,-.051],[0,-.051]],
        [0,0,0],[-halfPi,0,0])
      for (const z of [-.085,-.042,0,.06])m.ring('#fcd490',[0,0,z],.094,.008,flat)
      m.drum('#efe6ba',[0,0,.069],.046,.046,.013,face)
      m.ball(coal,[0,0,.079],.013)
    },'metal')
    return c=>{
      tinPosition(c,can.position)
      can.rotation.x=listener?-.208:.108
      reveal(can,listener?ramp(c.t,.139,.286):beat(c.t,.153,.275,.781,.873))
    }
  }
}

const string: NonNullable<Props['shared']> = root => {
  const halves=sides.map(()=>make(root,m=>m.drum('#ffde79',[0,0,0],.011,.011,1,undefined,7)))
  const start=new Vector3(),end=new Vector3(),mid=new Vector3(),dir=new Vector3()
  return (a,b)=>{
    const t=a.t, size=beat(t,.222,.31,.503,.584)
    tinPosition(a,start).applyMatrix4(a.root.matrix)
    tinPosition(b,end).applyMatrix4(b.root.matrix)
    const snap=ramp(t,.494,.583)
    start.lerp(end,snap)
    mid.copy(start).lerp(end,.5)
    mid.y+=-.106*(1-ramp(t,.239,.341))+.11*arc(t,.483,.58)
    shaft(halves[0],start,mid,dir,size)
    shaft(halves[1],mid,end,dir,size)
  }
}

const mop: Builder = root => {
  const handle=make(root,m=>{
    m.drum('#c8863b',[0,.249,0],.024,.023,.816)
    m.drum(teal,[0,.591,0],.031,.031,.127)
    m.ball(amber,[0,.661,0],.034)
    m.block(teal,[0,-.113,0],[.259,.054,.128],.024)
    for(let j=-4;j<=4;++j) {
      for(const z of sides) m.tube(j%2?ivory:sky,
        [[.024*j,-.117,.035*z],[.027*j,-.16,.067*z],[.032*j,-.212,.09*z]],.017,5,4)
    }
  })
  return c=>{
    atGrip(c,handle.position)
    handle.rotation.set(-c.pitch+.124,0,-c.roll-.104*c.s,'YXZ')
    // Clear the first neighboring square on a long diagonal before
    // lifting the handle. The two taps stay at .321 and .480.
    reveal(handle,beat(c.t,.245,.299,.541,.654))
  }
}

const radio: Builder = root => {
  const cabinet=assembly(root,'Radio')
  make(cabinet,m=>{
    m.block('#a33b17',[0,0,0],[.387,.231,.151],.03)
    m.block('#f2cc7c',[0,0,.077],[.352,.201,.02],.016)
    m.block(coal,[-.077,0,.09],[.178,.161,.009],.016)
    for(let i=-3;i<=3;i++)m.block('#f4cb87',[-.077,i*.021,.1],[.169,.008,.011],.004)
    m.block(walnut,[.09,.054,.094],[.124,.044,.013],.004)
    m.block('#82eef4',[.091,.055,.102],[.095,.017,.008],.003)
    m.tube(walnut,[[-.109,.112,0],[-.084,.156,0],[.09,.156,0],[.115,.112,0]],.013)
    m.tube('#dfdeea',[[-.146,.107,-.036],[-.242,.335,-.058]],.008)
    m.ball(cherry,[-.242,.335,-.058],.018)
    for(const s of sides)for(let j=0;j<3;j++)m.block(gold,[s*.194,j*.025-.036,0],[.008,.008,.106],.003)
  })
  const dial=make(cabinet,m=>{
    m.drum(coal,[0,0,0],.052,.052,.045,face)
    m.ring(amber,[0,0,.023],.046,.007,flat)
    m.block(ivory,[0,.017,.026],[.009,.048,.006],.002)
  })
  return c=>{
    const tune=accent(c.t,.26,.393,.45)+accent(c.t,.448,.502,.572)
    cabinet.position.copy(c.palm(opposite(c.s)))
    cabinet.position.x+=c.s*.129
    cabinet.position.z+=.095
    cabinet.position.y+=.027
    cabinet.rotation.set(-.132,-c.s*.356,.037*c.s)
    dial.position.set(.089,-.031,.117)
    dial.rotation.z=-.73+1.54*tune
    reveal(cabinet,beat(c.t,.159,.256,.731,.831))
  }
}

export const bishops: Record<string, Props> = {
  bp:{lead:sunflower}, bn:{lead:basket,partner:mushroom},
  bb:{lead:tin(false),partner:tin(true),shared:string}, br:{lead:mop}, bq:{lead:radio},
}
