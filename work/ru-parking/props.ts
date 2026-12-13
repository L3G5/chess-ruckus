import {Matrix4,Vector3} from 'three'
import type {Clay} from '../../src/art/sculpt'
import {beat,ramp} from '../choreography/motion'
import {make,type Props} from '../props/frame'
import {again,closeIn,height,land,rubber,setDown,stop} from './index'

function cone(m:Clay){
  const orange='#fb4912',red='#ce250d',white='#fffbec'
  m.block('#232037',[0,.028,0],[.438,.056,.438],.023)
  m.block(orange,[0,.058,0],[.431,.03,.431],.014)
  m.ring(red,[0,.081,0],.184,.013)
  m.lathe(orange,[[.196,.071],[.195,.092],[.058,.574],[.054,.586],[.041,.586]])
  for(const [a,b] of [[.186,.277],[.366,.457]]){
    const width=(y:number)=>.198-(y-.092)*.284
    m.lathe(white,[[width(a)-.004,a-.003],[width(a),a],[width(b),b],[width(b)-.004,b+.003]])
  }
  m.ring(red,[0,.11,0],.192,.006)
  m.ring(orange,[0,height-.012,0],.053,.012)
  m.drum('#5b1c17',[0,.571,0],.047,.044,.019)
}

export const parkingProps:Props={
  lead:root=>{
    const marker=make(root,cone)
    marker.name='Traffic cone'
    marker.matrixAutoUpdate=false
    const at=new Vector3(),grip=new Vector3(),size=new Vector3()
    const basis=new Matrix4()
    return (c,actor)=>{
      const {t,s}=c
      const grow=ramp(t,.111,.165)
      marker.visible=grow>.005&&t<land-.001
      if(!marker.visible)return
      const place=ramp(t,.188,setDown)
      const slide=ramp(t,.316,.385)
      const squash=rubber(t)/height
      const spread=grow*(1+.199*(1-squash))*(1-ramp(t,again+.051,land))
      size.set(spread,grow*squash,spread)
      // Keep the marker fixed on the tile during both turns. Its
      // position starts at the glove and ends directly under the rook.
      at.set(.333*s*(1-slide),0,stop*(1-closeIn(t))-.552*(1-slide))
        .applyAxisAngle(c.root.up,actor.root.rotation.y).add(c.foot)
      at.y=c.floor
      grip.set(0,0,.119).applyAxisAngle(c.root.up,actor.root.rotation.y)
        .add(c.palm(s,0,.009).applyMatrix4(c.root.matrix))
      grip.y-=grow*(height-.037)
      at.lerp(grip,1-place)
      const twist=actor.root.rotation.y+.124*s*beat(t,.274,.379,.588,.727)
      basis.makeRotationY(twist).scale(size).setPosition(at)
      marker.matrix.copy(c.root.matrix).invert().multiply(basis)
      marker.matrixWorldNeedsUpdate=true
    }
  },
}
