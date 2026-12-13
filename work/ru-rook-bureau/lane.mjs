import {center,playAngle} from '/src/art/stage.ts'
import {entrance,path} from '/src/art/show.ts'
import {createPosition} from '/work/chess/fen.ts'
import {sampleMove} from '/work/choreography/index.ts'
import {sampleIdle} from '/work/choreography/reactions.ts'
import {gestureCue,mirror} from '/work/choreography/motion.ts'
import {Vector3} from 'three'
// Adapted from the other rook's file trial, also covering ranks here.
function limbs(model) {
  const hand=model.handAnchor(1)
  if(model.dress)return hand.parent.children.slice(1)
  return model.arms.flatMap(a=>[a.upper,a.lower,a.pin]).concat(model.handAnchor(-1),hand)
}

// Project triangles onto the vertical plane of the moving file. For every
// shared YZ bin compare the closest X extremes, including the full triangles.
// A positive margin proves separation. Overlapping boxes require inspection.
export function lane(stage,{styles,seed,rank,photo}){
  const separation={},v=new Vector3()
  const grid=50, stride=10*grid
  const headroom=3*grid
  const capacity=stride*headroom
  const blocks=new Float32Array(capacity*2)
  const owners=new Array(capacity*2)
  const sq=i=>rank?i%8*8+Math.floor(i/8):i
  const origin=center(sq(3))
  let count=0,xs,ys,zs
  for(const style of styles){
    stage.inLibrary=false
    stage.setStyle(style)
    for(const seat of [0,1]){
      const yaw=Math.PI*seat
      stage.orient(yaw,playAngle(style))
      const pieces=createPosition().board
      const from=sq(seat?59:3), to=sq(seat?3:59)
      const rook=pieces[seat?63:0]
      const board=Array(64).fill(null)
      // Both flanks occupied throughout, including the landing square.
      const lineup=[4,3,1,8,2,7,5,6]
      for(let i=0;i<8;i++){
        board[sq(2+8*i)]=pieces[lineup[i]]
        board[sq(4+8*i)]=pieces[63-lineup[7-i]]
      }
      board[from]=rook
      stage.sync({board},photo?new Map([[rook.id,'/art/rivals.webp']]):new Map())
      const actor=stage.actors.get(rook.id).model, arms=limbs(actor)
      let min=1,at,who
      function triangles(mesh,staticMesh,tag){
        if(!mesh.visible)return
        const a=mesh.geometry.attributes.position
        if(!xs||xs.length<a.count){
          xs=new Float64Array(a.count)
          ys=new Int32Array(a.count)
          zs=new Int32Array(a.count)
        }
        const side=staticMesh?Math.sign(rank?mesh.matrixWorld.elements[14]-origin.z:mesh.matrixWorld.elements[12]-origin.x):1
        let reach=0
        for(let i=0;i<a.count;i++){
          v.fromBufferAttribute(a,i).applyMatrix4(mesh.matrixWorld)
          xs[i]=(rank?v.z-origin.z:v.x-origin.x)*side
          ys[i]=Math.floor((v.y+.5)*grid)
          zs[i]=Math.floor(((rank?v.x:v.z)+5)*grid)
          reach=Math.max(reach,Math.abs(xs[i]))
        }
        if(!staticMesh&&reach<.4)return
        const index=mesh.geometry.index?.array
        const n=index?.length??a.count
        for(let i=0;i<n;i+=3){
          const a=index?index[i]:i,b=index?index[i+1]:i+1,c=index?index[i+2]:i+2
          const lo=Math.min(xs[a],xs[b],xs[c])
          const hi=Math.max(xs[a],xs[b],xs[c])
          if(staticMesh?lo>.95:Math.max(-lo,hi)<.4)continue
          const bot=Math.min(ys[a],ys[b],ys[c]),top=Math.max(ys[a],ys[b],ys[c])
          const l=Math.min(zs[a],zs[b],zs[c]),r=Math.max(zs[a],zs[b],zs[c])
          if(bot<0||top>=headroom||l<0||r>=stride)throw Error('Grid overflow')
          for(let y=bot;y<=top;y++)for(let z=l;z<=r;z++){
            const j=y*stride+z
            if(staticMesh){
              const k=j+(side<0?capacity:0)
              if(lo<blocks[k]){blocks[k]=lo;owners[k]=tag}
            }else{
              if(blocks[j]-hi<min){min=blocks[j]-hi;at=tag;who=owners[j]}
              if(blocks[j+capacity]+lo<min){min=blocks[j+capacity]+lo;at=tag;who=owners[j+capacity]}
            }
          }
        }
      }
      blocks.fill(2)
      for(const sec of [0,3.25,12.45]) {
        stage.arrange(undefined,(model,square)=>({
          pose:sampleIdle(model.piece.role,model.seed,sec),at:center(square),
        }))
        for(const {model,square} of stage.actors.values()){
          if(model===actor)continue
          model.root.updateMatrixWorld(true)
          model.root.traverseVisible(o=>{if(o.isMesh)triangles(o,true,[square,model.piece.role,sec].join('/'))})
        }
      }
      for(const variant of [6,8]){
        min=1
        for(let i=1;i<121;i++){
          const t=gestureCue(seed,i/121)
          const spec={role:'r',variant,distance:7,seed}
          const motion=path(sampleMove(spec,t),from,to,yaw,entrance(t))
          stage.arrange(undefined,model=>model===actor?motion:undefined,{spec,t,lead:rook.id})
          stage.props.root.updateMatrixWorld(true)
          stage.props.root.traverseVisible(o=>{if(o.isMesh)triangles(o,false,[i,o.name].join('/'))})
          for(const o of arms)triangles(o,false,[i,'arm'+arms.indexOf(o)].join('/'))
          count++
        }

        separation[[style,seat,variant].join('/')]=[+min.toFixed(5),at,who]
      }
    }
  }
  return {count,hand:mirror(seed),separation}
}
