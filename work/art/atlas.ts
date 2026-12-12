import { OrthographicCamera, Scene, WebGLRenderer } from 'three'
import { createPosition } from '../chess/index'
import { lights } from '../../src/art/stage'
import { Player } from '../../src/art/player'
import { Puppet } from '../../src/art/puppet'
import { Carved } from '../../src/art/carved'
import { woodMap } from '../../src/art/finish'
import { restPose } from '../choreography/index'
import type { SetStyle } from '../../src/game/options'

const s=new Scene()
lights(s,false)
const renderer=new WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})
const tile=192
renderer.setSize(tile*2,tile*2)
const camera=new OrthographicCamera(-.759,.759,.759,-.759,.01,20)
camera.position.set(0,3.85,8)
camera.lookAt(0,.57,0)
camera.updateMatrixWorld()
const map=woodMap()
async function makeAtlas(style:SetStyle,boardId:'A'|'B'='A'){
  if(!map.image) await new Promise<void>((resolve,reject)=>{
    let n=0
    const timer=setInterval(()=>{
      if(map.image){clearInterval(timer); resolve()}
      if(++n>300){clearInterval(timer);reject('Missing material atlas')}
    },40)
  })
  const sheet=document.createElement('canvas')
  sheet.width=tile*8
  sheet.height=tile*4
  document.body.replaceChildren(sheet)
  const ctx=sheet.getContext('2d')!
  ctx.imageSmoothingQuality='high'
  const board=createPosition('bughouse',518,boardId).board
  for(let i=0;i<32;i++) {
    const piece=board[i<16?i:i+32]!
    const model=style==='festival'?new Puppet(piece):style==='court'?new Carved(piece):new Player(piece,style)
    const pose=restPose()
    model.pose(pose,0,.294)
    if(style==='court') model.root.rotation.y*=-1
    if(piece.role==='p') {
      model.root.scale.setScalar(1.18)
      model.root.position.y=.07
    }
    s.add(model.root)
    renderer.render(s,camera)
    ctx.drawImage(renderer.domElement,i%8*tile,Math.floor(i/8)*tile,tile,tile)
    model.dispose()
  }
  return sheet.toDataURL('image/webp',.94)
}
Object.assign(window,{makeAtlas})
