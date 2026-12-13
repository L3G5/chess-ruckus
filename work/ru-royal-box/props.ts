import { BufferGeometry, Float32BufferAttribute, Group, MeshPhongMaterial, Shape, ExtrudeGeometry } from 'three'
import { halfPi, type Clay } from '../../src/art/sculpt'
import { across, make, reveal, sides, type Props } from '../props/frame'
import { bevel, chair, height } from './marks'

const walnut='#5a261b', inlay='#310f18', bronze='#985322', gilt='#edb554', brass='#ba7934'
const claret='#810d28', ruby='#d51730', stitch='#fc664a'

// A small grazing highlight catches the nap around a rolled seam.
const velvet=new MeshPhongMaterial({vertexColors:true,specular:0x381018,shininess:9})
velvet.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    float pile = 1.0 - max(dot(normal, normalize(vViewPosition)), 0.);
    outgoingLight += pile*pile * vec3(.31,.048,.062);
    #include <opaque_fragment>`)
}

const tufts=[[-.112,.31],[.112,.31],[0,.195],[0,.411]]

// A sprung panel bows out from the walnut shell. Recess the button
// eyes and pull a diagonal pair of pleats into each of them.
function back(m:Clay){
  const vertices:number[]=[],shades:number[]=[],index:number[]=[]
  const cols=36, rows=38
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
    const u=2*i/cols-1,v=j/rows
    const x=.237*u,y=.017+v*(.484-.055*u*u)
    const edge=Math.min(1-Math.abs(u),2*v,2-2*v)
    const roll=Math.sqrt(Math.min(1,edge*5))
    let dent=0
    for(const [a,b] of tufts){
      const dx=x-a,dy=y-b,r=dx*dx+dy*dy
      dent+=.82*Math.exp(-r*953)+.18*Math.exp(-r*239-Math.pow(79*(Math.abs(dx)-Math.abs(dy)),2))
    }
    const z=-.088-.175*y+.056*u*u+.05*roll-.04*dent
    vertices.push(x,y,z)
    shades.push((.64+.36*roll)*(1-.74*dent)*(.8+.2*v))
    const k=j*(cols+1)+i
    if(i&&j)index.push(k-cols-2,k-cols-1,k,k-cols-2,k,k-1)
  }
  const geo=new BufferGeometry()
  geo.setAttribute('position',new Float32BufferAttribute(vertices,3))
  geo.setAttribute('occlusion',new Float32BufferAttribute(shades,1))
  geo.setIndex(index)
  geo.computeVertexNormals()
  m.stamp(geo,ruby)
  geo.dispose()
  for(const [x,y] of tufts)m.ball(claret,[x,y,-.063-.175*y+x*x],[.019,.019,.014])
  for(const side of sides){
    m.tube(claret,[[side*.231,.01,-.03],[side*.237,.404,-.101],[side*.224,.457,-.11],
      [side*.142,.486,-.146],[0,.5,-.158]],.011,6,21)
  }
}

function shell(m:Clay){
  for(const side of sides){
    const at=side*.269
    m.tube(walnut,[[at,-.107,.032],[at,.102,-.037],[at,.39,-.083],[side*.233,.475,-.099],
      [side*.132,.51,-.156],[0,.518,-.181]],.035,10,24)
    m.block(walnut,[at,.165,.107],[.079,.05,.323],.022,[-.051,0,0])
    m.block(walnut,[at,-height+.018,.046],[.101,.035,.324],.012)
  }
  m.block(inlay,[0,.228,-.157],[.49,.502,.064],.031,[-.174,0,0])
  m.block(walnut,[0,.252,-.139],[.489,.489,.065],.032,[-.174,0,0])
  for(const side of sides){
    m.block(walnut,[side*.197,.23,-.11],[.093,.477,.052],.026,[-.174,0,0])
  }
  m.drum(inlay,[0,0,0],.041,.041,.535,across,16)
}

function frame(m:Clay){
  for(const side of sides){
    const x=.269*side
    m.lathe(bronze,[[.046,-height+.033],[.045,-.396],[.032,-.379],[.024,-.34],
      [.029,-.32],[.023,-.158],[.039,-.115],[.029,-.077],[.041,-.02],[.036,.124]],
      [x,0,.024],undefined,14)
    for(const y of [-.403,-.32,-.13])m.drum(gilt,[x,y,.024],.039,.041,.012,undefined,14)
    m.tube(brass,[[x,-.362,.03],[x,-.261,.086],[x,-.124,.106],[x,.049,.147],[x,.123,.212]],.022)
    m.tube(gilt,[[x,-.155,.021],[x,-.08,.064],[x,.036,.068],[x,.139,.037]],.012)
    m.tube(gilt,[[x,.141,-.051],[x,.147,.173],[x,.147,.249],[x,.127,.281],[x,.09,.254],
      [x,.113,.218]],.018,8,18)
    m.ball(gilt,[x,.117,.226],.027)
    m.drum(brass,[x,0,0],.06,.06,.055,across,20)
    m.drum(bronze,[side*.3,0,0],.042,.042,.018,across,16)
    m.ball(gilt,[side*.31,0,0],[.013,.027,.027])
    m.tube(gilt,[[x,.17,-.025],[x,.398,-.061],[side*.225,.476,-.083],
      [side*.129,.513,-.136],[0,.523,-.154]],.01,7,19)
    for(let i=0;i<6;i++)m.ball(gilt,[side*.246,.104+i*.063,-.036-.01*i],.01)
    for(let i=1;i<5;i++)m.ball(gilt,[side*.052*i,.499-.0028*i*i,-.153+.0028*i*i],.009)
  }
  m.ball(gilt,[0,.499,-.153],.009)
}

// The gold crest is hidden under the open seat until the spring goes.
function crown(m:Clay){
  const shape=new Shape()
  shape.moveTo(-.083,-.048)
  shape.lineTo(-.122,.071)
  shape.lineTo(-.047,.015)
  shape.lineTo(0,.111)
  shape.lineTo(.047,.015)
  shape.lineTo(.122,.071)
  shape.lineTo(.083,-.048)
  shape.closePath()
  const plate=new ExtrudeGeometry(shape,{depth:.005,bevelSize:.004,bevelThickness:.002,bevelSegments:1})
  m.stamp(plate,gilt,[0,-.049,.186],undefined,[halfPi,0,0])
  plate.dispose()
  m.block(gilt,[0,-.053,.112],[.183,.012,.023],.005)
  for(const d of [-1,0,1]){
    m.ball(gilt,[d*.122,-.055,d?.267:.301],.016)
    m.ball(brass,[d*.048,-.056,.182],[.012,.007,.019])
  }
}

function seat(m:Clay){
  m.block(claret,[0,.004,.184],[.469,.079,.399],.038)
  m.block(ruby,[0,.031,.185],[.469,.084,.4],.041)
  m.tube(stitch,[[-.231,.028,.308],[-.222,.028,.366],[-.178,.028,.384],[0,.028,.384],
    [.178,.028,.384],[.222,.028,.366],[.231,.028,.308]],.005,6,22)
  for(const side of sides)m.tube(claret,[[.231*side,.028,.311],[.233*side,.028,.16],[.231*side,.028,.014]],.006)
}

export const royalBoxProps:Props={lead:root=>{
  const pivot=new Group()
  pivot.matrixAutoUpdate=false
  root.add(pivot)
  const stage=make(pivot,shell,'wood')
  stage.name='Royal box'
  make(stage,frame,'metal')
  const panel=make(stage,back,'matte')
  panel.material=velvet
  const pad=make(stage,seat,'matte')
  pad.material=velvet
  pad.name='Tip-up seat'
  make(pad,m=>{
    m.block(inlay,[0,-.034,.177],[.453,.032,.384],.016)
    m.block(walnut,[0,-.036,.18],[.424,.031,.349],.015)
  },'wood')
  const crest=make(pad,crown,'metal')
  crest.name='Hidden crown'
  return (cue,actor)=>{
    const q=chair(cue.t)
    reveal(stage,q.size)
    if(!stage.visible)return
    pivot.matrix.copy(cue.root.matrix).invert().multiply(actor.root.matrixWorld)
    pivot.matrixWorldNeedsUpdate=true
    stage.position.set(cue.s*q.x,q.y+cue.floor-cue.foot.y,q.z)
    stage.scale.x*=.908
    stage.rotation.y=cue.s*(halfPi+bevel)
    pad.rotation.x=-q.angle
  }
}}
