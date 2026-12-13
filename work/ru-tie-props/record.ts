import type { Group } from 'three'
import { tau, type Point } from '../../src/art/sculpt'
import { accent, beat, ramp } from '../choreography/motion'
import { gold, ink, make, reveal, sides } from '../props/frame'
import { type Routine } from '../ru-ensemble-props/marks'
import { tray } from './hands'

/** A repeating scratch. The cream index on the label passes the red
 * cartridge at the same angle each time, even as the kings get ahead. */
export function record(root:Group):Routine {
  const deck=make(root,m=>{
    m.block('#064463',[0,-.025,0],[.462,.071,.38],.026)
    m.block('#21c7bb',[0,.002,0],[.466,.047,.391],.022)
    m.drum('#fce6a5',[-.024,.022,0],.186,.191,.024,undefined,40)
    for(const s of sides) {
      for(const z of sides)m.ball(gold,[s*.212,.011,z*.171],[.018,.016,.017])
      m.drum(s===1?'#ff3f2a':'#f8f4e4',[.196,.034,.109+s*.025],.02,.02,.023,undefined,12)
    }
    m.drum(ink,[.186,.035,-.116],.036,.034,.032,undefined,14)
    m.drum(gold,[.186,.05,-.116],.027,.027,.025,undefined,14)
  })
  deck.name='Turntable'
  const vinyl=make(deck,m=>{
    m.drum('#0c0c1d',[0,0,0],.179,.179,.016,undefined,48)
    for(const r of [.099,.119,.15,.171])m.ring('#373552',[0,.007,0],r,.002,undefined,44)
    for(const s of sides) {
      for(const [r,w] of [[.136,.004],[.159,.002]]) {
        const path:Point[]=[]
        for(let i=-3;i<=3;i++)path.push([s*r*Math.cos(i*.1),.009,s*r*Math.sin(i*.1)])
        m.tube('#91aed6',path,w,5,8,false)
      }
    }
    m.drum('#fd392b',[0,.009,0],.078,.078,.008,undefined,30)
    m.drum('#ffbf09',[0,.012,0],.058,.058,.007)
    m.drum(ink,[0,.017,0],.018,.018,.009,undefined,12)
    m.drum('#fffbd9',[0,.024,0],.008,.008,.009,undefined,10)
    m.ball('#fffdea',[0,.015,.059],[.013,.005,.019])
    m.block('#fffdea',[0,.012,.087],[.009,.005,.027],.002)
  },'matte')
  vinyl.name='Skipping record'
  vinyl.position.set(-.024,.042,0)
  const arm=make(deck,m=>{
    m.tube('#282640',[[0,0,0],[0,.036,0],[-.04,.036,.113],[-.09,.028,.182]],.014)
    m.tube('#f0f7ff',[[0,.024,0],[0,.045,0],[-.04,.045,.113],[-.09,.037,.182]],.009)
    m.ball('#eef7ff',[0,.039,0],.019)
    m.block('#fc2a26',[-.096,.025,.188],[.044,.034,.071],.008,[0,-.716,0])
    m.block(gold,[-.105,.008,.194],[.041,.009,.046],.004,[0,-.716,0])
    m.drum(ink,[-.113,-.005,.206],.008,.003,.023,undefined,8)
  })
  arm.name='Pickup'
  arm.position.set(.186,.066,-.116)
  return (a,_b,t)=>{
    const show=beat(t,.013,.115,.867,.973)
    reveal(deck,show)
    const hit=accent(t,.163,.18,.228)+accent(t,.423,.44,.488)+accent(t,.683,.70,.748)
    const drift=(t-.18)/.26
    const approach=drift-Math.floor(drift+1e-8)
    deck.rotation.set(.844-.052*hit,0,tray(deck,a),'ZXY')
    vinyl.rotation.y=tau*drift+.88-.36*hit
    arm.rotation.set(-.72*(1-show)-.32*hit,-.145*hit+.052*approach*ramp(approach,0,.8)*(1-hit),0,'YXZ')
  }
}
