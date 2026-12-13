import { Color } from 'three'
import type { Likeness } from './likeness'
import { abs, bell, cos, ease, mix, PI, sides, sin, type Surface } from './surface'

const levels=[-170,-166,-157,-145,-129,-115,-105,-96,-84,-68,-51,-35,-20,-9,1,12,23,33,46,64,85,106,127,146,165,179,187,190]

export function sculpt(model:Surface,h:Likeness) {
  const rings=levels.map(h.cross)
  model.patch(44,levels.length-1,(_u,_v,i,j)=>{
    const y=levels[j], ring=rings[j]
    const front=i<=34, theta=PI*(front?i/34-.5:(i-34)/10+.5)
    const x=sin(theta)*ring[0]
    const z=front?h.faceZ(x,y,ring):mix(ring[2],(ring[1]+ring[2])/2,1+cos(theta))
    return [x,y,z,h.tint(x,y,!front)]
  },false,true)
  nose(model,h)
  ears(model,h)
  if(h.age>.36) creases(model,h)
}

function nose(model:Surface,h:Likeness) {
  // Cross sections rise from the columella, around the tip and into the brow.
  // Each section lists offsets from the plane of the cheeks out to the alae.
  const nasal=[
    [-73,20, -1, -1, -1, -1, -1, -1, -1, -2],
    [-69,28, 11,  8,  5,  4,  4,  6,  3, -2],
    [-65,32, 21, 18, 11,  9, 13, 15,  7, -2],
    [-61,34, 29, 26, 18, 15, 19, 17,  8, -2],
    [-56,35, 37, 34, 26, 21, 21, 17,  7, -2],
    [-49,34, 39, 37, 30, 23, 19, 14,  5, -2],
    [-42,31, 36, 34, 28, 19, 13,  9,  4, -2],
    [-31,29, 30, 29, 23, 16, 11,  7,  2, -2],
    [-18,28, 24, 23, 19, 14,  9,  5,  2, -2],
    [-4,27, 18, 17, 14, 11,  8,  5,  2, -2],
    [10,30, 11, 11,  9,  7,  4,  2, .5, -1],
    [23,30,  3,  3,  3,  2,  1, .5,  0, -1],
    [36,34, -1, -1, -1, -1, -1, -1, -1, -2],
  ]
  const nostril=h.lash.clone().lerp(new Color('#421c1b'),.7)
  model.patch(14,nasal.length-1,(u,v,i,j)=>{
    const k=abs(i-7), row=nasal[j]
    const x=(2*u-1)*row[1]*h.nose
    const y=row[0]+bell((j-2)/2.7)*ease(k/4)*5-h.length*bell((j-4)/5)
    const z=h.faceZ(x,y)+row[k+2]+bell(k/3.5)*bell((j-7)/3)*h.bridge
    const shadow=(j===2 || j===3)?[0,.14,.92,.96,.36,0,0,0][k]:0
    const c=h.tint(x,y).lerp(h.ruddy,.19*bell((j-5)/2)).lerp(nostril,shadow)
    return [x,y,z,c,.77+.23*ease(j/4)-.12*bell((k-5)/1.5)*bell((j-5)/2.6)]
  })
}

function creases(model:Surface,h:Likeness) {
  // Tapered creases follow the changing depth of the cheeks and forehead.
  const depth=ease((h.age-.32)/.64)
  for(const s of sides) {
    model.patch(8,2,(u,v)=>{
      const lift=sin(u*PI)
      const x=s*(27+24*u+5*lift+3*v)
      const y=-58-54*u-h.length*(1-u)
      return [x,y,h.faceZ(x,y)+1,h.tint(x,y),1-lift*(.11+.31*depth)*(1-1.4*v)]
    },s<0)
    if(h.age<.53) continue
    model.patch(8,2,(u,v)=>{
      const x=s*(h.eyeX-21+53*u)
      const y=-13-9*sin(u*PI)-4*v
      return [x,y,h.faceZ(x,y)+.67,h.tint(x,y),1-sin(u*PI)*.39*depth*(1-1.5*v)]
    },s>0)
    for(const angle of [-1,.5]) {
      model.patch(4,1,(u,v)=>{
        const x=s*(h.eyeX+23+19*u), y=-1+angle*10*u+1.5*v
        return [x,y,h.faceZ(x,y)+.8,h.tint(x,y),1-sin(u*PI)*.43*depth*(1-1.3*v)]
      },s<0)
    }
  }
  if(h.age<.6) return
  for(const y0 of [51,64]) {
    model.patch(12,2,(u,v)=>{
      const x=(u-.5)*(y0===51?136:114)
      const y=y0+4*sin(u*PI)+v*2.8+sin(x/11)
      return [x,y,h.faceZ(x,y)+.6,h.tint(x,y),1-sin(u*PI)*.29*depth*(1-1.5*v)]
    })
  }
}

function ears(model:Surface,h:Likeness) {
  // A single folded shell per ear. The front-facing concha runs continuously
  // around the helix and returns underneath the side of the skull.
  const profile=[
    [.03,-11,.62],[.79,-8,.69],[1,-2,.81],[.98,5,.99],
    [.8,7,1],[.66,2,.6],[.54,5,.88],[.36,1,.51],[.05,-2,.35],
  ]
  for(const s of sides) {
    model.patch(11,profile.length-1,(u,_v,_i,j)=>{
      const a=u*PI*2, [r,height,shadow]=profile[j], top=sin(a)
      const local=r*(17*cos(a)*(1+top*.16)+top*6)
      const y=-19+top*38*r
      const x=s*(130*h.width+local*.79+height*.61)
      const z=-3-local*.61+height*.79
      return [x,y,z,h.flesh.clone().lerp(h.ruddy,.36),shadow]
    },s<0,true)
  }
}
