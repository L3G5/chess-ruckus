import { Color, type Group } from 'three'
import { tau, type Point } from '../../src/art/sculpt'
import { accent, beat, ramp, wave } from '../choreography/motion'
import { gold, make, reveal, sides } from '../props/frame'
import type { Routine } from '../ru-ensemble-props/marks'
import { tray } from './hands'

const cream='#fffad5',syrup='#e1083c'

export function cake(root:Group):Routine {
  const dish=make(root,m=>{
    m.lathe('#046793',[[0,-.036],[.164,-.036],[.219,-.016],[.223,.003],[.16,-.004],[0,-.004]],undefined,undefined,32)
    m.ring(gold,[0,.002,0],.218,.006,undefined,32)
    m.drum('#b15327',[0,.057,0],.186,.186,.121,undefined,32)
    m.drum('#ffb135',[0,.026,0],.189,.187,.039,undefined,32)
    m.drum(cream,[0,.053,0],.19,.191,.018,undefined,32)
    m.drum(syrup,[0,.071,0],.191,.19,.018,undefined,32)
    m.drum('#ffbd4d',[0,.096,0],.19,.188,.033,undefined,32)
    m.lathe(cream,[[.178,.097],[.193,.105],[.194,.123],[.188,.134],[.169,.139],[0,.14]],undefined,undefined,32)
    for(let i=0;i<14;i++) {
      const v=i*tau/14,x=Math.sin(v),z=Math.cos(v)
      m.ball(cream,[.182*x,.108,.182*z],[.038,i%3===1?.038:.023,.015],[0,v,0])
      m.ball(i%2?syrup:'#ff9eac',[.147*x,.144,.147*z],[.029,.024,.028])
    }
    // A single fat barber-pole candle, with the wick still visible in the dark.
    const x=.074
    m.drum('#147dd1',[x,.197,.051],.036,.036,.132,undefined,18)
    const stripe:Point[]=[]
    for(let i=0;i<=32;i++)stripe.push([x+.034*Math.cos(i*tau/14),.141+i*.0036,.051+.034*Math.sin(i*tau/14)])
    m.tube('#fffdec',stripe,.008,6,35,false)
    m.drum('#9ff2ff',[x,.26,.051],.037,.037,.009,undefined,18)
    m.tube('#301428',[[x,.26,.051],[x,.282,.051],[x+.008,.293,.051]],.007,6,5)
  })
  dish.name='Anniversary cake'
  const fire=make(dish,m=>{
    m.lathe(new Color(2.1,.157,.004),[[0,0],[.025,.005],[.05,.031],[.05,.058],[.031,.092],[0,.167]],undefined,undefined,16)
    m.ball(new Color(2.2,.9,.007),[0,.056,.012],[.041,.064,.045])
    m.ball(new Color(2.5,1.7,.148),[0,.043,.033],[.028,.043,.033])
    m.ball(new Color(3,2.7,.88),[.002,.033,.056],[.017,.029,.017])
  },'matte')
  fire.name='Trick flame'
  fire.position.set(.074,.276,.051)
  const spark=make(dish,m=>{
    for(const s of sides){
      m.ball(new Color(2.8,1.5,.03),[s*.088,.023,0],[.012,.034,.011],[0,0,-s*1.21])
      m.ball(new Color(2.2,.42,.02),[s*.077,-.015,0],[.008,.019,.008],[0,0,s*1.29])
    }
  },'matte')
  spark.name='Relight'
  const smoke=make(dish,m=>{
    m.tube('#b1bbd5',[[0,0,0],[.029,.022,0],[.086,.031,.007],[.095,.063,.002],
      [.067,.079,.005],[.062,.052,0],[.116,.06,.007],[.141,.091,.011]],.008,6,23)
  },'matte')
  smoke.name='Wisp'
  return (a,_b,t)=>{
    reveal(dish,beat(t,.018,.113,.88,.979))
    const blow=beat(t,.27,.449,.502,.528)
    const pop=accent(t,.686,.739,.799)
    const beard=a.head.distanceTo(a.crown)>.315
    dish.rotation.set(.164+.036*blow,0,tray(dish,a),'ZXY')
    dish.position.z+=.011
    dish.position.y-=.035+.025*accent(t,.19,.34,.42)+.019*accent(t,.666,.744,.8)
    dish.scale.y*=beard?.745:.861
    // A shallow cake leaves room for the badges and the portrait frames.
    dish.scale.z*=.685
    const lit=1-ramp(t,.45,.51)+ramp(t,.693,.742)
    reveal(fire,lit)
    fire.rotation.z=-1.26*blow+.066*wave(t,8)
    fire.scale.x*=1-.42*blow-.16*pop
    fire.scale.y*=1+.057*wave(t,9)+.17*blow+.22*pop
    reveal(spark,beat(t,.7,.737,.768,.821))
    spark.position.set(.074,.356,.051)
    reveal(smoke,beat(t,.501,.552,.639,.696))
    const drift=ramp(t,.507,.697)
    smoke.position.set(.082+.02*drift,.29+.025*drift,.051)
    smoke.rotation.z=.18*wave(t,5)
  }
}
