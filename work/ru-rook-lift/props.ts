import { ExtrudeGeometry, Float32BufferAttribute, Group, Matrix4, Path, Quaternion, Shape, Vector3 } from 'three'
import { halfPi, tau, type Clay } from '../../src/art/sculpt'
import { arc, beat, opposite, phase, ramp } from '../choreography/motion'
import { face, gold, ink, make, reveal, silk, sides, type Builder } from '../props/frame'

const yellow='#ffb900', red='#ef2820', steel='#304250'

function platform(m:Clay) {
  for(const s of sides) {
    m.block(steel,[.392*s,-.036,0],[.161,.057,.764],.009)
    m.block(yellow,[.392*s,-.017,0],[.18,.036,.782],.009)
    m.block(ink,[s*.392,.001,0],[.129,.009,.723],.004)
    for(let i=-2;i<=2;i++)m.block(yellow,[s*.392,.005,i*.132],[.135,.007,.067],.001,[0,.45*s,0])
    m.block(steel,[0,-.042,.373*s],[.94,.041,.047],.005)
    for(let i=-4;i<=4;i++)m.block(yellow,[i*.098,-.042,.396*s],[.048,.039,.006],.002,[0,0,-.44])
  }
}

function sled(m:Clay) {
  for(const s of sides) {
    m.block(steel,[.396*s,.043,0],[.152,.06,.786],.015)
    m.block(ink,[0,.043,.394*s],[.908,.029,.036],.007)
    for(const x of sides){
      m.drum(ink,[.399*x,.052,.371*s],.051,.051,.118,face,14)
      m.drum(gold,[.399*x,.052,.427*s],.036,.036,.013,face,12)
    }
  }
}

export const freightLift:Builder=root=>{
  const jack=new Group()
  root.add(jack)
  jack.matrixAutoUpdate=false
  const bed=make(jack,platform),base=make(jack,sled)
  const shutters=sides.flatMap(side=>[0,1].map(tier=>{
    const panel=make(bed,m=>{
      m.block(yellow,[0,-.012,0],[.156,.024,.733],.004)
      m.block('#bc7122',[side*.072,-.004,0],[.008,.014,.726],.002)
    })
    panel.name='Sliding deck'
    return {side,tier,panel}
  }))
  bed.name='Load table'
  base.name='Trolley'
  const arms=sides.map(side=>{
    const arm=make(jack,m=>{
      for(const k of sides){
        const z=k*(.372+side*.033)
        m.block(side===1?red:'#c8111e',[0,0,z],[.848,.075,.057],.023)
        for(const end of sides){
          const x=.391*end
          m.drum(steel,[x,0,z],.042,.042,.06,face,12)
          m.drum(gold,[x,0,z],.027,.027,.065,face,6)
        }
        if(side===1) {
          m.drum(ink,[0,0,.386*k],.059,.059,.121,face,16)
          m.drum(yellow,[0,0,.446*k],.044,.044,.012,face,12)
          m.drum(steel,[0,0,.451*k],.025,.025,.01,face,6)
        }
      }
    })
    arm.name='Scissor arm'
    return {arm,side}
  })
  const board=new Matrix4(),size=new Vector3()
  return c=>{
    const {t,foot,floor}=c
    const exit=1-ramp(t,.624,.691)
    const opening=ramp(t,.114,.213)*exit
    const load=foot.y-floor
    const snap=ramp(t,.447,.537)
    const height=Math.min(load,.128+(load-.128)*(1-snap))
    const scaleY=Math.min(1,height/.128)
    jack.visible=opening>.005&&scaleY>.005
    if(!jack.visible)return
    // Undo the actor's squash. Both wheels stay on the floor, the deck
    // follows the actual base until the mechanism folds on its own.
    board.makeRotationY(c.facing??0).scale(size.set(opening,scaleY*exit,opening))
      .setPosition(foot.x,floor,foot.z)
    jack.matrix.copy(c.root.matrix).invert().multiply(board)
    jack.matrixWorldNeedsUpdate=true
    const raised=height/scaleY
    bed.position.y=raised
    // As the jack collapses the load plates slide under the sill.
    // Leave the runner on each side and the shadow in the hole.
    const drop=ramp(t,.421,.476)
    const split=ramp(t,.45,.544)
    for(const {side,tier,panel} of shutters) {
      panel.position.set(side*(.078+.155*tier+(.313-.155*tier)*split),-(.033+.026*(1-tier))*drop,0)
    }
    const span=raised-.09
    for(const {arm,side} of arms){
      arm.rotation.z=side*Math.asin(span/.782)
      arm.position.y=.051+span*.5
    }
  }
}

/** Punched clay with a chamfered lip. Darken the inside of each bore. */
function clayBrick(m:Clay,ochre:boolean) {
  const outline=new Shape()
  outline.moveTo(-.127,-.079)
  outline.lineTo(-.127,.079)
  outline.lineTo(.127,.079)
  outline.lineTo(.127,-.079)
  outline.closePath()
  for(const x of [-.076,0,.076]){
    const hole=new Path()
    hole.absarc(x,0,.029,0,tau)
    outline.holes.push(hole)
  }
  const brick=new ExtrudeGeometry(outline,{depth:.115,bevelSize:.0055,
    bevelThickness:.0055,bevelSegments:1,curveSegments:6})
  const points=brick.attributes.position
  const shade=[]
  for(let j=0;j<points.count;j++){
    const x=points.getX(j), y=points.getY(j)
    const inHole=Math.hypot(x-Math.round(x/.076)*.076,y)<.026&&Math.abs(x)<.112
    shade.push(inHole?.09+.17*Math.max(0,points.getZ(j)/.115):1)
  }
  brick.setAttribute('occlusion',new Float32BufferAttribute(shade,1))
  m.stamp(brick,ochre?'#eb8334':'#d43820',[0,-.0575,0],undefined,[-halfPi,0,0],.186)
  brick.dispose()
  m.block(silk,[0,-.062,0],[.259,.014,.161],.006)
  for(const x of [-.076,0,.076])m.drum('#4b1816',[x,-.054,0],.026,.026,.004,undefined,12)
}

export const brickByBrick:Builder=root=>{
  const bricks=Array.from({length:4},(_,i)=>{
    const block=make(root,m=>clayBrick(m,i===1||i===2),'matte')
    block.name='Brick '+(i+1)
    return block
  })
  const top=new Vector3(), angle=new Quaternion()
  return (c,actor)=>{
    const {t,s,human,plush}=c
    const flight=phase(t,.587,.789), bounce=arc(t,.789,.858)
    // On a photo the helmet tilts to clear the medallion. Use that same
    // transform so the brick stays flush with the tops of the merlons.
    const hat=actor.head
    const rim=human?(c.style==='modern'?.271:.288):plush?.304:.197
    angle.copy(hat.quaternion)
    if(human)angle.multiply(hat.children[1].quaternion)
    top.set(.079*s,rim+.069,0).applyQuaternion(angle).add(hat.position)
    bricks.forEach((block,i)=>{
      const side=i%2?s:opposite(s)
      const high=i>=2
      const last=i===3
      const drop=last?.565:high?.34:.151
      const size=beat(t,drop-(high?.106:.073),drop-.024,last?.887:.729,last?.976:.858)
      reveal(block,size)
      block.scale.x*=plush?.882:.945
      const fall=1-phase(t,drop-.106,drop)**2
      block.position.copy(c.palm(side))
      block.position.x+=side*(plush&&i%2===0?.02*beat(t,.635,.704,.768,.855):0)
      block.position.y+=(human?.081:plush?.101:.095)+(.069+(high?.131:0))*size+.207*fall
      block.rotation.set(0,side*(.087+.074*fall),side*.315*fall)
      if(last){
        const climb=ramp(flight,0,.68)
        block.position.y+=(top.y-block.position.y)*climb+.24*arc(flight)+.065*bounce-.069*(1-size)*flight
        block.position.x+=(top.x-block.position.x)*ramp(flight,.235,1)
        block.position.z+=(top.z-block.position.z)*flight
        block.quaternion.slerp(angle,flight)
        block.rotateZ(s*(Math.PI*2*ramp(flight,0,.89)+.197*bounce))
      }
    })
  }
}
