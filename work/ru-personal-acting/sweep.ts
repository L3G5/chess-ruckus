// Based on the offline ru-club-acting rehearsal, with the named companies,
// actual costumes, variable neighbours and close-ups of each solo return.
import { Mesh, Vector3, type Object3D } from 'three'
import { Carved, type Figure } from '../../src/art/carved'
import { Puppet } from '../../src/art/puppet'
import { Player } from '../../src/art/player'
import { personalPose } from './index'
import { cast } from './cast'

const pen = { beginPath() {}, arc() {}, fill() {}, fillText() {}, fillRect() {} }
Object.assign(globalThis, {document: {createElement: () => ({getContext: () => pen})}})
const frames = Number(process.env.FRAMES ?? 16)
const angles = (process.env.ANGLES || '0').split(',').map(deg=>Number(deg)*Math.PI/180)
const seeds = process.argv.slice(2).map(Number)
if (!seeds.length) seeds.push(43)

function extent(obj: Object3D,eyes?:Vector3[]) {
  let distance=Infinity
  let left = Infinity, right = -Infinity, top = -Infinity, bottom = Infinity
  let front = -Infinity, back = Infinity
  obj.traverseVisible(mesh => {
    if (!(mesh instanceof Mesh)) return
    const m = mesh.matrixWorld.elements, xyz = mesh.geometry.attributes.position.array
    for (let i = 0; i < xyz.length; i += 3) {
      const x = xyz[i], y = xyz[i + 1], z = xyz[i + 2]
      const u = m[0] * x + m[4] * y + m[8] * z + m[12]
      const v = m[1] * x + m[5] * y + m[9] * z + m[13]
      const w = m[2] * x + m[6] * y + m[10] * z + m[14]
      if(eyes) for(const eye of eyes){
        const dx=eye.x-u,dy=eye.y-v,dz=eye.z-w
        distance=Math.min(distance,dx*dx+dy*dy+dz*dz)
      }
      left = Math.min(left, u)
      right = Math.max(right, u)
      bottom = Math.min(bottom, v)
      top = Math.max(top, v)
      front = Math.max(front, w)
      back = Math.min(back, w)
    }
  })
  return { left, right, top, bottom, front, back, eye:Math.sqrt(distance) }
}

function measure(figure: Figure) {
  const head = extent(figure.head)
  const role=figure.piece.role
  const eyes= [-1,1].map(side=>{
    const horse=role==='n'
    if(figure instanceof Puppet) {
      const z=horse?.321:role==='r'?.296:role==='p'?.263:.27
      return new Vector3((horse?.11:.086)*side,horse?.049:.013,z).applyMatrix4(figure.head.matrixWorld)
    }
    // The carved horse's face is part of the finial, without the
    // transient cartoon eye mask used on the other pieces.
    if(figure.mask&&horse)return new Vector3(side*.13,.129,.186).applyMatrix4(figure.head.matrixWorld)
    if(figure.mask)return new Vector3(side*.067,.006,.042).applyMatrix4(figure.mask.matrixWorld)
    return new Vector3(side*.066,0,.139).applyMatrix4(figure.head.matrixWorld)
  })
  const a = extent(figure.handAnchor(-1),eyes), b = extent(figure.handAnchor(1),eyes)
  const hands = {
    left: Math.min(a.left, b.left), right: Math.max(a.right, b.right),
    top: Math.max(a.top, b.top), bottom: Math.min(a.bottom, b.bottom),
  }
  const self = Math.max(a.left - b.right, b.left - a.right, a.bottom - b.top,
    b.bottom - a.top, a.back - b.front, b.back - a.front)
  return {head, hands, self, eye:Math.min(a.eye,b.eye), eyes, closest:a.eye<b.eye?-1:1}
}

console.log('Frames per line',frames+1,'Angles',angles,'Seeds',seeds)
for(const style of ['court','festival','medieval','modern'] as const){
  if(process.env.STYLES&&!process.env.STYLES.split(',').includes(style))continue
  const models=cast.map(({piece}):Figure=>style==='court'?new Carved(piece):style==='festival'?new Puppet(piece):new Player(piece,style))
  const minimum=new Map<string,{value:number,mark:string}>()
  let count=0,mark=''
  const record=(label:string,value:number)=>{
    if(!Number.isFinite(value))throw Error(mark+' '+label)
    if((minimum.get(label)?.value??Infinity)>value)minimum.set(label,{value,mark})
    if(process.env.DETAIL && label===process.env.DETAIL && value<Number(process.env.LIMIT??.02)) {
      const id=mark.split(' ')[0]
      if((minimum.get(id)?.value??Infinity)>value)minimum.set(id,{value,mark})
    }
  }
  for(const [j,{name,piece}] of cast.entries()) {
    if(process.env.ONLY&&!process.env.ONLY.split(',').includes(name))continue
    for(const seed of seeds) {
      const sign=seed%2?1:-1
      const neighbours=cast.map((_,k)=>k).filter(k=>k!==j&&cast[k].piece.color===piece.color)
      const pair=[models[j],models[neighbours[(seed+j)%neighbours.length]]]
      for(const line of [0,1,2] as const)for(let f=0;f<=frames;f++) {
        const t=f/frames
        const poses=pair.map((figure,i)=>personalPose(name,style,figure.piece.role,i?1:0,line,t,i?(sign===1?-1:1):sign,seed))
        for(const angle of angles) {
          mark=[name,line,t,seed,pair[1].piece.role,angle].join(' ')
          for(const [i,figure] of pair.entries()){
            const side=i?-sign:sign
            const pose=poses[i]
            figure.pose(pose,angle,.236,side*Math.PI/2,1)
            figure.root.position.set(-side*.5,pose.lift,0)
            figure.root.updateMatrixWorld(true)
          }
          const left=pair[sign===1?0:1],right=pair[sign===1?1:0]
          const a=measure(left),b=measure(right)
          record('heads',b.head.left-a.head.right)
          record('eye',Math.min(a.eye,b.eye))
          record('hands',b.hands.left-a.hands.right)
          record('glove to other head',Math.min(b.head.left-a.hands.right,b.hands.left-a.head.right))
          record('glove above board',Math.min(a.hands.bottom,b.hands.bottom))
          record('self hands AABB',Math.min(a.self,b.self))
          if(process.env.FULL) {
            const x=extent(left.root),y=extent(right.root)
            record('ground',Math.min(x.bottom,y.bottom))
            record('gap',y.left-x.right)
            record('negative half width',-Math.max(1+x.right,-x.left,y.right,1-y.left)+.5)
            record('negative half depth',-Math.max(x.front,-x.back,y.front,-y.back))
            record('negative height',-Math.max(x.top,y.top))
          }
          count++
        }
      }
    }
  }
  console.log(style,count,'paired samples')
  for(const [key,result] of minimum)console.log(key.padEnd(22),result.value.toFixed(4),result.mark)
  for(const label of ['hands','glove to other head','glove above board','ground','gap'])if((minimum.get(label)?.value??0)<-.001)process.exitCode=1
  for(const figure of models)figure.dispose()
}
