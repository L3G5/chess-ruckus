import { BufferGeometry, Float32BufferAttribute, Group, Shape } from 'three'
import type { Clay, Point } from '../../src/art/sculpt'
import { accent, beat, ramp } from '../choreography/motion'
import { bronze, face, flat, gold, ink, make, reveal, sides, straw, type Builder } from '../props/frame'
import { firstStep, listening, ratchet, secondStep, uncover } from './acting'

const red='#ed1536', wine='#8f1032', snow='#fff7e4', wool='#ffcee1'

/** Ribbed cuffs, a separate thumb and a white star worked into the wool. */
function mitten(m:Clay) {
  m.lathe(red,[[0,-.077],[.091,-.072],[.11,-.029],[.124,.028],[.129,.11],
    [.126,.154],[.114,.194],[.089,.222],[.056,.24],[0,.247]],flat,flat,20,[1,1,.811])
  m.ball(wine,[-.107,.024,.001],[.07,.098,.065],[.25,.15,.467])
  m.ball(red,[-.123,.032,.012],[.067,.107,.066],[.241,.147,.51])
  m.drum(wine,[0,-.083,0],.106,.096,.099)
  for(let i=0;i<16;i++){
    const a=Math.PI*i/8
    m.ball(i%2?wool:snow,[.099*Math.cos(a),-.084,.099*Math.sin(a)],[.023,.059,.023])
  }
  for(const h of [-.036,-.128])m.ring(wine,[0,h,0],.098,.013)
  m.ring(snow,[0,-.038,0],.103,.009)
  for(let i=0;i<8;i++){
    const a=Math.PI*i/4,c=Math.cos(a),s=Math.sin(a)
    const pos=(r:number):Point=>[c*r,.092+s*r,.105-2.71*c*c*r*r-.834*s*s*r*r]
    m.tube(snow,[pos(.008),pos(.041),pos(.079)],.009,5,4)
    m.block(snow,pos(.054),[.025,.025,.009],.003,[0,.335*c,a+.785])
  }
  m.ball(wine,[0,.092,.11],.023)
  m.ball(straw,[0,.094,.118],.016)
}

/** A fluted helix curling back onto itself around the recessed ear canal. */
function auricle(m:Clay) {
  const peach='#ffb177',rose='#e66d54',dark='#74243a'
  const outline=new Shape()
  outline.moveTo(.016,.086)
  outline.bezierCurveTo(.024,.284,.25,.35,.334,.218)
  outline.bezierCurveTo(.407,.081,.299,-.047,.218,-.176)
  outline.bezierCurveTo(.135,-.305,.028,-.176,.041,-.121)
  outline.bezierCurveTo(.073,-.014,.004,-.04,.016,.086)
  // Give the shell interior vertices so the rim curves around a real hollow.
  const z=(x:number,y:number)=>.56*(x-.162)**2+.396*(y-.056)**2
  const outlinePoints=outline.getPoints(9).slice(0,-1)
  const coords:number[]=[],triangles:number[]=[]
  const n=outlinePoints.length
  const layers=[[0,-.046],[.84,-.028],[1,-.013],[1.032,.031],[1,.059],[.78,.048],[.53,.026],[0,.022]]
  for(const [i,[radius,depth]] of layers.entries()) {
    for(const [k,v] of outlinePoints.entries()){
      const x=.166+(v.x-.166)*radius,y=.045+(v.y-.045)*radius
      coords.push(x,y,z(x,y)+depth)
      if(!i)continue
      const a=i*n+k,b=i*n+(k+1)%n
      triangles.push(a-n,b-n,a,b-n,b,a)
    }
  }
  const skin=new BufferGeometry()
  skin.setAttribute('position',new Float32BufferAttribute(coords,3))
  skin.setIndex(triangles.reverse())
  skin.computeVertexNormals()
  m.stamp(skin,rose)
  skin.dispose()
  const lip=(x:number,y:number):Point=>[x,y,z(x,y)+.061]
  m.tube(peach,[lip(.119,.079),lip(.043,.132),lip(.101,.23),lip(.244,.267),lip(.322,.204),
    lip(.336,.098),lip(.283,-.02),lip(.185,-.161),lip(.111,-.179)],.035,10,31)
  m.ball('#a73e3b',[.124,.017,.044],[.077,.112,.021],[0,0,-.48])
  m.ball(dark,[.101,.006,.056],[.044,.051,.022],[0,0,-.46])
  m.tube(peach,[lip(.211,-.103),lip(.229,.003),lip(.18,.112),lip(.129,.164)],.026)
  m.tube(peach,[lip(.196,.089),lip(.233,.121),lip(.246,.17)],.024)
  m.ball(peach,[.049,-.012,.063],[.042,.063,.039],[0,0,.243])
  m.ball(peach,[.121,-.15,.048],[.093,.082,.054])
}

export const mittens:Builder=root=>{
  const hands=sides.map(side=>{
    const glove=make(root,mitten,'matte')
    glove.name=side===1?'Right mitten':'Left mitten'
    return glove
  })
  const ear=make(root,auricle,'matte')
  ear.name='Ear'
  return (c,actor)=>{
    const {s,t}=c
    const size=beat(t,.063,.16,.834,.922)
    for(const [i,side] of sides.entries()){
      const mitten=hands[i]
      const drop=side===s?uncover(t):0
      reveal(mitten,size)
      mitten.scale.x*=side
      mitten.position.copy(c.palm(side,0,0))
      // Use the same pair of mittens over the wide Fantasy mitre, the
      // human headphones, or a slender mitre with a portrait frame.
      const fit=c.plush?.05:c.style==='medieval'?-.021-.03*(1-drop):c.human?-.002:.016
      mitten.position.x+=side*fit*size
      mitten.position.z-=.018*size
      mitten.rotation.set(-.326+.32*drop,side*(.42-.443*drop),side*(.055-.855*drop+(c.style==='medieval'?.061*(1-drop):0)),'YXZ')
    }
    const listen=listening(t)
    const twitch=accent(t,.479,.53,.583)-.55*accent(t,.533,.586,.637)
    const pop=listen*(1+.171*twitch)
    reveal(ear,pop)
    ear.scale.set(s*pop*.95,pop*.92,pop*.91)
    ear.position.copy(actor.head.position)
    ear.position.x=s*(c.plush?.243:c.human?.149:.162)
    ear.position.y-=c.human?-.006:c.plush?-.047:.067
    ear.position.z+=c.human?.015:.005
    ear.rotation.set(-.394-.055*twitch,s*.056,-s*(.128-.27*twitch),'YXZ')
  }
}

const stone='#057c85', jade='#13b7ba', vein='#91e8d3', inset='#054952', brass='#ffb419'
function pedestal(m:Clay){
  m.drum(bronze,[0,.015,0],.032,.023,.233)
  m.ball(gold,[0,-.097,0],[.043,.028,.043])
  m.lathe(brass,[[0,.072],[.069,.074],[.074,.091],[.125,.1],[.147,.116],[.146,.135],[0,.135]])
  m.drum(stone,[0,.147,0],.133,.136,.054)
  m.ring(gold,[0,.166,0],.136,.013)
  m.ring(inset,[0,.129,0],.141,.008)
  for(let i=0;i<8;i++) {
    const a=Math.PI*i/4
    m.ball(straw,[.134*Math.cos(a),.148,.134*Math.sin(a)],.014)
  }
}
function shaft(m:Clay){
  m.lathe(stone,[[0,-.01],[.106,-.01],[.102,.025],[.093,.036],[.093,.192],[.106,.204],[.106,.224],[0,.224]])
  for(let i=0;i<12;i++){
    const a=Math.PI*i/6
    const x=.091*Math.cos(a),z=.091*Math.sin(a)
    m.ball(i%2?inset:jade,[x,.114,z],[.011,.089,.011])
  }
  m.ring(brass,[0,.211,0],.112,.016)
  m.ring(gold,[0,.202,0],.108,.007)
  m.ring(vein,[0,.032,0],.093,.006)
}

/** A tiny gilded chess bishop, solemnly blessing his own memorial. */
function bust(m:Clay){
  m.lathe(brass,[[0,0],[.138,0],[.14,.012],[.136,.026],[.105,.038],[.105,.052],[.088,.074],
    [.054,.112],[.051,.141],[.094,.16],[.096,.178],[.057,.188],[.064,.213],[.098,.236],
    [.107,.273],[.101,.314],[.081,.346],[.035,.394],[.017,.414],[0,.418]])
  m.ring(straw,[0,.023,0],.123,.009)
  m.ring(bronze,[0,.048,0],.105,.007)
  m.ring(bronze,[0,.154,0],.092,.007)
  m.ring(straw,[0,.18,0],.089,.008)
  m.ring(straw,[0,.307,0],.106,.009)
  m.ball(gold,[0,.422,0],.031)
  m.tube('#713920',[[-.033,.318,.095],[.012,.35,.078],[.039,.38,.03]],.012)
  for(const side of sides){
    m.tube(bronze,[[side*.018,.269,.106],[side*.044,.264,.098],[side*.068,.274,.082]],.007)
    m.ball(gold,[side*.051,.279,.094],[.032,.01,.006],[0,side*.381,side*.25])
    m.tube(brass,[[.062*side,.142,0],[.114*side,.113,.047],[.023*side,.16,.11]],.021)
    m.ball(gold,[.017*side,.184,.12],[.018,.042,.019],[.257,0,.087*side])
  }
  m.ball(straw,[0,.246,.106],[.02,.032,.023])
  m.tube(ink,[[-.026,.23,.095],[0,.223,.092],[.026,.23,.095]],.005)
  m.drum(inset,[0,.077,.088],.021,.022,.014,face)
}

export const monument:Builder=root=>{
  const support=new Group()
  root.add(support)
  const base=make(support,pedestal)
  base.name='Pedestal'
  const columns=[0,1].map(i=>{
    const shaftMesh=make(support,shaft)
    shaftMesh.name=i?'Second storey':'First storey'
    return shaftMesh
  })
  const bishop=make(support,bust,'metal')
  bishop.name='Gilded bishop'
  return (c,actor)=>{
    const {s,t}=c
    const size=beat(t,.085,.188,.843,.958)
    reveal(support,size*(c.plush?.95:1))
    if(!support.visible)return
    const raise=ramp(t,.371,.655)
    const nod=accent(t,.706,.782,.876)
    const drop=ramp(t,.823,.959)
    const snap=ratchet(t)
    support.position.copy(c.palm(s,c.human?.041:.039,c.human?.03:.017))
    // A near arm points towards the board camera. Cant the trophy
    // outward along the free diagonal to show both lengths of marble.
    const yaw=actor.head.parent!.rotation.y
    const near=ramp(-s*yaw,0,.785)
    const far=ramp(s*yaw,0,.785)
    const tilt=.179+.047*far+.204*near+raise*(.086*far+.351*near)-.45*near*ramp(t,.599,.764)
    support.rotation.set(-.085-.038*raise,-s*.115,-s*(tilt-.072*snap+.015*nod),'YXZ')
    const a=firstStep(t)*(1-drop),b=secondStep(t)*(1-drop)
    for(const [i,height] of [a,b].entries()) {
      const shaftMesh=columns[i]
      shaftMesh.visible=height>.005
      shaftMesh.scale.set(i?.847:1,height,i?.847:1)
      shaftMesh.position.y=.171+(i?.222*a:0)
    }
    bishop.position.y=.171+.222*(a+b)
  }
}
