import {Stage,center,playAngle} from '/src/art/stage.ts'
import {entrance,path} from '/src/art/show.ts'
import {createPosition} from '/work/chess/fen.ts'
import {sampleMove} from '/work/choreography/index.ts'
import {gestureCue,mirror} from '/work/choreography/motion.ts'
import {Cameo} from '/src/art/cameo.ts'
import {Matrix4,Vector3} from 'three'
const canvas=document.querySelector('canvas')
const stage=new Stage(canvas)
let lead,model,from,to,view,yaw
export async function start(style,side,v,photo) {
  view=v
  stage.inLibrary=v!=='board'
  stage.setStyle(style)
  yaw=side===1?0:Math.PI
  const pos=createPosition()
  from=12
  lead=pos.board[from].id
  const board=pos.board.map((piece,i)=>piece&&
      (view==='board'||i===from)?piece:null)
  stage.sync({board},photo?new Map([[lead,'/art/rivals.webp']]):new Map())
  model=stage.actors.get(lead).model
  stage.orient(yaw,playAngle(style),1)
  if(photo)await new Promise(r=>setTimeout(r,160))
}
function pose(variant,seed,mark,render=false,distance=1){
  to=from+8*distance
  const spec={role:'p',variant,seed,distance}, t=gestureCue(seed,mark)
  const p=sampleMove(spec,t)
  const frame=path(p,from,to,yaw,entrance(t))
  const spot=frame.at.clone().add(new Vector3(0,.51+p.lift,0))
  if(view!=='board')stage.closeup(spot,1.62,.24,yaw+(view==='profile'?1.15:0))
  stage.arrange(undefined,m=>m===model?frame:undefined,{spec,t,lead})
  stage.props.root.updateMatrixWorld(true)
  if(render)stage.renderer.render(stage.scene,stage.camera)
  return stage.project(spot)
}
export function frames(times,seed,distance){
  const out=document.createElement('canvas'), ctx=out.getContext('2d')
  const size=view==='board'?144:302
  out.width=times.length*size
  out.height=2*size
  ctx.fillStyle='#43392c'
  ctx.fillRect(0,0,out.width,out.height)
  for (const [row,variant] of [5,11].entries())for(const [col,t] of times.entries()){
    const {x,y}=pose(variant,seed,t,true,distance)
    const crop=view==='board'?size:636
    ctx.drawImage(canvas,x-crop/2,y-crop/2,crop,crop,col*size,row*size,size,size)
  }
  return out.toDataURL('image/jpeg',.96)
}
const world=new Vector3(),local=new Vector3()
export function scan(n) {
  const seeds=[2,7,8,42,43]
  const results={}
  let portrait
  model.head.traverse(o=>{if(o instanceof Cameo)portrait=o})
  const inv=new Matrix4(),pos=center(from)
  for(const variant of [5,11]){
    const min={}
    results[variant]=min
    for(const distance of [1,2]) for(const seed of seeds) for(let i=1;i<n;i++){
      const mark=i/n
      pose(variant,seed,mark,false,distance)
      if(portrait)inv.copy(portrait.matrixWorld).invert()
      function test(mesh,name){
        if(!mesh.visible)return
        const verts=mesh.geometry.attributes.position
        let floor=1,xz=1,photo=1
        for(let j=0;j<verts.count;j++){
          world.fromBufferAttribute(verts,j).applyMatrix4(mesh.matrixWorld)
          const x=world.x-pos.x,z=world.z-pos.z
          // At this vertex, the nearest possible neighbour is on
          // the adjacent file or just beyond the empty travel squares.
          const a=Math.max(0,1-Math.abs(x)),b=Math.abs(Math.round(z)-z)
          const d=Math.min(a*a+b*b,x*x+Math.min((z-1)**2,(z+distance+1)**2))
          xz=Math.min(d,xz)
          floor=Math.min(floor,world.y-pos.y)
          if(portrait){
            // The raised brass rim and convex print fit inside this short
            // cylinder in unscaled Cameo coordinates.
            local.copy(world).applyMatrix4(inv)
            const radial=Math.sqrt(local.x*local.x+local.y*local.y)
            photo=Math.min(photo,Math.max(radial-1.057,local.z-.15,-local.z-.18))
          }
        }
        const update=(key,v)=>{
          const k=name+' '+key
          if(min[k]===undefined||min[k][0]>v)min[k]=[Number(v.toFixed(5)),seed,mark,distance]
        }
        update('Ground',floor)
        update('Adjacent',Math.sqrt(xz))
        if(portrait)update('Photo',photo)
      }
      stage.props.root.traverseVisible(o=>{if(o.isMesh)test(o,o.name)})
      for(const s of [-1,1])test(model.handAnchor(s),s===mirror(seed)?'leading hand':'other hand')
    }
  }
  if(!results[5]['Loose bow Ground']||!results[11]['Lift door Ground'])throw Error('Missing prop')
  return results
}
