import {ExtrudeGeometry,Shape,type Group} from 'three'
import {flat,gold,make,sides} from '../props/frame'
import {amber,assembly,ivory,sky} from '../ru-props/helpers'

export function stationery(root:Group){
  const envelope=assembly(root,'From your greatest admirer')
  make(envelope,m=>{
    m.block('#fff1cb',[0,0,0],[.31,.192,.019],.006)
    for(const s of sides){
      m.tube('#d49167',[[s*.149,-.087,.014],[s*.064,-.027,.014],[0,.009,.014]],.004)
      m.tube('#dc875b',[[s*.15,.087,.013],[s*.071,.021,.013],[0,-.025,.013]],.006)
    }
    m.block('#da3967',[0,-.029,.019],[.065,.065,.009],.006,[0,0,.785])
    for(const s of sides)m.ball('#da3967',[s*.024,-.007,.02],[.024,.026,.008])
  },'matte').name='Envelope'
  return envelope
}

export function domino(root:Group){
  const mask=make(root,m=>{
    for(const s of sides){
      m.ring('#5c247b',[.09*s,0,0],.079,.029,flat)
      m.ring(gold,[.09*s,0,.018],.066,.008,flat)
      m.ball('#732492',[.17*s,.055,0],[.037,.093,.021],[0,0,-s*.678])
      m.ball('#ce2775',[.192*s,.079,.013],[.018,.056,.014],[0,0,-s*.689])
      m.ball(amber,[.168*s,.022,.03],.013)
    }
    m.ball('#6c195d',[0,-.01,0],[.027,.043,.019])
    m.ball(sky,[0,.008,.019],[.019,.024,.009])
  })
  mask.name='Venetian mask'
  return mask
}

export function fanKit(root:Group){
  const hinge=assembly(root,'One faint per customer')
  const fabric=new Shape()
  fabric.moveTo(-.009,.048)
  fabric.lineTo(-.036,.211)
  fabric.quadraticCurveTo(0,.227,.036,.211)
  fabric.lineTo(.009,.048)
  fabric.closePath()
  const shape=new ExtrudeGeometry(fabric,{depth:.004,bevelEnabled:false,curveSegments:4})
  const sticks=Array.from({length:9},(_,i)=>{
    const rib=make(hinge,m=>{
      m.stamp(shape,i%2?'#eb4f60':'#a90f4b')
      m.block('#efb65a',[0,.092,.004],[.009,.184,.009],.003)
      m.ball(ivory,[0,.182,.009],[.013,.023,.005])
      m.ball(amber,[0,.211,.006],.009)
    })
    rib.position.z=-i*.0048
    return rib
  })
  shape.dispose()
  make(hinge,m=>m.ball(gold,[0,0,.007],.023)).name='Fan pivot'
  return {hinge,sticks}
}
