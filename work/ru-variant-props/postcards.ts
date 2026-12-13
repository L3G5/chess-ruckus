import { Vector3 } from 'three'
import { accent, beat, clamp, ramp, wave } from '../choreography/motion'
import { gold, make, sides } from '../props/frame'
import { amber, assembly, cherry, ivory, up, walnut } from '../ru-props/helpers'
import { newspaperCues } from '../ru-variant-acting/postcards'
import type { Build } from '../ru-sketch-props/marks-frame'

export const paper:Build=root=>{
  const sheet=assembly(root,'Evening edition')
  const ink='#24415a',pulp='#fff6d9'
  make(sheet,m=>{
    // A picture above each column makes the page readable in both languages.
    m.block('#bca58b',[-.286,-.003,-.012],[.615,.411,.012],.005,[0,0,.046])
    m.block(pulp,[-.278,0,0],[.6,.404,.014],.005)
    m.block(ink,[-.277,.142,.008],[.573,.009,.004],.001)
    m.block(cherry,[-.401,.173,.008],[.317,.031,.005],.002)
    m.block(ink,[-.167,.173,.008],[.124,.024,.005],.001)
    for(let j=0;j<3;j++)m.block(ink,[-.039,.185-j*.012,.009],[.078,.006,.003],.001)
    for(let i=0;i<3;i++){
      const x=-.469+.191*i,y=.083-i*.09
      if(i<2)m.block('#967960',[x+.095,-.027,.008],[.006,.315,.003],.001)
      const column=['#154e7b','#76bfbd','#dc6939'][i]
      m.block(column,[x,y,.009],[.158,.092,.005],.001)
      for(let j=0;j<10;j++){
        const line=.111-.031*j
        if(Math.abs(line-y)<.06)continue
        const width=j%4===1?.102:.157
        m.block(j%3===0?ink:'#617384',[x-.079+width/2,line,.009],[width,j%3===0?.017:.012,.004],.001)
      }
    }
    // Crown, hen, egg.
    for(let i=-1;i<=1;i++){
      m.block(amber,[-.469+.037*i,.083,.013],[.032,.051,.005],.003,[0,0,-i*.384])
      m.ball(ivory,[-.469+.047*i,.108,.014],.009)
    }
    m.block(gold,[-.469,.063,.014],[.095,.017,.01],.005)
    m.ball('#fffbee',[-.282,-.011,.014],[.046,.024,.012])
    m.ball(pulp,[-.253,.005,.014],.022)
    m.ball(pulp,[-.316,-.003,.014],[.011,.027,.008],[0,0,.8])
    m.ball(cherry,[-.254,.024,.018],[.019,.011,.008])
    m.ball(ink,[-.249,.009,.034],.005)
    m.ball(amber,[-.23,.002,.018],[.012,.008,.007])
    m.ball('#fffbee',[-.087,-.097,.016],[.029,.041,.012])
  },'matte')
  const red='#ef1334',stroke=.424
  const underline=make(sheet,m=>{
    m.block(red,[stroke/2,0,0],[stroke,.017,.007],.002)
  })
  underline.name='Diagonal'
  underline.position.set(-.477,.038,.02)
  underline.rotation.z=-.442
  // Pivot about the nib. The bishop slides the pencil through his fingers
  // to reach the egg without putting his arm over the other two pictures.
  const pencil=make(root,m=>{
    m.drum(red,[0,-.359,0],.018,.018,.54,undefined,6)
    m.drum('#ffda97',[0,-.055,0],.006,.018,.07,undefined,6)
    m.drum(red,[0,-.01,0],.002,.006,.021,undefined,6)
    m.drum(gold,[0,-.639,0],.02,.02,.031)
    m.drum(ink,[0,-.671,0],.018,.018,.034)
  })
  pencil.name='Red pencil'
  const tip=new Vector3(),grip=new Vector3(),dir=new Vector3()
  return (t,a)=>{
    const rustle=accent(t,.18,.329,.568)
    const inspect=beat(t,4.011,4.272,4.741,4.995)
    // A high grip on the two larger gloves keeps the masthead below the portrait.
    sheet.position.copy(a.inside)
    sheet.position.x-=a.human?.033:.071
    if(!a.human)sheet.position.y-=a.style==='court'?.063:.148-.025*inspect
    sheet.position.z+=a.style==='festival'?.035:.015
    sheet.rotation.set(-.364+.124*rustle,-.068*inspect,.043*rustle-.029*inspect)
    const {read,word,diagonal,path,repeat,boast}=newspaperCues(t)
    underline.visible=diagonal>.002
    underline.scale.x=diagonal
    const trace=read+repeat
    tip.set(stroke*path,0,.046*(1-repeat-word)).applyQuaternion(underline.quaternion)
      .add(underline.position).applyQuaternion(sheet.quaternion).add(sheet.position)
    grip.copy(a.outside)
    grip.y-=(a.human?.043:.054)*trace
    dir.subVectors(tip,grip)
    const length=.509+(dir.length()-.509)*trace**4
    tip.set(.019-.24*boast,1,.091).lerp(dir.normalize(),trace).setLength(length)
    pencil.position.copy(grip).add(tip)
    pencil.quaternion.setFromUnitVectors(up,tip.normalize())
  }
}

export const trousers:Build=root=>{
  const pants=assembly(root,'Hand-me-downs')
  const cloth='#204fac',seam='#6bd6ee',cuff='#193165',leather='#8a3f29'
  // Fold the trousers over the belt so all the audience sees before the
  // pull is a neat striped collar. The legs unroll as the hands go up.
  const fold=make(pants,m=>{
    m.block(cuff,[0,0,0],[.646,.109,.153],.039)
    m.block(cloth,[0,.003,.043],[.64,.084,.078],.028)
    for(let j=-6;j<=6;j++)m.block(seam,[j*.046,.003,.083],[.017,.077,.006],.002,[0,0,-.316])
    for(const s of sides)m.block(gold,[0,s*.041,.072],[.586,.009,.008],.003)
  },'matte')
  fold.name='Striped collar'
  const belt=make(pants,m=>{
    m.block(cloth,[0,-.063,0],[.633,.188,.212],.069)
    m.block(cuff,[0,.025,0],[.652,.034,.232],.016)
    m.block(leather,[0,-.011,.006],[.659,.056,.232],.017)
    m.block(gold,[0,-.012,.127],[.119,.084,.025],.012)
    m.block(walnut,[0,-.012,.14],[.084,.051,.008],.005)
    m.block(gold,[.03,-.012,.146],[.069,.014,.008],.002)
    for(const s of sides){
      m.block(cloth,[s*.197,-.011,.123],[.038,.086,.018],.008)
      m.ball(gold,[s*.197,-.023,.13],.011)
      m.tube(seam,[[.151*s,-.043,.103],[.207*s,-.087,.106],[.287*s,-.095,.083]],.009,5,7,false)
    }
    m.tube(seam,[[0,-.059,.11],[0,-.091,.111],[-.032,-.124,.103]],.008,5,6,false)
  },'matte')
  belt.name='Belt buckle'
  const legs=sides.map(s=>{
    const leg=make(pants,m=>{
      m.block(cloth,[0,-.126,0],[.272,.325,.183],.061)
      for(let i=-1;i<=1;i++){
        m.block(seam,[i*.073,-.135,.089],[.029,.238,.009],.004)
      }
      m.block(cuff,[0,-.27,0],[.283,.077,.206],.024)
      m.block(amber,[0,-.247,.003],[.286,.014,.207],.007)
      if(s===-1){
        m.block(cherry,[.018,-.133,.097],[.109,.095,.01],.003,[0,0,.195])
        for(const side of sides)m.block(ivory,[.018,-.133,.103],[.072,.013,.003],.001,[0,0,.75*side+.19])
      }
    },'matte')
    leg.name=s<0?'Patched leg':'Right leg'
    return {leg,s}
  })
  return (t,a)=>{
    const yank=ramp(t,4.13,4.34)
    const snap=beat(t,4.17,4.31,4.54,4.998)
    pants.position.copy(a.middle)
    pants.position.y=Math.max(.259,pants.position.y+.011)
    pants.position.z+=.064
    pants.rotation.set(-.083,-.07,.052*wave(t,.89)*(1-yank))
    const unfold=ramp(t,4.166,4.339)
    fold.position.set(0,.017-.09*yank,.034+.018*yank)
    fold.scale.y=1-yank
    fold.visible=yank<.995
    belt.visible=yank>.005
    belt.scale.y=yank
    const length=clamp((pants.position.y-.171)/.319,.251,1)*unfold
    for(const {leg,s} of legs){
      leg.position.set(.143*s,-.097*yank,.025)
      leg.visible=length>.005
      leg.scale.y=length
      leg.rotation.set(-.219-.119*s*snap*wave(t-4.277,2),0,s*.083+.207*snap*wave(t-4.298,2.271))
    }
  }
}
