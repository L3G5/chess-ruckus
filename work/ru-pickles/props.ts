import {Group,MeshPhongMaterial} from 'three'
import {type Clay, tau} from '../../src/art/sculpt'
import {make,reveal,type Props} from '../props/frame'
import {cap,preserves,radius,rim} from './marks'

// Clear green walls with a pale window reflected at a grazing angle.
// The meniscus, the thick bottom and the screw thread catch separate light.
const glass=new MeshPhongMaterial({
  vertexColors:true,specular:0xefffff,shininess:70,
  transparent:true,opacity:.325,depthWrite:false,
})
glass.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 eye = normalize(vViewPosition);
    vec3 refl = reflect(-eye, normal);
    float edge = pow(1.-clamp(dot(normal,eye),0.,1.),2.);
    float strip = smoothstep(.925,.985,dot(normalize(refl.xz),normalize(vec2(-.88,.3))));
    float panel = smoothstep(.79,.998,dot(refl,normalize(vec3(.73,.52,-.57))));
    float glint = strip*.66+panel*.52;
    outgoingLight += vec3(.75,.98,.97)*(glint+edge*.36);
    diffuseColor.a = min(1.,diffuseColor.a+glint*.73+edge*.53);
    #include <opaque_fragment>
  `)
}

const enamel=new MeshPhongMaterial({vertexColors:true,specular:0xfcdad2,shininess:42})
enamel.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 vLid;\n'+shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\n vLid=position;')
  shader.fragmentShader='varying vec3 vLid;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    if(vLid.y>.028 && length(vLid.xz)<.157){
      vec2 grid = cos(vLid.xz*67.);
      vec2 spread = max(vec2(.02),fwidth(grid)*.54);
      vec2 checkers = smoothstep(-spread,spread,grid);
      diffuseColor.rgb = mix(vec3(.7,.008,.015),vec3(1.,.92,.76),
          .125*(checkers.x+checkers.y)+.75*checkers.x*checkers.y);
    }
  `)
}

function pickles(m:Clay){
  const dark='#075342',jade='#43c49b'
  m.lathe(dark,[[0,-.188],[.168,-.188],[.187,-.181],[.191,-.166],[.174,-.157],[0,-.15]],undefined,undefined,36)
  m.ring(jade,[0,-.167,0],.182,.009,undefined,36)
  m.ring(jade,[0,.092,0],.18,.005,undefined,36)
  m.lathe('#147952',[[.181,.085],[.184,.091],[.16,.089]],undefined,undefined,36)
  m.lathe(dark,[[.167,.127],[.152,.14],[.15,.18],[.142,rim],[.131,rim],[.126,.181],[.128,.14],[.144,.133]],undefined,undefined,36)
  for(const y of [.143,.161,.182])m.ring(y===.182?'#8be8c7':jade,[0,y,0],.15,.008,undefined,36)
  // Plump gherkins packed upright in the brine, with mustard seeds.
  for(let i=0;i<5;i++){
    const a=i*tau/5
    const x=.104*Math.sin(a),z=.104*Math.cos(a)
    const r=i%2?.057:.064
    m.ball(['#669924','#99bb27','#3c7e27','#84af29','#537e14'][i],
      [x,i%2?-.041:-.025,z],[r,.13,r],[.13,a,.235])
    for(let j=0;j<6;j++){
      const b=a+.699*Math.cos(3.5*j+.3*i)
      m.ball(j%4?'#9ab535':'#f7d564',[x+.057*Math.sin(b),-.123+.035*j,z+.057*Math.cos(b)],j%4?.008:.013)
    }
  }
  m.ball('#325e18',[0,-.032,0],[.061,.122,.059])
}

function lid(m:Clay){
  const red='#d41724'
  m.lathe(red,[[.158,-.031],[.174,-.031],[cap,-.021],[cap,.017],[.176,.027],[.155,.032],[0,.032]],undefined,undefined,48)
  m.ring('#7d1e15',[0,-.026,0],.174,.009,undefined,48)
  m.ring('#ff6c3e',[0,.024,0],.171,.005,undefined,48)
  m.drum('#e7b568',[0,.017,0],.168,.164,.009,undefined,48)
  for(let i=0;i<26;i++){
    const a=tau*i/26
    m.ball(i%2?'#aa0c24':'#ffede0',[cap*Math.sin(a),-.002,cap*Math.cos(a)],
      [i%2?.005:.009,.017,.004],[0,a,.17])
  }
}

export const preserveProps:Props={lead:root=>{
  const level=new Group()
  root.add(level)
  level.matrixAutoUpdate=false
  const jar=make(level,pickles)
  jar.name='Preserving jar'
  const wall=make(jar,m=>{
    m.lathe('#00ab73',[[.172,-.184],[.19,-.172],[radius,-.15],[radius,.072],[.192,.092],
      [.181,.11],[.151,.135],[.13,.139]],undefined,undefined,48)
  })
  wall.material=glass
  wall.castShadow=false
  wall.name='Green glass'
  const top=make(level,lid)
  top.name='Gingham lid'
  top.material=enamel
  return (c,actor)=>{
    const q=preserves(c.t,c.human)
    reveal(jar,q.size)
    reveal(top,q.size)
    if(!jar.visible)return
    level.matrix.copy(c.root.matrix).invert().multiply(actor.root.matrixWorld)
    level.matrixWorldNeedsUpdate=true
    const floor=c.floor-c.foot.y
    jar.position.set(c.s*q.x,q.y+floor,q.z)
    top.position.set(c.s*q.lx,q.ly+floor,q.lz)
    top.rotation.set(q.angle,c.s*q.spin,0)
  }
}}
