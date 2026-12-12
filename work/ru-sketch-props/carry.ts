import { tau, type Clay, type Paint } from '../../src/art/sculpt'
import { accent, arc, ramp } from '../choreography/motion'
import { across, flat, gold, make, reveal, sides } from '../props/frame'
import { amber, assembly, cherry, coal, ivory, teal, walnut } from '../ru-props/helpers'
import type { Book, Build } from './marks-frame'

const wardrobe:Build=root=>{
  // The left hand is the pivot. Let the right side drop when the helper leaves.
  const pivot=assembly(root,'All yours')
  const oak=assembly(pivot,'Wardrobe with wayward drawer')
  oak.position.set(.292,-.281,0)
  oak.scale.x=.827
  make(oak,m=>{
    const jade='#225257',light='#619d88',trim='#894c2c'
    m.block(jade,[0,.402,0],[.483,.694,.221],.016)
    m.block(trim,[0,.074,0],[.501,.04,.24],.012)
    m.block(trim,[0,.75,0],[.516,.045,.248],.013)
    m.block('#327b69',[0,.781,0],[.485,.026,.231],.009)
    for(const s of sides){
      for(const j of sides)m.drum(walnut,[.184*s,.03,.071*j],.033,.021,.058)
      m.block('#447964',[.112*s,.47,.115],[.213,.485,.034],.007)
      m.block(light,[.112*s,.468,.134],[.168,.411,.017],.008)
      m.block(jade,[.112*s,.468,.141],[.137,.383,.012],.005)
      m.block('#478976',[.112*s,.468,.149],[.113,.354,.011],.004)
      m.block(gold,[.049*s,.445,.161],[.023,.085,.013],.005)
      m.ball(amber,[.049*s,.453,.18],.021)
      m.tube(trim,[[.227*s,.3,0],[.288*s,.283,0],[.322*s,.28,0]],.018)
    }
    m.block(trim,[0,.218,.108],[.482,.018,.019],.004)
    m.block(gold,[0,.744,.125],[.046,.046,.012],.005,[0,0,.785])
  },'wood')
  const drawer=make(oak,m=>{
    m.block('#9c5632',[0,.109,.016],[.419,.023,.178],.004)
    for(const s of sides)m.block('#a35d3c',[s*.195,.149,.026],[.021,.098,.18],.004)
    m.block('#5e9984',[0,.151,.116],[.43,.114,.032],.009)
    m.ring(gold,[0,.142,.167],.028,.008,flat)
    m.ball(gold,[0,.166,.153],.014)
    m.ball('#dfa86e',[.078,.179,.012],[.1,.052,.058])
    m.ball(cherry,[-.098,.17,.017],[.079,.054,.061])
    m.tube(cherry,[[-.095,.178,.016],[-.13,.221,.077],[-.136,.198,.153],[-.128,.125,.168]],.026)
    m.ball(ivory,[-.127,.128,.169],[.036,.029,.025])
  })
  drawer.name='Sock drawer'
  return (t,a,b)=>{
    const lift=ramp(t,2.144,2.637)
    const slip=ramp(t,2.928,3.446)
    const bounce=arc(t,3.446,3.654)
    pivot.position.set(-.292,.281,.146)
    pivot.position.x+=(a.inside.x+.292)*lift-.037*slip
    pivot.position.y+=lift*(a.inside.y-.302)
    pivot.position.z+=lift*(a.inside.z-.138)
    const span=b.inside.x-a.inside.x
    const level=Math.atan2(b.inside.y-a.inside.y,Math.max(.23,span))
    const drop=Math.asin(Math.max(0,Math.min(.512,(pivot.position.y-.282)/.541)))
    pivot.rotation.z=(1-slip)*lift*level-slip*drop+.057*bounce
    drawer.position.z=.024*lift+.119*ramp(t,3.346,3.635)+.024*arc(t,3.641,3.894)
  }
}

const shovels:Build=root=>{
  const rack=assembly(root,'Four shifts')
  const tools=[cherry,amber,teal,'#604ca5'].map((paint,index)=>{
    const tool=make(rack,m=>{
      m.drum('#dba15d',[0,.028,0],.014,.017,.425)
      m.tube(paint,[[-.043,-.239,0],[-.038,-.208,0],[0,-.172,0],[.038,-.208,0],[.043,-.239,0]],.012)
      m.drum('#814730',[0,-.239,0],.016,.016,.094,across)
      m.drum(paint,[0,.194,0],.025,.018,.081)
      m.block(paint,[0,.288,0],[.128,.152,.038],.019)
      m.ball(paint,[0,.362,0],[.064,.033,.02])
      m.block('#a6bdcb',[0,.365,.016],[.113,.017,.013],.005)
      m.block('#fbda8b',[0,.246,.023],[.015,.094,.013],.004)
      m.ball('#63402e',[0,.267,.03],.008)
    })
    tool.position.z=(index%2)*.037
    tool.name='Shovel '+(index+1)
    return tool
  })
  return (t,a,b)=>{
    const load=ramp(t,2.198,2.526)
    const thump=accent(t,2.362,2.531,2.749)
    const count=ramp(t,2.069,2.355)
    const travel=arc(t,2.198,2.526)
    rack.position.copy(a.middle).lerp(b.middle,load)
    rack.position.z+=.113+(a.style==='festival'?.089*load:0)
    rack.position.y+=.021+.151*travel-.074*(1-load)
    rack.rotation.set(.323,-.151,.17*(1-2*load)-.123*thump)
    for(const [i,tool] of tools.entries()){
      const n=i-1.5
      tool.rotation.z=-n*(.169+.191*count+.088*thump)
      tool.position.x=.037*n
    }
    reveal(rack,ramp(t,2.015,2.197))
  }
}

function topper(m:Clay,paint:Paint,x:number){
  m.lathe(paint,[[0,0],[.023,0],[.023,.012],[.01,.024],[.014,.043],[0,.044]],[x,.221,0],flat,12)
  m.ball(paint,[x,.057+.221,0],.019)
}

const wedding:Build=root=>{
  const cake=assembly(root,'A light tea')
  make(cake,m=>{
    m.drum(gold,[0,.006,0],.233,.214,.019)
    m.drum('#fffaf0',[0,.022,0],.223,.19,.014)
    m.ring(gold,[0,.031,0],.207,.009)
    for(const tier of [0,1]){
      const radius=tier?.116:.172
      const y=.033+tier*.095
      m.drum('#f2c68a',[0,y+.047,0],radius,radius,.094)
      m.ring('#ed6375',[0,y+.028,0],radius-.002,.012)
      m.drum('#fffbeb',[0,y+.081,0],radius+.004,radius+.01,.033)
      for(let i=0;i<(tier?12:16);i++){
        const u=tau*i/(tier?12:16)
        m.ball('#fff5e7',[radius*Math.sin(u),y+.068,radius*Math.cos(u)],[.024,i%2?.015:.023,.023])
      }
    }
    for(let i=0;i<8;i++){
      const u=tau*(i+.33)/8
      m.ball('#e74056',[.146*Math.sin(u),.144,.146*Math.cos(u)],.018)
    }
    topper(m,ivory,-.041)
    topper(m,coal,.041)
  })
  // Both horses have longer muzzles than their human counterparts.
  // A pair of handles lets them carry the tray clear of their noses.
  const handles=make(cake,m=>{
    for(const s of sides)m.tube(gold,[[s*.186,.011,-.118],[s*.214,.05,-.193],
      [s*.219,.069,-.263],[s*.179,.056,-.262],[s*.144,.019,-.159]],.012)
  })
  return (t,a)=>{
    cake.position.copy(a.middle)
    cake.position.y+=a.human?.017:-.078
    cake.position.z+=a.human?.113:.329
    handles.visible=!a.human
    cake.rotation.set(.055,.204,.048*accent(t,4.258,4.441,4.706))
    reveal(cake,ramp(t,4.083,4.314))
  }
}

const newspaper:Build=root=>{
  const paper=assembly(root,'The anonymous source')
  make(paper,m=>{
    for(const s of sides){
      const yaw=s*.128
      m.block('#ffefc4',[s*.143,0,-.018],[.292,.344,.014],.004,[0,yaw,0])
      const line=(x:number,y:number,w:number,h:number,c:Paint=coal)=>{
        m.block(c,[x*s,y,.008-x*.128],[w,h,.006],.002,[0,yaw,0])
      }
      line(.144,.118,.26,.046,cherry)
      line(.14,.08,.247,.008)
      for(let i=0;i<3;i++)line(.137,.051-i*.031,.223-i*.019,.012)
      for(let i=0;i<3;i++)line(.14,-.065-i*.034,s===1?.244:.193,.009)
    }
    // The headline promises anonymity. The picture has one possible suspect.
    m.block('#deb47d',[-.14,-.037,.005],[.186,.19,.008],.004,[0,-.128,0])
    m.block(coal,[-.14,-.103,.023],[.117,.024,.009],.007)
    m.drum(coal,[-.14,-.059,.024],.022,.044,.074,flat,12)
    m.ball(coal,[-.14,-.006,.026],[.042,.042,.011])
    m.block(cherry,[-.14,.003,.04],[.098,.019,.008],.004,[0,0,-.124])
    m.block('#ca3c2f',[.136,-.031,.006],[.238,.025,.009],.003,[0,.128,0])
    m.block('#edc88f',[0,0,.014],[.008,.34,.006],.002)
  },'matte')
  return (t,_a,b)=>{
    const hide=ramp(t,4.269,4.695)
    paper.position.copy(b.middle)
    paper.position.y+=.022+.073*hide
    paper.position.z+=.101
    paper.rotation.set(-.216+.169*hide,-.199+.153*hide,-.035+.044*hide)
    reveal(paper,ramp(t,.343,.656))
  }
}

export const carry:Book={
  'moving-day':wardrobe,
  'work-party':shovels,
  'pastry-case':wedding,
  'anonymous':newspaper,
}
