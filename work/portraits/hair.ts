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
  const frontWave=curls?.45+.23*h.swept:.79+.22*h.swept
  const wave=(cropped?.12:styled?frontWave:f?.32:.51)*part
  const long=!bun && (f || (h.period && h.role!=='r'))
  const loose=f && long
  const n=hat?42:h.role==='b'?48:52, rows=hat?10:12
  model.patch(n,rows,(u,v,i,j)=>{
    const angle=2*PI*(u-.5)
    const a=abs(angle), corner=ease((a-.57)/.69), side=ease((a-1.27)/.24)
    const ear=1-ease((a-(loose?1.13:1.66))/.48)
    const nape=loose?(crown?-208:-161)+12*cos(9*angle)+8*sin(5*angle):long?-92:-59
    const widow=(h.king?17:6*h.swept)*bell(angle/.26)
    const brow=93+10*sin(3*a)*h.age+14*h.age+7*cos(angle*4+h.swept*PI)-widow
    const temple=-32+59*side+(f?17:0)
    const swept=styled && !cropped && !curls
    const bangs=swept?(f?41:23)*bell((angle*part+.4)/.4):0
    const raised=cropped?12:curls?-5:0
    const start=mix(nape,mix(brow-bangs+raised,temple,corner),ear)+(curls?6:3.2)*sin(8*angle+.7)
    // Continue loose hair past the jaw at ear width. Fold the bottom
    // row back under the nape so the neck stays in shadow in profile.
    const edge=loose?1-ear:0
    const g=sin(PI*.5*max(0,(j-1.3*edge)/(rows-1.3*edge)))
    const y=mix(start,190,g)
    const sweep=wave*bell((y-144)/54)*(1+cos(angle))*.51
    const theta=angle+sweep+(curls?.088:.019)*sin(y*.042+angle*4)
    const hanging=loose?ease((-y-12)/65):0
    const [rx,front,back]=h.cross(mix(y,-40,hanging))
    const ridge=(i%2)*(.83+.22*cos(7*angle))
    const tufts=sin(angle*7+y*(curls?.042:.029)+1.13*sin(4*angle))
    const height=(curls?4.5:2.8)*ridge+(curls?8.8:3.5)*tufts
    const quiff=(swept?11:0)*bell((a-.17)/.6)*bell((v-.22)/.21)
    const volume=cropped?5+.31*height:6+(long?8:1)+(curls?7:0)+height+quiff
    const lift=lifted?.5+.5*cos(angle):.5
    const fade=1-ease((y-137)/53)
    const fold=hanging*sin(6*angle-y*.022)
    const thickness=(j===0?-6:volume+fold*5)*fade
    const width=rx+thickness+max(0,-y-35)*(long && !f && j>0?.38:0)
    const swirl=hat?0:ease((y-130)/60)*(cropped?.12:.45)
    const x=sin(theta)*width+17*part*swirl
    const cy=(front+back)/2
    const z=cy+cos(theta)*((front-back)/2+thickness+(j===0?1:5)*fade)-15*swirl
    const top=y+(crownHeight+height*fade)*(1+(lift-.5)*.73*fade)*g+quiff*.84
    const cap=ease((top-52)/30)
    const limitX=crown?146:hat?144:h.role==='b'?156:174
    const limitZ=crown?157:hat?153:h.role==='b'?166:189
    const limit=mix(1,1/max(1,Math.hypot(x/limitX,z/limitZ)),cap)
    const shine=(.55+.76*ridge+.29*tufts+.18*cos(3*angle+v*7))*(.64+.36*g)
    const tuck=j===0?edge:0
    const tips=(1-ease((j-1)/2))*edge
    return [x*limit*(1-.38*tuck-.17*tips),mix(top,-108,tuck),
      z*limit*(1-.44*tuck-.14*tips),hair,shine*(1-.72*tuck)]
  },false,true)
}

function backKnot(model:Surface,h:Likeness) {
  const band=new Color(h.period?'#a88251':'#403035')
  const z=h.hat?-145:-159, y=h.hat?-51:6
  // Wind the hair into a shallow recess at the back of the knot.
  model.patch(24,8,(u,v,i)=>{
    const a=u*PI*2+v*3.1*h.part,b=v*PI
    const ridge=sin(6*u*PI+v*2.8)
    const r=sin(b)*(1+.05*ridge)
    const knot=12*bell(v/.12)
    return [69*cos(a)*r,y+55*sin(a)*r,z-58*cos(b)+knot,h.hair,(.55+(i%2)*.82+.21*ridge)*(1-knot/21)]
  },false,true)
  for(const s of sides) {
    lock(model,band,[[s*47,y+25,z,0],[s*64,y+16,z-23,4],[s*52,y-8,z-37,4],[0,y-24,z-51,3]],7,5)
  }
}

function longLocks(model:Surface,h:Likeness) {
  const { hair,crown,curls,swept,part }=h
  const wave=(curls?3.61:2.99)*PI
  const section=[-1.67,-.88,-.21,.18,.81,1.65,PI]
  const paint=[.37,1.41,.58,1.54,.77,.31,.34]
  for(const s of sides) {
    const full=s===part
    const end=(crown?-237:-182)+(full?0:16)
    const phase=(full?0:1.37)+swept*2.5
    // The outer faces of each broad lock get most of the cross section.
    // Two longer edges close it under the ear. Stagger the ends and lay
    // a finer curl across the temple, catching the light at each bend.
    for(const layer of ['back','front','fine']) {
      const front=layer!=='back', fine=layer==='fine'
      const span=fine?12:front?(full?36:31):51
      const flick=fine?29:front?21:3
      const tip=end+(fine?47-17*swept:front?17-30*swept:0)
      model.patch(fine?3:section.length,layer==='front'?14:13,(u,v,i)=>{
        const a=wave*v+phase+(front?0:2.05-1.4*v)
        const rise=ease(v/.31)
        const bend=sin(a)*(curls?12:10+4*swept)*rise
        const turn=(front?.83:.02)+.38*cos(a)
        const curl=ease((v-.76)/.24)
        const x=mix(front?79:95,137,rise)+bend-(front?29:18)*v**4
          +(fine?(7*cos(a)+2)*rise:0)+curl*flick
        const z=(front?67:0)-(front?26:16)*sin(PI*v)+11*rise*cos(a)+(fine?23*rise-24*curl:0)
        const width=span*ease(v/.235)*(1-v**4)
        const t=fine?PI*2*u:section[i]
        const across=sin(t)*width
        const out=cos(t)*width*(front?.52:.46)
        const tint=fine?1.55:paint[i]
        const shade=tint*(.47+.53*rise)*(.98+.38*cos(a+.3))*(front?1:.88)
        return [s*(x+cos(turn)*out-sin(turn)*across),mix(124,tip,v)+curl*(front?13:5),
          z+sin(turn)*out+cos(turn)*across,hair,shade]
      },s<0,true)
    }
  }
}

function whiskers(model:Surface,h:Likeness) {
  const { hair,beardLength:l }=h
  const color=hair.clone().multiplyScalar(.83)
  const long=l>29
  if(h.beard) model.patch(34,13,(u,v,i,j)=>{
    const t=2*u-1, a=abs(t), angle=1.36*t, drop=min(1,(13-j)/10)
    const tuft=sin(19*t+9*drop+h.swept*4)*ease((1-a)/.25)
    const root=-110+104*a**1.65-19*bell((a-.19)/.13)+2.2*tuft
    const end=-169-l+(95+l*.94)*a**2.4+5*sin(3*PI*a)**2+(long?4:2)*tuft
    const y=mix(root,end,drop)
    const ringY=max(-143,y), ring=h.cross(ringY)
    const x=sin(angle)*ring[0]
    const z=h.faceZ(x,ringY,ring)
    const band=(i%2)*(.93+.23*cos(13*t))
    const radius=(3.2+band*2.3+(long?11+4*tuft:5+1.9*tuft)*sin(drop*PI))*ease((1-a)/.15)
    const tip=ease((-y-142)/(27+l))
    const outerX=(x+radius*sin(angle))*(1-tip*.32)
    const outerZ=z+cos(angle)*(radius+(long?21:4)*drop)-tip*(long?18:14)
    const shadow=j===13?.54:.59+.69*band+.24*tuft+.18*sin(10*t+h.part*drop*5)
    const curl=(long?6:2.4)*sin(3*PI*v+5*t+h.swept*4)*drop*ease((1-a)/.34)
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
