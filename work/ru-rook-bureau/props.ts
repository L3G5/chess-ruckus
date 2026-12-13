import { BufferGeometry, Float32BufferAttribute, Group, Vector3 } from 'three'
import { Cameo } from '../../src/art/cameo'
import { halfPi, type Clay, type Point } from '../../src/art/sculpt'
import { accent, beat, ramp } from '../choreography/motion'
import { across, bronze, face, gold, ink, make, reveal, sides, straw, type Builder } from '../props/frame'

const tangerine='#ef5013', yellow='#ffb414', steel='#364358'
const around:Point=[0,halfPi,0]

function roller(m:Clay) {
  m.drum(yellow,[0,0,0],.118,.118,.524,across)
  for(const s of sides){
    m.drum(tangerine,[s*.254,0,0],.124,.124,.031,across)
    m.ring(ink,[s*.268,0,0],.111,.011,around)
    m.drum(steel,[s*.272,0,0],.082,.082,.01,across)
    m.drum(yellow,[s*.291,0,0],.042,.042,.038,across)
    m.drum(ink,[s*.313,0,0],.019,.019,.012,across,6)
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3
      m.drum(gold,[s*.282,.061*Math.cos(a),.061*Math.sin(a)],.011,.011,.017,across,6)
      m.block(tangerine,[s*.18,.117*Math.cos(a),.117*Math.sin(a)],[.052,.007,.074],.003,[a,0,0])
    }
  }
}

// Winding material enters at the contact patch. One mesh, one draw call.
// Each segment contains its own road markings and shares the drum axis.
const segments=40, sweep=4.96
function asphalt(m:Clay) {
  const face=new BufferGeometry()
  for(let i=0;i<segments;i++){
    const a=sweep*i/segments, b=sweep*(i+1)/segments
    const band=(color:string,x:number,w:number,r:number)=>{
      const edge=(angle:number)=>[-r*Math.cos(angle),-r*Math.sin(angle)]
      face.setAttribute('position',new Float32BufferAttribute([
        x-w/2,...edge(a), x-w/2,...edge(b), x+w/2,...edge(b), x+w/2,...edge(a),
      ],3))
      face.setIndex([0,1,2,0,2,3])
      face.computeVertexNormals()
      m.stamp(face,color)
    }
    band('#152033',0,.426,.125)
    for(const side of sides)band(straw,side*.176,.022,.126)
    band(i%10<6?'#ffffff':'#152033',0,.046,.126)
  }
  face.dispose()
}

export const roadRoller:Builder=root=>{
  const jack=new Group()
  root.add(jack)
  const drum=make(jack,roller)
  const road=make(drum,asphalt,'matte')
  const grips=make(jack,m=>{
    for(const s of sides){
      m.drum(yellow,[s*.291,0,0],.042,.042,.038,across)
      m.drum(ink,[s*.313,0,0],.019,.019,.012,across,6)
      m.drum(steel,[s*.361,0,0],.028,.028,.147,across)
      m.drum(tangerine,[s*.431,0,0],.043,.043,.034,across)
      m.drum(yellow,[s*.451,0,0],.032,.032,.015,across)
    }
  })
  const arms=make(jack,m=>{
    for(const s of sides){
      m.block(tangerine,[s*.289,-.08,0],[.029,.166,.048],.011)
    }
  })
  drum.name='Drum'
  road.name='Asphalt'
  grips.name='Handles'
  arms.name='Fork'
  const l=new Vector3(),r=new Vector3(),axis=new Vector3(1,0,0)
  const contact=new Vector3()
  const count=road.geometry.index!.count
  return (c,actor)=>{
    const {t}=c, size=beat(t,.104,.162,.786,.856)
    reveal(jack,size)
    if(!jack.visible)return
    const y=c.human?.043:.015
    c.palm(-1,.043,y,l)
    c.palm(1,.043,y,r)
    jack.position.lerpVectors(l,r,.5)
    jack.position.y-=.234*(1-size)
    jack.position.z+=(1-size)*.112
    jack.quaternion.setFromUnitVectors(axis,r.sub(l).normalize())
    const lower=beat(t,.136,.238,.506,.603)
    const wind=ramp(t,.336,.634)
    const height=contact.copy(jack.position).applyMatrix4(c.root.matrix).y-c.floor
    const world=c.root.matrix.elements
    const slope=Math.abs(2*jack.quaternion.w*jack.quaternion.z)
    // A projecting frame leaves less clearance for the raised drum.
    // Keep the axle below the portrait and ahead of the human plinth.
    const photo=(actor.mask??actor.head).children.some(o=>o instanceof Cameo)
    const inset=photo&&c.style==='court'
    const radius=inset?.774:c.plush?.794:.85
    drum.scale.set(1,radius,radius)
    // Project the drum radius onto world Y. As the two grips separate
    // vertically, the lower end sets the limit for the sliding fork.
    const touch=.004+.126*radius*Math.hypot(world[5],world[9])+.274*slope*world[5]
    const free=inset?.362:c.plush&&photo?.263:.18
    const forward=inset?.071*ramp(t,.518,.628):c.human?.039*beat(t,.398,.513,.603,.71):0
    const maxDrop=(height-touch+forward*world[9])/world[5]
    const drop=Math.min(maxDrop,free+lower*(maxDrop-free))
    drum.position.y=-drop
    drum.position.z=forward
    arms.rotation.x=-Math.atan2(forward,drop)
    arms.scale.y=Math.hypot(drop,forward)/.16
    drum.rotation.x=-ramp(t,.151,.336)*1.92-wind*sweep
    road.rotation.x=1.92
    road.geometry.setDrawRange(0,Math.round(segments*wind)*count/segments)
    road.visible=wind>.013
  }
}

function form(m:Clay) {
  const y=-.283
  m.block('#962f17',[0,y,0],[.385,.481,.042],.018)
  for(const s of sides){
    m.block('#fff9dd',[0,y,s*.023],[.361,.454,.011],.007)
    for(const r of [0,1,2])m.block('#84909b',[-.033*(r===2?1:0),y-.145-r*.023,s*.029],
      [r===2?.205:.271,.01,.003],.001)
    m.block(steel,[0,-.073,s*.032],[.176,.062,.018],.009)
    m.block(gold,[0,-.09,s*.043],[.137,.017,.006],.003)
    m.drum(bronze,[s*.069,-.058,s*.044],.01,.01,.006,face,10)
    m.block('#ea172b',[0,-.269,.042],[.309,.073,.027],.011,[0,0,s*.785])
  }
  // The back becomes the front after a half-turn around the clip.
  m.block('#009050',[.076,-.307,-.044],[.167,.074,.029],.01,[0,0,.79])
  m.block('#009050',[-.054,-.259,-.044],[.279,.076,.029],.01,[0,0,-.964])
  m.tube(steel,[[-.072,-.058,0],[-.064,-.005,0],[0,0,0],[.064,-.005,0],[.072,-.058,0]],.02)
}

export const application:Builder=root=>{
  const clipboard=make(root,form,'matte')
  clipboard.name='Application'
  return c=>{
    const {s,t}=c
    const spin=ramp(t,.371,.573)
    reveal(clipboard,(c.plush?.784:.93)*beat(t,.086,.171,.808,.907))
    c.grip(clipboard,s)
    if(c.plush||c.human)clipboard.position.x+=s*(c.plush?.03:.024)
    clipboard.rotation.set(-(c.plush?.496:.65)+.254*accent(t,.349,.472,.59)-.131*accent(t,.565,.7,.826),s*Math.PI*spin,-.046*s,'ZXY')
  }
}
