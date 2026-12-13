import { Color } from 'three'
import type { Face } from '../choreography/model'
import type { Likeness } from './likeness'
import { abs, bell, cos, ease, max, min, mix, PI, sides, sin, sqrt, type Side, type Surface } from './surface'

type Muscles = {
  widen:number, inner:number, outer:number, arch:number, // eyes, then brow shape
  corners:number, gap:number, pursed:number, teeth:number, smirk:number,
}
const poses:Record<Face,Muscles> = {
  neutral:{widen:.02,inner:1.3,outer:0,arch:0,corners:3,gap:0,pursed:0,teeth:0,smirk:0},
  smile:  {widen:-.21,inner:2,outer:5,arch:0,corners:13,gap:10,pursed:0,teeth:1,smirk:0},
  smug:   {widen:-.12,inner:-2,outer:0,arch:11,corners:6,gap:0,pursed:.08,teeth:0,smirk:8},
  angry:  {widen:-.18,inner:-12,outer:3,arch:0,corners:-9,gap:5,pursed:0,teeth:1,smirk:0},
  scared: {widen:.4,inner:13,outer:-2,arch:2,corners:-7,gap:14,pursed:0,teeth:.26,smirk:0},
  shock:  {widen:.47,inner:13,outer:9,arch:0,corners:0,gap:26,pursed:.82,teeth:.04,smirk:0},
  sad:    {widen:-.12,inner:10,outer:-7,arch:1,corners:-9,gap:0,pursed:.12,teeth:0,smirk:0},
  oops:   {widen:.2,inner:6,outer:-3,arch:10,corners:-3,gap:10,pursed:.75,teeth:0,smirk:3},
  kiss:   {widen:-.76,inner:4,outer:2,arch:0,corners:2,gap:3,pursed:1,teeth:0,smirk:0},
}

const sclera=new Color('#ffebde'), pupil=new Color('#110d14')
const shine=new Color('#ffffff').multiplyScalar(2)
const enamel=new Color('#fce7d5'), oral=new Color('#37151a')

export const jawAmount=(face:Face)=>poses[face].gap/poses.shock.gap

export function expression(model:Surface,h:Likeness,face:Face,blink:number,gazeX=0,gazeY=0) {
  const mood=poses[face]
  for(const side of sides) {
    eye(model,h,mood,side,blink,face==='kiss'?0:gazeX,face==='kiss'?0:gazeY)
    eyebrow(model,h,mood,side)
  }
  mouth(model,h,mood)
  return model.bake()
}

function eye(model:Surface,h:Likeness,m:Muscles,s:Side,blink:number,gazeX:number,gazeY:number) {
  const height=h.eyeH*(1+m.widen)
  const delta=h.tilt+.11*m.corners+.15*m.smirk*s
  const cx=h.eyeX, w=h.eyeW
  const xAt=(t:number)=>s*(cx+w*t)
  function lid(t:number,upper:boolean) {
    const curve=sqrt(max(0,1-t*t))
    const y=-1+t*delta
    // The upper lid follows the cornea in an upward glance. Preserve
    // the squeeze in a smile and let both lids meet on the same arc.
    const follow=gazeY*(gazeY>0?(upper?.98:.27):(upper?.54:.74))
    const opening=height*(upper?1-.14*t:-.66)+follow
    return y+curve*mix(opening,-1.9,blink)
  }
  const inner=h.faceZ(xAt(-1),0)+3.3, outer=h.faceZ(xAt(1),0)+3.3
  const depth=(t:number,y:number) =>
    mix(inner,outer,(t+1)/2)+(1-t*t)*13.1-.016*y*y

  // The cornea bends around the socket. Both iris and catchlight are
  // clipped to the actual eyelid opening, including during partial blinks.
  model.patch(12,3,(u,v)=>{
    const t=2*u-1,y=mix(lid(t,false),lid(t,true),v)
    return [xAt(t),y,depth(t,y),sclera,(.96-.45*t*t)*(1-.59*v*v)]
  },s<0)
  const radius=h.f?10.5:10.1
  // The patch runs from inner to outer corner on both sides. Reverse
  // only the horizontal offset so the eyes look in the same direction.
  const irisX=-.8+s*gazeX,horizon=2.29+gazeY
  const underLid=(t:number,y:number)=>min(lid(t,true),max(lid(t,false),y))
  const bands=[1,.85,.62,.48,0]
  model.patch(12,4,(u,_v,_i,j)=>{
    const a=2*PI*u,r=bands[j]*radius
    const t=(irisX+cos(a)*r)/w
    const y=underLid(t,horizon+sin(a)*r)
    const edge=(j===0||j>2)
    return [xAt(t),y,depth(t,y)+.92,edge?pupil:h.iris,edge?1:1.32-.73*sin(a)]
  },s<0,true)
  model.patch(6,1,(u,v)=>{
    const t=(irisX+s*(-3.1+cos(2*PI*u)*2.4*(1-v)))/w
    const y=underLid(t,horizon+.6+sin(2*PI*u)*2.31*(1-v))
    return [xAt(t),y,depth(t,y)+1.84,shine]
  },s<0,true)

  for(const upper of [true,false]) {
    const lash=upper?(h.f?2.5:1.6):.68
    const offsets=upper?[-.46,lash,lash+.25,5,8.5,10.5,17]:[-.11,.6,2,8.9,18,28]
    const gaps=upper?[1.4,1.9,2.15,1.8,-1,.5,-2.5]:[1.2,1.5,2,1.42,.5,-.62]
    model.patch(12,offsets.length-1,(u,v,_i,j)=>{
      const t=u*2-1, line=lid(t,upper)
      const reach=.4+.6*sqrt(max(0,1-t*t))
      const off=offsets[j]*reach
      const x=xAt(t)+s*t*6*v
      const y=line+(upper?off:-off)
      const backing=h.faceZ(x,y)
      const d=depth(t,line)
      const fold=ease((abs(t)-.79)/.21)
      const join=upper?(v-.23)/.77:(v-.18)/.71
      const z=mix(d,backing,ease(join))+gaps[j]-(upper?3.8:1.1)*fold*v
      const c=h.tint(x,y)
      if(j<2) c.lerp(h.lash,upper?.98:h.f?.52:.33)
      else if(j===2) c.lerp(upper?h.eyeFold:h.ruddy,upper?.3:.43)
      else if(upper && j===4) c.lerp(h.eyeFold,h.f?.89:.76)
      else if(!upper && j===4) c.lerp(h.eyeFold,.08+h.age*.32)
      return [x,y,z,c, j===3?1.19:!upper&&j<4?1.07:1]
    },upper?s<0:s>0)
  }
}

function eyebrow(model:Surface,h:Likeness,m:Muscles,s:Side) {
  const lift=(s>0?m.arch:0)+s*h.baseline*.74
  const c=h.brow
  model.patch(10,3,(u,v)=>{
    const arch=sin(PI*u**1.36)
    const x=s*(h.eyeX-32+66*u)
    const bottom=(h.f?22:18)+(h.f?10:7)*arch-3*u+
      mix(m.inner,m.outer,u)+lift*(1+.32*arch)
    const y=bottom+(h.f?6.05:8.7)*v*(.19+ease(u*7)*.81)*(1-u**3)
    return [x,y,h.faceZ(x,y)+1.9+sin(v*PI)*1.5,c,.76+v*.59]
  },s<0)
}

function mouth(model:Surface,h:Likeness,m:Muscles) {
  const lip=h.lip
  const width=h.mouthW*(1-.54*m.pursed+.006*m.corners)
  const wall=lip.clone().lerp(oral,.67)
  const seam=lip.clone().lerp(oral,.9)
  const lower=lip.clone().lerp(h.flesh,.16)
  const bulge=[-2,2.8,7.5,8.4,6,3.5,3,3.6,4.8,8,8,5,-2]
  const teeth=m.teeth>.15
  const colors=[null,lip,lower,lower,wall,oral,oral,teeth?enamel:oral,
    teeth?enamel:seam,wall,lip,lip,null]
  const light=[1,.68,1.1,1,.71,1,1,.9,.5,.86,.92,1,1]
  model.patch(16,12,(u,_v,_i,j)=>{
    const t=2*u-1, a=abs(t), x=width*t, roll=sqrt(max(0,1-t*t))
    const cupid=bell((a-.25)/.19), corner=1-a*a
    const y0=-101+h.baseline+(m.corners+t*m.smirk)*(a*a+.24*corner)+.78*cupid
    const gap=m.gap*roll*corner**.29
    const bottom=y0-.61*gap-.85*roll, top=y0+.39*gap
    const hu=(7.3+1.9*cupid-.76*bell(a/.16))*roll*h.lipH
    const hl=(10-2.5*a)*roll*h.lipH
    const exposed=gap*m.teeth*.83
    const heights=[bottom-1.4*hl,bottom-hl,bottom-.62*hl,bottom-.2*hl,bottom,
      bottom+.24*(gap-exposed),top-exposed,top-.81*exposed,top,top+.18*hu,top+.65*hu,top+hu,top+1.61*hu]
    const y=heights[j]
    const retreat=m.gap*.24*(1-ease(j/6))
    const z=h.faceZ(x,y)+mix(.5,bulge[j]+m.pursed*6.7,roll)-retreat
    return [x,y,z,colors[j]??h.tint(x,y),light[j]*(1-.31*a*a)]
  })
}
