import { Vector3 } from 'three'
import { tau, type Point } from '../../src/art/sculpt'
import { accent, arc, beat, phase, ramp, wave } from '../choreography/motion'
import { across, gold, make, sides } from '../props/frame'
import { amber, assembly, ivory, walnut } from '../ru-props/helpers'
import { wear } from '../ru-serial-acting/stage'
import type { Build } from '../ru-sketch-props/marks-frame'

// In head coordinates. The turned king's pivot is at the top of his head,
// the others turn at eye level. Leave room for each cross inside the hat.
export const cross = {court:.345, festival:.590, modern:.456, medieval:.463}

export const bonnet:Build=root=>{
  const knit=assembly(root,'Winter cap')
  const red='#d61937',cotton='#fff1c5',coral='#ff5540'
  const cap=make(knit,m=>{
    m.lathe(red,[[.232,.013],[.254,.04],[.254,.186],[.236,.297],[.192,.366],
      [.127,.428],[.062,.458],[0,.474]])
    m.lathe(coral,[[.252,.202],[.249,.235]])
    m.lathe(cotton,[[.244,.255],[.239,.286]])
    // A ribbed turn-up and a row of alternating stitches.
    m.lathe('#b81032',[[.215,.014],[.257,-.004],[.278,.017],[.279,.093],
      [.267,.112],[.237,.113]])
    for(let j=0;j<32;j++){
      const a=j*tau/32
      const at=(r:number,y:number):Point=>[r*Math.sin(a),y,r*Math.cos(a)]
      m.ball(j%2?coral:'#ec2543',at(.271,.055),[.025,.053,.014],[0,a,0])
      m.ball(cotton,at(.253,.157),[.012,.035,.009],[0,a,(j%2?1:-1)*.65])
    }
    for(const s of sides){
      m.ball(coral,[s*.235,-.044,.028],[.053,.126,.102],[.16,0,s*.169])
      m.ball(cotton,[s*.242,-.088,.037],[.052,.098,.088],[.16,0,s*.183])
      m.tube(red,[[s*.25,-.161,.044],[s*.257,-.193,.069],[s*.243,-.23,.101]],.015,6,5)
      m.ball(coral,[s*.243,-.23,.101],.034)
    }
    m.ring(amber,[0,.011,0],.269,.008)
  },'matte')
  cap.name='Ear flaps'
  const pom=make(knit,m=>{
    m.ball(ivory,[0,.053,0],.088)
    for(let j=0;j<12;j++){
      const a=j*tau/12
      m.ball(j%3?cotton:'#ffca69',[Math.sin(a)*.068,.054+.034*Math.sin(a*3),Math.cos(a)*.068],.034)
    }
  },'matte')
  pom.name='Pompom'
  return (t,_a,b)=>{
    const appear=ramp(t,4.027,4.173),pull=ramp(t,4.19,4.43)
    const tug=accent(t,4.36,4.43,4.557)
    const cloth=beat(t,4.328,4.43,4.522,4.91)
    const low=b.style==='court'?.021:b.human?.096:.131
    const high=cross[b.style]+.015
    const y=high-(high-low)*(.431*appear*appear+.569*pull)-.021*tug
    const stretch=b.style==='festival'?.064*accent(t,4.264,4.358,4.491):0
    const w=(b.style==='festival'?1.252:b.human?.929:1.032)*(.884+.116*pull+stretch)
    const height=high+.021+.065*(1-pull)-y
    wear(knit,b.head,0,y,0,appear,0,0,.068*tug)
    cap.scale.set(w,height/.47,w)
    // The pompom lags a beat behind the sudden stop at the ears.
    pom.position.set(0,height-.019,0)
    pom.scale.set(w,w*(1-.273*tug),w)
    pom.rotation.z=.13-.236*pull+cloth*.69*wave(t-4.435,3.46)
  }
}

export const pail:Build=root=>{
  const carrier=assembly(root,'Oat bucket')
  const shell=assembly(carrier,'Tin')
  const blue='#5295bb',edge='#c9eefc',steel='#42779b',rim='#d72634'
  make(shell,m=>{
    // A rolled open lip at the bottom, narrower, recessed base at the top.
    m.lathe(blue,[[.274,-.24],[.27,-.207],[.21,.203],[.211,.228],[.202,.24],[.192,.24],
      [.187,.22],[0,.22]])
    m.lathe('#225476',[[0,.206],[.193,.206],[.257,-.227],[.274,-.24]])
    m.ring(edge,[0,.229,0],.203,.012)
    m.ring(steel,[0,.218,0],.148,.008)
    m.ring(rim,[0,-.229,0],.274,.018)
    m.ring(edge,[0,-.211,0],.27,.007)
    for(const y of [-.139,.117]){
      const r=.241-y*.148
      m.ring(steel,[0,y-.009,0],r+.002,.01)
      m.ring(edge,[0,y,0],r,.009)
    }
    for(const s of sides){
      m.drum(steel,[s*.267,-.165,0],.038,.038,.051,across,12)
      m.drum(gold,[s*.294,-.165,0],.021,.021,.018,across,12)
    }
    for(const a of [-.71,-.545,.698]){
      const point=(y:number):Point=>[(.243-y*.145)*Math.sin(a),y,(.243-y*.145)*Math.cos(a)]
      m.tube(edge,[point(-.101),point(-.012),point(.096)],a===-.71?.013:.005,5,4,false)
    }
  },'metal')
  const handle=make(shell,m=>{
    m.tube('#223b51',[[-.289,0,0],[-.3,-.118,0],[-.231,-.241,0],[-.093,-.313,0],
      [.093,-.313,0],[.231,-.241,0],[.3,-.118,0],[.289,0,0]],.013,7,22,false)
    m.drum(walnut,[0,-.319,0],.032,.032,.2,across)
    m.drum('#ed7333',[0,-.319,0],.035,.035,.164,across)
    m.block('#ffc070',[0,-.349,.013],[.143,.008,.009],.003)
  })
  handle.position.y=-.165
  handle.name='Wooden grip'
  const target=new Vector3()
  return (t,_a,b)=>{
    carrier.visible=t>=4.027
    if(!carrier.visible)return
    const u=phase(t,4.027,4.39)
    const bounce=arc(t,4.39,4.62)
    const rattle=beat(t,4.39,4.409,4.527,4.931)*wave(t-4.39,5.85)
    const w=b.human?1:b.style==='court'?1.052:1.321
    const h=b.human?.806:b.style==='court'?.747:1
    const y=cross[b.style]-.22*h+.019
    wear(carrier,b.head,0,y+.064*bounce,0,1,0,0,.023*rattle)
    // Cast the bucket across the theatre in world coordinates. Land it in
    // the moving head frame and let the handle ring past the second impact.
    const e=carrier.matrix.elements
    target.setFromMatrixPosition(carrier.matrix)
    const align=ramp(u,.334,.561)
    const fall=phase(u,.556,1)
    const lift=(.444*h+.055)*(1-fall*fall)
    const sweep=1-phase(u,0,.695)
    e[12]=target.x-2.462*sweep**1.174+e[4]*align*lift
    e[13]=(1-align)*(1.362+.105*arc(u))+align*(target.y+e[5]*lift)
    e[14]=target.z+.423*(1-align)+e[6]*align*lift
    shell.scale.set(w,h,w)
    shell.rotation.set(-.08*(1-align),0,3.71*(1-phase(u,0,.615))**1.347+.047*rattle-.068*bounce,'YXZ')
    handle.rotation.x=-1.831+1.283*wave(u,.72)*(1-u)-.203*bounce+.227*rattle
  }
}
