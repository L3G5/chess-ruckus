import { ExtrudeGeometry, Shape } from 'three'
import { accent, opposite } from '../choreography/motion'
import { make, reveal, sides, type Props } from '../props/frame'
import { inflate, pop, wrist } from './index'

// A spectator's giant foam hand with the royal seal on both sides.
export const royalWaveProps:Props={lead:root=>{
  const mitt=make(root,m=>{
    const palm='#ed2947'
    const hand=new Shape()
    hand.moveTo(-.116,-.034)
    hand.bezierCurveTo(-.122,.097,-.295,.187,-.319,.294)
    hand.bezierCurveTo(-.33,.354,-.273,.379,-.224,.313)
    hand.lineTo(-.169,.264)
    for(const [x,y,lean] of [[-.136,.568,-.079],[-.045,.638,-.022],[.046,.597,.047],[.137,.51,.082]]){
      hand.lineTo(x-.036+lean,y-.039)
      hand.bezierCurveTo(x-.036+lean,y+.019,x+.036+lean,y+.019,x+.036+lean,y-.039)
      hand.lineTo(x+.038,.318)
    }
    hand.bezierCurveTo(.192,.171,.113,.081,.116,-.034)
    hand.closePath()
    const cushion=new ExtrudeGeometry(hand,{depth:.098,bevelSize:.012,bevelThickness:.019,bevelSegments:3,curveSegments:8})
    m.stamp(cushion,palm,[0,0,-.049])
    cushion.dispose()
    m.block('#fff7e0',[0,-.021,0],[.287,.093,.182],.034)
    m.block('#ffce46',[0,.024,0],[.28,.031,.178],.014)
    const seal=new Shape()
    seal.moveTo(-.079,.128)
    for(const [x,y] of [[-.114,.242],[-.051,.207],[0,.279],[.051,.207],[.114,.242],[.079,.128]])seal.lineTo(x,y)
    seal.closePath()
    const crown=new ExtrudeGeometry(seal,{depth:.14,bevelSize:.005,bevelThickness:.008,bevelSegments:2})
    m.stamp(crown,'#ffdf54',[0,0,-.07])
    crown.dispose()
    m.block('#ffd646',[0,.099,0],[.17,.02,.15],.007)
    for(const s of sides){
      m.ball('#fff1a1',[0,.277,.075*s],.014)
      for(const k of sides)m.ball('#fff1a1',[.115*k,.242,.075*s],.013)
    }
  },'matte')
  mitt.name='Royal glove'
  return c=>{
    const side=opposite(c.s)
    const amount=inflate(c.t)
    reveal(mitt,amount*(c.human?1.14:1)*(1+.073*accent(c.t,.449,pop,.527)))
    // The fingers fold first. Keep the cuff thick enough to cover the
    // knuckles until the last instant that the glove is on the hand.
    mitt.scale.z*=1+1.52*(1-amount)
    mitt.position.copy(c.palm(side))
    mitt.rotation.set(-.156,side===1?0:Math.PI,side*wrist(c.t),'ZXY')
  }
}}
