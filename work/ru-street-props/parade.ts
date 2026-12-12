import { Vector3 } from 'three'
import { tau } from '../../src/art/sculpt'
import { accent, arc, beat, ramp, wave } from '../choreography/motion'
import { gold, make, reveal, sides } from '../props/frame'
import { assembly, cherry, coal, ivory } from '../ru-props/helpers'
import type { Build } from './index'

const blue='#113969',red='#cb1834',silk='#fff2cf',lemon='#ffdb69'
export const drum:Build=root=>{
  const body=assembly(root,'Parade drum')
  const drum=make(body,m=>{
    m.lathe(red,[[.218,-.239],[.238,-.239],[.238,-.004],[.218,-.004]],undefined,undefined,40)
    m.lathe('#46192e',[[.22,-.004],[.22,-.238]],undefined,undefined,40)
    for(const i of [0,1]){
      const y=-.02-i*.2
      m.lathe(blue,[[.211,y-.018],[.249,y-.018],[.25,y+.018],[.211,y+.018],[.211,y-.018]],
        undefined,undefined,40)
      m.ring(lemon,[0,y+.017,0],.245,.008,undefined,40)
      m.ring(gold,[0,y-.016,0],.247,.007,undefined,40)
    }
    for(let i=0;i<16;i++){
      const angle=i*tau/16,way=i%2?1:-1
      const y=-.12+.088*way
      m.tube(ivory,Array.from({length:6},(_,j)=>{
        const a=angle+tau*j/80
        return [.245*Math.sin(a),y-.176*way*j/5,.245*Math.cos(a)]
      }),.008,6,6,false)
      m.ball(gold,[.249*Math.sin(angle),y,.249*Math.cos(angle)],.018)
    }
  })
  drum.name='Brass hoops'
  const skin=make(body,m=>{
    m.drum(silk,[0,-.008,0],.222,.222,.016,undefined,40)
    m.ring('#ce8349',[0,.001,0],.195,.006,undefined,40)
    m.ring('#f4c176',[0,.001,0],.183,.006,undefined,40)
  },'matte')
  skin.name='Drumhead'
  const rim=new Vector3()
  return (t,a)=>{
    const dive=ramp(t,.552,.664)
    const jump=ramp(t,.519,.543)
    const impact=accent(t,.151,.19,.239)+accent(t,.316,.35,.399)
    const bounce=accent(t,.603,.669,.728)
    const passed=ramp(t,.621,.69)
    const shake=wave(t,21)*beat(t,.63,.67,.69,.773)
    const arrive=ramp(t,.04,.123)
    const exit=ramp(t,.879,.961)
    const top=a.plush?.367:.41
    body.position.set(0,top-.03*impact,.359).applyMatrix4(a.root.matrix)
    // Leave the instrument behind when the player jumps. The falling
    // gloves catch the rim and only then does it bounce back up.
    rim.set(.359*Math.sin(a.yaw),top,.359*Math.cos(a.yaw)).multiplyScalar(a.size)
    rim.x+=a.foot.x
    rim.z+=a.foot.z
    rim.y+=a.floor
    body.position.lerp(rim,jump)
    rim.copy(a.eyes).applyMatrix4(a.root.matrix)
    const level=(rim.y-.051*a.size-a.floor)*passed+.424*(1-passed)
    const h=Math.max(.302,level-.038*bounce+.019*shake)
    rim.lerp(a.foot,.71)
    rim.y=a.floor+h
    body.position.lerp(rim,dive)
    body.position.y-=(h-.024)*exit
    body.rotation.set((a.pitch-.061)*(1-jump),a.yaw,a.roll*(1-jump)+.05*shake,'YXZ')
    const radius=a.size*(1+.074*impact)*(1-dive)+(1.723+.137*bounce)*dive
    const length=a.size*(1-.112*impact)*(1-dive)+dive*(h-.018-.025*Math.abs(shake))/.246
    body.scale.set(radius,length*(1-exit),radius).multiplyScalar(arrive)
    body.visible=arrive>.005&&exit<.981
    skin.position.y=-.031*impact-.138*dive
    reveal(skin,1-ramp(t,.537,.603))
  }
}

const knit='#008489',wool='#79e7d1',toe='#dc3156',lip='#650d3a'

export const puppet:Build=root=>{
  const queen=assembly(root,'Sock queen')
  make(queen,m=>{
    m.lathe(knit,[[0,-.096],[.116,-.096],[.121,-.04],[.114,.003],[.102,.063],[.084,.158],[0,.185]])
    for(const [y,r] of [[-.022,.119],[.041,.111],[.091,.099]])m.drum(wool,[0,y,0],r-.003,r+.003,.023)
    m.ball(toe,[0,.054,-.083],[.085,.076,.058])
    m.ring(silk,[0,-.095,0],.111,.017)
    for(let i=0;i<18;i++){
      const angle=i*tau/18
      m.ball(blue,[.112*Math.sin(angle),-.064,.112*Math.cos(angle)],[.024,.036,.019],[0,angle,0])
    }
  },'matte')
  const lower=make(queen,m=>{
    m.ball(knit,[0,-.043,.089],[.116,.052,.13])
    m.ball(toe,[0,-.039,.166],[.101,.05,.065])
    m.ball(lip,[0,-.008,.11],[.112,.021,.118])
    m.ball('#ff7891',[0,.001,.163],[.073,.019,.06])
  },'matte')
  lower.name='Chin'
  const head=assembly(queen,'Talking toe')
  make(head,m=>{
    m.ball(knit,[0,.068,.05],[.124,.087,.137])
    m.ball(toe,[0,.048,.168],[.106,.055,.075])
    m.ball(lip,[0,.013,.11],[.115,.018,.118])
    for(const s of sides){
      m.ball(silk,[s*.064,.12,.121],.059)
      m.ball(coal,[s*.066,.126,.169],[.029,.036,.022])
      m.ball('#ffffff',[s*.062-.007,.139,.187],.011)
      m.ball(coal,[s*.076,.172,.146],[.052,.012,.012],[0,0,s*.28])
      m.ball('#ffcf4b',[s*.119,.06,.065],.021)
    }
  },'matte')
  const crown=make(head,m=>{
    m.lathe('#f6a122',[[.073,0],[.09,.009],[.093,.056],[.08,.055],[.073,0]])
    m.ring(lemon,[0,.012,0],.086,.011)
    for(let i=0;i<7;i++){
      const a=i*tau/7,x=Math.sin(a),z=Math.cos(a)
      m.drum(lemon,[.087*x,.074,.087*z],.011,.041,.079,undefined,7)
      m.ball(i%2?lemon:cherry,[.087*x,.116,.087*z],.019)
    }
  },'metal')
  crown.name='Crooked crown'
  crown.position.set(0,.139,.023)
  head.position.set(0,.144,-.037)
  lower.position.copy(head.position)
  return (t,a)=>{
    const talk=accent(t,.193,.235,.266)+accent(t,.268,.296,.326)+accent(t,.326,.357,.398)
    const peep=beat(t,.601,.65,.692,.738)
    const clamp=ramp(t,.662,.748)
    const snap=accent(t,.704,.752,.804)
    const loose=beat(t,.193,.225,.389,.465)+beat(t,.62,.674,.758,.82)
    const mouth=.094*(1-clamp)+.883*talk+1.04*peep
    queen.position.copy(a.wrist).applyMatrix4(a.root.matrix)
    queen.rotation.set(-.14-.13*peep+.175*snap,a.view+a.s*(.544+.221*talk-.626*clamp),
      a.s*(-.128+.182*talk-.155*peep+.233*clamp),'YXZ')
    reveal(queen,beat(t,.072,.184,.884,.952)*a.size*(1-.053*snap))
    head.rotation.x=-.319*mouth
    lower.rotation.x=.735*mouth
    crown.rotation.z=a.s*(-.13+.22*loose*wave(t,13.5)-.212*snap)
    crown.position.y=.139+.013*talk+.021*peep+.043*arc(t,.736,.804)
  }
}
