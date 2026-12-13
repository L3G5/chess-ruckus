import { BufferGeometry, DoubleSide, Float32BufferAttribute, Group, MeshPhongMaterial, Vector3 } from 'three'
import { halfPi, type Clay } from '../../src/art/sculpt'
import { across, make, reveal, sides, type Props } from '../props/frame'
import { accent, beat, ramp } from '../choreography/motion'
import { gap, land, pull, rail, reply, shade, sidestep, stepAt, wave, width } from './marks'

const brass='#a35c1c',gilt='#efb64f',silk='#163341',velvet='#0e2436',flax='#ffe59c'
const half=width*.5

// The light comes through the fabric. Kinks and a soft outer halo let
// the edges of the crown follow the folds instead of floating in front.
const cloth=new MeshPhongMaterial({vertexColors:true,side:DoubleSide,shininess:8,specular:0x14181d})
cloth.onBeforeCompile=shader=>{
  shader.vertexShader='attribute vec3 windowLight; varying vec3 projection;\n'+shader.vertexShader.replace(
    '#include <begin_vertex>','#include <begin_vertex>\nprojection = windowLight;')
  shader.fragmentShader='varying vec3 projection;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec2 p = vec2(abs(projection.x),projection.y);
    float band = max(p.x - .187, abs(p.y + .146) - .017);
    float peak = max(p.x - .222 - .31 * p.y,
      p.y - .194 + 1.55 * p.x);
    float tip = min(peak, max(p.x - .222 - .31*p.y, p.y - 1.28*p.x + .192));
    float d = min(band, max(tip, -.106 - p.y));
    d = min(d,min(length(p - vec2(.267,.146)),length(p - vec2(0.,.2))) - .034);
    float holes = min(length((p - vec2(.129,-.049)) * vec2(1.,.74)) - .023,
      abs(p.x) + abs(p.y + .014)*.64 - .033);
    d = max(d,-holes);
    float gold = 1. - smoothstep(-.008,.008,d);
    vec3 light = vec3(.43,.129,.012)*exp(-max(d,0.)*20.);
    light += gold * vec3(1.,.535,.098) * (.874 + p.y);
    outgoingLight += projection.z * light;
    #include <opaque_fragment>
  `)
}

function screen(m:Clay){
  const points:number[]=[],facets:number[]=[],shadow:number[]=[]
  const cols=56,rows=9
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
    const u=i/cols,v=j/rows,x=(2*u-1)*half
    const fold=Math.sin(29*u+.3*v)*.006+Math.sin(59*u+v)*.003
    points.push(x,-v,.036+.017*v+fold*Math.sin(Math.PI*v))
    shadow.push((.89+.11*Math.sin(29*u))*(i===2||i===cols-2?.37:1))
    const k=j*(cols+1)+i
    if(i&&j)facets.push(k-cols-2,k-1,k,k-cols-2,k,k-cols-1)
  }
  const geo=new BufferGeometry()
  geo.setAttribute('position',new Float32BufferAttribute(points,3))
  geo.setAttribute('occlusion',new Float32BufferAttribute(shadow,1))
  geo.setIndex(facets)
  geo.computeVertexNormals()
  m.stamp(geo,silk)
  geo.dispose()
}

function roller(m:Clay){
  m.drum(velvet,[0,0,0],.057,.057,width+.014,across,28)
  m.block(brass,[0,.056,0],[width,.005,.012],.002)
  for(const side of sides){
    const x=side*half
    m.drum(brass,[x,0,0],.066,.066,.031,across,28)
    m.drum(gilt,[x+side*.015,0,0],.062,.062,.024,across,28)
    m.drum(brass,[x+side*.038,0,0],.023,.023,.042,across,16)
    m.ball(gilt,[x+side*.062,0,0],[.024,.037,.037])
    m.drum(gilt,[x-side*.039,0,0],.058,.058,.009,across,26)
  }
}

function trim(m:Clay){
  m.drum(brass,[0,0,0],.022,.022,width,across,18)
  m.block(gilt,[0,.033,0],[width,.013,.02],.004)
  for(let i=-11;i<=11;i++){
    const x=i*.033
    const l=.053+.023*Math.cos(i*Math.PI/6)
    m.drum(i%3?brass:gilt,[x,-.021-l/2,0],.009,.015,l,undefined,8)
  }
  for(const side of sides)m.ball(gilt,[side*half,0,0],.029)
}

function weight(m:Clay){
  m.lathe(brass,[[0,-.208],[.043,-.197],[.047,-.172],[.033,-.139],[.02,-.118],
    [.015,-.081],[.015,.087],[.021,.111],[0,.122]],undefined,undefined,16)
  m.drum(gilt,[0,-.175,0],.048,.049,.019,undefined,16)
  m.ball(gilt,[0,-.205,0],[.026,.02,.026])
  m.drum(gilt,[0,.094,0],.024,.024,.014,undefined,16)
}

export const blindProps:Props={lead:root=>{
  const pivot=new Group()
  pivot.matrixAutoUpdate=false
  root.add(pivot)
  const blind=new Group()
  pivot.add(blind)
  const spool=make(blind,roller,'metal')
  blind.name='Privacy blind'
  const panel=make(blind,screen,'matte')
  panel.name='Crown behind silk'
  panel.material=cloth
  const hem=make(blind,trim,'metal')
  const cord=make(pivot,m=>m.drum(flax,[0,0,0],.013,.013,1,undefined,9),'matte')
  const bead=make(pivot,weight,'metal')
  bead.name='Pull weight'
  const uv=panel.geometry.attributes.position
  const print=new Float32BufferAttribute(new Float32Array(uv.count*3),3)
  panel.geometry.setAttribute('windowLight',print)
  const y=new Vector3(0,1,0),start=new Vector3(),end=new Vector3(),axis=new Vector3()
  return (cue,actor)=>{
    const {s,t}=cue
    const {size,height,lit}=shade(t)
    reveal(blind,size)
    reveal(cord,size)
    reveal(bead,size)
    if(!blind.visible)return
    pivot.matrix.copy(cue.root.matrix).invert().multiply(actor.root.matrixWorld)
    pivot.matrixWorldNeedsUpdate=true
    const pos=rail(t)
    blind.rotation.y=-halfPi
    blind.scale.z*=-s
    const floor=cue.floor-cue.foot.y
    blind.position.set(s*pos.x,floor+pos.y,pos.z)
    spool.rotation.x=height/.057
    panel.scale.y=height
    hem.position.set(0,-height,.053)
    const nod=accent(t,.408,wave,.475)-accent(t,.47,reply,.529)
    const bob=accent(t,.517,.581,.625)
    for(let i=0;i<uv.count;i++){
      const x=uv.getX(i),v=uv.getY(i)*height+.322+.052*bob
      print.setXYZ(i,x+.043*bob+v*.284*nod,v-x*.284*nod,lit)
    }
    print.needsUpdate=true
    const at=pull(t)
    const far=gap-(gap-1)*ramp(t,stepAt,land)
    end.set(s*(at.x+sidestep(t)),floor+at.y,far-at.z)
    start.set(s*(pos.x+.053*size),floor+pos.y-height*size,pos.z+half*size)
    bead.position.copy(end).lerp(start,1-size)
    bead.rotation.x=.54*beat(t,.199,.215,.252,.313)
    axis.subVectors(start,bead.position)
    cord.position.copy(start).lerp(bead.position,.5)
    cord.scale.y=axis.length()
    cord.quaternion.setFromUnitVectors(y,axis.normalize())
  }
}}
