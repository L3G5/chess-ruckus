import { CatmullRomCurve3, Color, Vector3 } from 'three'
import type { Likeness } from './likeness'
import { abs, bell, cos, ease, max, min, mix, PI, sides, sin, type Surface } from './surface'

type CurlPoint = [x:number,y:number,z:number,radius:number]

/** One shaped lock, using a parallel-transport frame along the strand. */
function lock(model:Surface,color:Color,points:CurlPoint[],segments=7,around=6) {
  const curve=new CatmullRomCurve3(points.map(([x,y,z])=>new Vector3(x,y,z)))
  const pts=curve.getPoints(segments)
  const frames=curve.computeFrenetFrames(segments,false)
  const p=new Vector3()
  model.patch(around,segments,(u,v,i,j)=>{
    const f=v*(points.length-1), k=min(points.length-2,Math.floor(f))
    const radius=mix(points[k][3],points[k+1][3],f-k)
    const a=u*PI*2+v*.8
    p.copy(pts[j]).addScaledVector(frames.normals[j],cos(a)*radius)
      .addScaledVector(frames.binormals[j],sin(a)*radius)
    const shade=.73+.32*(i%2)+.17*sin(a*2)
    return [p.x,p.y,p.z,color,shade]
  },false,true)
}

function scalp(model:Surface,h:Likeness) {
  const { f,part,crown,hat,bun,curls,hair }=h
  const styled=!hat && h.role==='p'
  const lifted=styled && !bun
  const cropped=!f && !h.period && !h.king && h.swept<.35
  const crownHeight=hat?5:cropped?9:h.role==='b'?13:f?22:lifted?32:15
  const wave=(cropped?.1:styled?.99:f?.32:.59)*part
  const long=!bun && (f || (h.period && h.role!=='r'))
  const n=hat?42:h.role==='b'?48:52
  model.patch(n,hat?10:12,(u,v,i,j)=>{
    const angle=2*PI*(u-.5)
    const a=abs(angle), corner=ease((a-.57)/.69), side=ease((a-1.27)/.24)
    const ear=1-ease((a-1.66)/.48)
    const nape=long?(f?-136:-92):-59
    const widow=(h.king?17:6*h.swept)*bell(angle/.26)
    const brow=93+10*sin(3*a)*h.age+14*h.age+7*cos(angle*4+h.swept*PI)-widow
    const temple=-32+59*side+(f?17:0)
    const swept=styled && !cropped && !curls
    const bangs=swept?(f?41:23)*bell((angle*part+.4)/.4):0
    const raised=cropped?12:curls?-5:0
    const start=mix(nape,mix(brow-bangs+raised,temple,corner),ear)+3.2*sin(8*angle+.7)
    const g=sin(PI*.5*v)
    const sweep=wave*sin(PI*.93*v)*(1+cos(angle))*.63
    const theta=angle+sweep+(curls?.057:.018)*sin(14*v+angle*5)
    const y=mix(start,190,g)
    const [rx,front,back]=h.cross(y)
    const ridge=i%2
    const tufts=sin(theta*12+v*20)
    const height=(curls?5.9:3.9)*ridge+(curls?6.8:1.5)*tufts
    const quiff=(swept?11:0)*bell((a-.17)/.6)*bell((v-.22)/.21)
    const volume=cropped?5+.31*height:6+(long?8:1)+(curls?7:0)+height+quiff
    const lift=lifted?.5+.5*cos(angle):.5
    const fade=1-ease((g-.67)/.33)
    const thickness=(j===0?-6:volume)*fade
    const width=rx+thickness+max(0,-y-35)*(long && j>0?.38:0)
    const x=sin(theta)*width
    const cy=(front+back)/2
    const z=cy+cos(theta)*((front-back)/2+thickness+(j===0?1:5)*fade)
    const top=y+(crownHeight+height*fade)*(1+(lift-.5)*.73*fade)*g+quiff*.84
    const cap=ease((top-52)/30)
    const limitX=crown?146:hat?144:h.role==='b'?156:174
    const limitZ=crown?157:hat?153:h.role==='b'?166:189
    const limit=mix(1,1/max(1,Math.hypot(x/limitX,z/limitZ)),cap)
    const shine=(.52+.72*ridge+(curls?.24*tufts:.16*sin(3*theta+5*v)))*(.68+.32*g)
    return [x*limit,top,z*limit,hair,shine]
  },false,true)
}

function backKnot(model:Surface,h:Likeness) {
  const band=new Color(h.period?'#a88251':'#403035')
  const z=h.hat?-145:-159, y=h.hat?-51:6
  model.patch(24,8,(u,v,i)=>{
    const a=u*PI*2+sin(v*PI)*.71,b=(v-.5)*PI
    const r=cos(b)*(1+.047*cos(12*a))
    return [67*sin(a)*r,y+63*sin(b),z+59*cos(a)*r,h.hair,.66+(i%2)*.54]
  },false,true)
  for(const s of sides) {
    lock(model,band,[[s*59,y-23,z,0],[s*62,y-19,z-16,4],[s*43,y-5,z-43,4],[s*7,y+39,z-39,0]],7,5)
  }
}

function longLocks(model:Surface,h:Likeness) {
  for(const s of sides) {
    const end=h.crown?-239:-182
    const large=h.crown?1:0
    const { hair }=h
    lock(model,hair,[[s*123,91,-16,0],[s*132,24,-33,29],[s*121,-61,-49,43],
      [s*111,-133,-31,44],[s*119,end+26,-11,24],[s*132,end-4,-10,0]],12,7)
    lock(model,hair,[[s*83,101,67,0],[s*124,55,54,21],[s*135,-6,31,25],
      [s*(137+8*large),-74,22,27],[s*126,end+52,43,21],[s*111,end+20,58,0]],12,7)
    const shine=hair.clone().multiplyScalar(1.29)
    lock(model,shine,[[s*89,96,90,0],[s*117,41,76,10],[s*125,-20,60,11],
      [s*149,-82,46,8],[s*130,end+64,53,9],[s*133,end+38,62,0]],12,5)
  }
}

function whiskers(model:Surface,h:Likeness) {
  const { hair,beardLength:l }=h
  const color=hair.clone().multiplyScalar(.83)
  const long=l>29
  if(h.beard) model.patch(34,13,(u,v,i,j)=>{
    const t=2*u-1, a=abs(t), angle=1.36*t, drop=min(1,(13-j)/10)
    const root=-110+102*a**1.65-19*bell((a-.19)/.13)
    const end=-169-l+(95+l*.94)*a**2.4+5*sin(3*PI*a)**2
    const y=mix(root,end,drop)
    const ringY=max(-143,y), ring=h.cross(ringY)
    const x=sin(angle)*ring[0]
    const z=h.faceZ(x,ringY,ring)
    const band=i%2
    const radius=(2.8+band*2.9+(long?10:5)*sin(drop*PI))*ease((1-a)/.15)
    const tip=ease((-y-142)/(27+l))
    const outerX=(x+radius*sin(angle))*(1-tip*.32)
    const outerZ=z+cos(angle)*(radius+(long?21:4)*drop)-tip*(long?18:14)
    const shadow=j===13?.51:.63+.69*band
    const curl=2.6*sin(3*PI*v+a*6)*drop
    const fold=ease((3-j)/3)
    return [(outerX+curl)*(1-.33*fold),mix(y,-133+55*a,fold*fold),
      mix(outerZ,57,fold),color,shadow*(1-fold*.52)]
  })
  // The two halves of the moustache turn away from the philtrum.
  for(const s of sides) {
    const x=h.mouthW*s
    const lift=h.beard?0:17
    lock(model,hair,[[s*1,-76,142,3],[s*12,-79,145,8],[x*.68,-83,143,10],
      [x*1.06,-93+lift*.25,137,11],[x*1.19,-112+lift,132,4],[x*1.2,-123+lift,125,0]],8,7)
    if(long) lock(model,color,[[s*2,-78,148,2],[s*17,-81,152,5],[x*.81,-86,148,6],
      [x*1.1,-91,141,6],[x*1.38,-93,132,4],[x*1.58,-86,133,0]],8,5)
  }
}

export function hairstyle(model:Surface,h:Likeness) {
  scalp(model,h)
  if(h.bun) backKnot(model,h)
  if(h.f && !h.bun) longLocks(model,h)
  if(h.moustache) whiskers(model,h)
}
