import {Group} from 'three'
import {halfPi,type Clay} from '../../src/art/sculpt'
import {accent,arc,beat,ramp} from '../choreography/motion'
import {face,make,reveal,sides,type Props} from '../props/frame'
import {blind,bounce,distance,feet,height,hop,land,last,shut,slam,spring} from './marks'

const walnut='#691e18', rosewood='#ad4630',leaf='#fdb734', gilt='#ffe785',ink='#1e1a37'
const velvet='#bb0038',scarlet='#ef163f',claret='#7b1037'

// A leather writing surface, a letter under seal and a brass-fronted drawer.
function desk(m:Clay){
  m.block(walnut,[0,.056,.037],[1,.115,.775],.042)
  m.block(leaf,[0,.094,.037],[1.009,.023,.793],.011)
  m.block(rosewood,[0,.122,.037],[1.018,.048,.814],.021)
  m.block(leaf,[0,.147,.037],[.916,.014,.721],.017)
  m.block('#036a66',[0,.155,.037],[.875,.014,.685],.021)
  m.block('#fff1c5',[.079,.167,.054],[.425,.021,.317],.008,[0,-.29,0])
  for(const s of sides){
    m.tube('#b38f67',[[.08,.18,.047],[.075+.092*s,.18,.132+.029*s],[.032+.2*s,.18,.193+.054*s]],.006,5,4,false)
  }
  m.drum(velvet,[.08,.184,.047],.056,.063,.019)
  m.drum(leaf,[.08,.197,.047],.026,.026,.013)
  m.lathe(ink,[[.089,0],[.086,.102],[.056,.115],[.053,.139],[0,.139]],[-.295,.157,-.129])
  m.drum(leaf,[-.295,.287,-.129],.066,.066,.029)
  // Write with a white feather. Leave the gilded letter seal exposed.
  m.ball('#fff2c8',[-.156,.346,-.143],[.042,.141,.022],[.03,0,-1.234])
  m.tube('#a6691e',[[-.295,.294,-.129],[-.171,.34,-.12],[-.033,.387,-.131]],.008,5,4)
  m.block(walnut,[0,.019,.41],[.848,.066,.179],.024)
  m.block(leaf,[0,.037,.481],[.864,.023,.046],.01)
  m.block(rosewood,[0,.063,.477],[.501,.075,.029],.012)
  for(const s of sides)m.ball(leaf,[s*.147,.052,.498],[.043,.038,.031])
}

function legs(m:Clay){
  for(const side of sides)for(const end of sides){
    const x=side*.421,z=end===1?.341:-.253
    m.lathe(walnut,[[.041,-1],[.047,-.967],[.026,-.881],[.042,-.363],
      [.066,-.268],[.039,-.185],[.054,-.124],[.054,.015]], [x,0,z],undefined,10)
    for(const y of [-.951,-.363,-.148])m.drum(leaf,[x,y,z],.049,.049,.029,undefined,10)
  }
}

// Deep folds retain their thickness when the blind snaps up.
function drape(m:Clay){
  for(let i=-5;i<=5;i++){
    const fabric=[velvet,claret,velvet,scarlet][(i+5)%4]
    const bottom=1-.024*Math.abs(i%3)
    const tuck=-.158*Math.abs(i/5)**5
    m.block(fabric,[i*.074,-bottom/2,tuck],[.091,bottom,.057+(i%2?0:.038)],.027)
    m.block(leaf,[i*.074,.029-bottom,.013+tuck],[.091,.045,.061+(i%2?0:.04)],.017)
  }
  // A gold crown stitched to the folds. It concertinas with the fabric.
  m.block(leaf,[0,-.625,.05],[.298,.042,.02],.007)
  m.block(gilt,[0,-.556,.05],[.241,.071,.021],.008)
  m.block(leaf,[0,-.461,.05],[.111,.111,.021],.004,[0,0,Math.PI/4])
  for(const s of sides){
    m.block(leaf,[s*.13,-.493,.046],[.065,.164,.019],.006,[0,0,s*.384])
    m.ball(gilt,[s*.167,-.398,.046],.032)
  }
}
function handle(m:Clay){
  m.ring(leaf,[0,-.056,.027],.052,.011,[0,0,0],16)
  m.drum(leaf,[0,-.133,.027],.021,.048,.071,undefined,10)
  m.drum(gilt,[0,-.112,.027],.025,.025,.014,face,12)
}

export const countingProps:Props={lead:root=>{
  // The desk stays on the destination square when the king jumps in.
  const stage=new Group(),top=new Group()
  stage.matrixAutoUpdate=false
  root.add(stage)
  top.name='Counting desk'
  stage.add(top)
  make(top,desk).name='Escritoire'
  const posts=make(top,legs)
  const cloth=make(top,drape,'matte')
  const pull=make(top,handle)
  posts.name='Spindles'
  cloth.name='Portiere'
  pull.name='Tassel'
  return (c,actor)=>{
    const {s,t}=c
    const width=beat(t,.187,.258,.932,.951)
    reveal(top,width)
    if(!top.visible)return
    stage.matrix.copy(c.root.matrix).invert()
    stage.matrixWorldNeedsUpdate=true
    const heading=actor.root.rotation.y
    const z=distance(t)
    const y=height(t,!c.human&&!c.plush,c.plush)
    top.position.set(c.foot.x+Math.sin(heading)*z,c.floor+y,c.foot.z+Math.cos(heading)*z)
    // The desk gives itself away with two awkward, unequal skips.
    const bank=.094*arc(t,shut,hop)-.042*arc(t,hop,.422)
    top.rotation.set(0,heading+s*halfPi,s*bank,'YXZ')
    posts.scale.y=(y-.004-bounce(t))*beat(t,.243,feet,.877,.913)*(1-.954*beat(t,slam,spring,.785,land))
    const drop=blind(t)
    const hem=.119+(y-.309-bounce(t))*drop
    const lip=.529
    cloth.position.set(0,0,lip)
    cloth.scale.x=c.plush?.806:.873
    cloth.scale.z=.657
    cloth.scale.y=hem
    pull.position.set(-s*.193,-hem,lip-.024)
    pull.rotation.z=s*(.627*accent(t,.287,shut,.421)-.438*accent(t,.747,land,last))
  }
},shared:()=> (a,b)=>{
  // The king stands a fraction further back on crowded diagonals.
  // The bishop knows the exact address until the king starts the jump.
  if(a.t>=.675)return
  const top=a.root.getObjectByName('Counting desk')!
  top.position.x=b.foot.x
  top.position.z=b.foot.z
}}
