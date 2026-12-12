import { ExtrudeGeometry, Shape } from 'three'
import { tau, type Point } from '../../src/art/sculpt'
import { accent, beat, ramp, wave } from '../choreography/motion'
import { face, flat, gold, make, reveal, sides } from '../props/frame'
import { amber, assembly, cherry, coal, ivory, teal, walnut } from '../ru-props/helpers'
import type { Build } from './index'

const paper='#fff8e2'
export const note:Build=root=>{
  const slip=make(root,m=>{
    const page=new Shape()
    page.moveTo(-.018,-.107)
    page.lineTo(.294,-.107)
    page.lineTo(.294,.056)
    page.lineTo(.235,.116)
    page.lineTo(-.018,.116)
    page.closePath()
    const sheet=new ExtrudeGeometry(page,{depth:.008,bevelEnabled:false})
    m.stamp(sheet,paper)
    sheet.dispose()
    const corner=new Shape()
    corner.moveTo(.235,.116)
    corner.lineTo(.235,.056)
    corner.lineTo(.294,.056)
    const fold=new ExtrudeGeometry(corner,{depth:.003,bevelEnabled:false})
    m.stamp(fold,'#e5c18a',[0,0,.008])
    fold.dispose()
    m.block('#ff5257',[.04,.004,.009],[.007,.212,.004],.002)
    for(let i=0;i<3;i++)m.block('#6d9abd',[.154,.032-i*.043,.009],[.23,.006,.003],.001)
    // Tear the paper from an exercise book, leave the signature blank.
    for(let i=0;i<4;i++)m.ball('#95866c',[.002,.075-i*.05,.009],[.009,.009,.003])
  },'matte')
  slip.name='Excuse slip'
  return (t,a)=>{
    const sign=beat(t,.911,1.246,1.734,2.085)
    const bat=accent(t,2.045,2.187,2.403)
    const pocket=ramp(t,4.02,4.21)
    slip.position.copy(a.inside)
    slip.position.z+=.021
    slip.rotation.set(-.523-.615*sign-.634*bat,.104+.342*bat,.114+.167*bat-.518*pocket)
    reveal(slip,1-pocket)
  }
}

export const shears:Build=root=>{
  const tool=assembly(root,'Scissors')
  const halves=sides.map(s=>{
    const part=make(tool,m=>{
      const profile=new Shape()
      profile.moveTo(-.022,-.025)
      profile.lineTo(.027,-.022)
      profile.lineTo(.006,.29)
      profile.quadraticCurveTo(0,.323,-.014,.298)
      profile.lineTo(-.024,.232)
      profile.closePath()
      const blade=new ExtrudeGeometry(profile,{depth:.012,bevelThickness:.003,bevelSize:.004,bevelSegments:1})
      m.stamp(blade,s<0?'#7195b7':'#d5edff',[0,0,-.006])
      blade.dispose()
      m.tube('#48678b',[[0,0,0],[.006*s,-.037,0],[.058*s,-.089,0]],.018)
      m.tube(cherry,[[.042*s,-.07,0],[.073*s,-.095,0],[.072*s,-.119,0]],.022)
      m.ring('#ec233c',[.066*s,-.136,0],.058,.019,flat,18)
      m.tube('#fff4be',[[.071*s,-.083,.015],[.095*s,-.09,.017],[.117*s,-.109,.015]],.005,5,4)
    })
    part.name=s<0?'Lower blade':'Upper blade'
    part.position.z=s*.01
    return {s,part}
  })
  make(tool,m=>{
    m.drum(coal,[0,0,.022],.034,.033,.012,face)
    m.ball(gold,[0,0,.029],[.027,.027,.011])
    m.block(walnut,[0,0,.04],[.032,.006,.004],.002,[0,0,.571])
  })
  return (t,_a,b)=>{
    const show=ramp(t,2.65,2.9)
    const snip=accent(t,4.14,4.25,4.339)+accent(t,4.37,4.48,4.57)+ramp(t,4.602,4.71)
    tool.rotation.set(-.262,.114,.66+.481*(1-show)-.06*snip)
    tool.position.set(0,.132,.036).applyQuaternion(tool.quaternion).multiplyScalar(show).add(b.outside)
    for(const {s,part} of halves)part.rotation.z=s*(.336-.335*snip)
    reveal(tool,show)
  }
}

export const throne:Build=root=>{
  const chair=assembly(root,'Miniature throne')
  const velvet='#b20f48',ruby='#e71a46',gilt='#eb8c1c'
  make(chair,m=>{
    // The rails, feet and finials give the throne a readable outline even
    // while the king's glove covers most of its seat.
    m.block(walnut,[0,.124,0],[.36,.063,.254],.018)
    m.block(gold,[0,.122,.128],[.355,.032,.021],.008)
    m.block(ruby,[0,.17,.018],[.297,.068,.228],.031)
    m.block(gilt,[0,.268,-.098],[.347,.308,.069],.032)
    m.ball(gold,[0,.394,-.095],[.149,.094,.032])
    m.ball(velvet,[0,.338,-.055],[.141,.126,.024])
    m.block(velvet,[0,.281,-.052],[.279,.18,.033],.015)
    for(const s of sides){
      for(const j of sides){
        m.drum(gilt,[s*.146,.063,j*.101],.031,.019,.102,flat,10)
        m.ball(gold,[s*.146,.023,j*.101],[.032,.023,.031])
      }
      m.drum(gold,[s*.159,.291,-.072],.017,.022,.285,flat,12)
      m.ball(gold,[s*.159,.442,-.072],.031)
      m.ball(ruby,[s*.159,.46,-.07],.018)
      m.drum(gilt,[s*.16,.198,.096],.017,.025,.124,flat,10)
      m.block(gold,[s*.16,.255,.025],[.054,.042,.218],.018)
      m.ball(amber,[s*.159,.246,.134],.029)
      m.ball(gold,[s*.075,.318,-.031],.01)
    }
    for(const y of [.263,.375])m.ball(gold,[0,y,-.031],.012)
    m.ball(teal,[0,.473,-.083],[.029,.03,.027])
    m.block(gold,[0,.507,-.085],[.078,.021,.028],.006)
    m.block(gold,[0,.511,-.085],[.021,.073,.028],.006)
  })
  chair.scale.z=.746
  return t=>{
    const x=-.27+.53*(ramp(t,1.16,1.73)-ramp(t,4.3,4.84))
    chair.position.set(x,.003,.42)
  }
}

export const rose:Build=root=>{
  const stem=assembly(root,'Long stemmed rose')
  make(stem,m=>{
    const green='#087144'
    m.tube(green,[[-.014,-.134,.017],[0,0,0],[.013,.129,0],[0,.223,0]],.012)
    for(const s of sides){
      const leaf:Point=[s*.068,.127+s*.027,0]
      m.ball(s>0?green:'#4dae4e',leaf,[.079,.032,.019],[0,0,s*.553])
      m.tube('#9dd24a',[[.011,.092+s*.027,.01], [leaf[0],leaf[1],.018], [s*.115,.156+s*.027,.006]],.004,5,6)
    }
    m.drum(green,[0,.192,0],.062,.016,.052)
    m.ball('#ab0438',[0,.254,0],[.096,.088,.09])
    for(let i=0;i<8;i++){
      const outer=i<5,angle=outer?i*tau/5:i*tau/3
      const r=outer?.071:.039
      const c=outer?(i%2?'#ff3452':'#e81043'):'#fe6570'
      m.ball(c,[Math.sin(angle)*r,outer?.247:.286,Math.cos(angle)*r],
        outer?[.076,.067,.033]:[.051,.059,.029],[outer?.487:.217,angle,.346])
    }
    m.tube(amber,[[.015,.082,.008],[.047,.054,.047],[.082,.071,.069]],.007)
  })
  const card=assembly(stem,'Valentine')
  card.position.set(.083,.071,.069)
  make(card,m=>{
    m.block(paper,[.058,-.035,0],[.149,.112,.009],.004)
    m.ring(amber,[-.003,0,.006],.011,.004,flat,12)
    for(const s of sides)m.ball(cherry,[.06+s*.017,-.033,.006],[.019,.036,.008],[0,0,-s*.652])
  },'matte')
  const flap=make(card,m=>{
    m.block(ivory,[.074,0,0],[.148,.112,.008],.004)
    for(let i=0;i<3;i++)m.block(teal,[.066,.026-i*.024,.006],[i===2?.074:.101,.009,.004],.002)
    m.tube('#e69227',[[.008,.049,-.005],[.073,-.005,-.005],[.138,.049,-.005]],.006,6,9)
    m.ball(cherry,[.073,-.003,-.009],[.022,.022,.006])
  },'matte')
  flap.name='Pledge'
  flap.position.set(.131,-.035,.012)
  return (t,a)=>{
    const sniff=beat(t,-.08,.32,.496,.931)
    const read=beat(t,2.079,2.314,4.746,5.056)
    const tuck=ramp(t,4.956,5.328)
    stem.position.copy(a.inside)
    stem.position.z+=.03
    stem.rotation.set(.212+.304*sniff+.204*tuck,.032,.045+.31*sniff-.236*read+1.188*tuck)
    card.rotation.set(-.609,-.048,.15*wave(t,1.071)-.266+.238*read-1.814*tuck)
    flap.rotation.y=-Math.PI+3.19*read+.167*accent(t,2.248,2.319,2.459)
  }
}
