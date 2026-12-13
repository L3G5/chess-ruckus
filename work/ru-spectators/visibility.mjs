import {MeshBasicMaterial} from 'three'
import {center} from '../../src/art/stage'
import {path} from '../../src/art/show'
import {sampleMove, sampleVictim} from '../choreography/index'
import {player} from '../ru-acting/cast'

/** Count visible head pixels with fixed framing. Each shot differs only in
 * the presence and attitude of the spectator one square in front. */
export function visibility(stage,frame) {
  const {camera,renderer,scene}=stage
  const gl=renderer.getContext()
  const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
  const pixels=new Uint8Array(w*h*4)
  const dark=new MeshBasicMaterial({color:0})
  const light=new MeshBasicMaterial({color:0xffffff})
  const oldShadows=renderer.shadowMap.enabled
  const report={}
  function count(){
    renderer.render(scene,camera)
    gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
    let total=0
    for(let i=0;i<pixels.length;i+=4)if(pixels[i]>128)total++
    return total
  }
  renderer.shadowMap.enabled=false
  stage.table.root.visible=false
  try{
    for(const role of ['p','n','b','r','q','k']) {
      const board=Array(64).fill(null)
      const pawn=board[28]=player('p',false)
      const observer=board[20]=player(role,true)
      stage.sync({board},new Map())
      const victim=stage.actors.get(pawn.id).model
      const watcher=stage.actors.get(observer.id).model
      const stored=new Map()
      for(const {model,shadow} of stage.actors.values()){
        shadow.visible=false
        model.root.traverse(o=>{
          if(!o.isMesh)return
          stored.set(o,o.material)
          o.material=dark
        })
      }
      victim.head.traverse(o=>{if(o.isMesh)o.material=light})
      let tests=0,blocked=0,worse=0,benefit=0,best=0
      let before=0,after=0
      for(const attacker of ['r','q','k'])for(const t of [.36,.46,.52]){
        const spec={seed:19,role:attacker,captured:'p',distance:1,slow:true}
        const a=sampleMove(spec,t),b=sampleVictim(spec,t)
        for(const side of [-1,1])for(const turn of [.055,.14,.25]) {
          const from=side===1?27:29
          const focus=center(from).lerp(center(28),a.advance).lerp(center(28),.54)
          focus.y+=.61
          stage.closeup(focus,2.82,.60,-side*turn)
          const arrange=lean=>stage.arrange(undefined,(model,sq)=>{
            if(sq===28)return path(b,28,28,stage.heading,1,from)
            if(lean)return frame(model,sq,t,side)
          })
          arrange(false)
          watcher.root.visible=false
          const total=count()
          watcher.root.visible=true
          const idle=count()
          arrange(true)
          const duck=count()
          if(!total)throw Error('Empty target mask')
          tests++
          if((total-idle)/total>.02){
            blocked++
            before+=idle/total
            after+=duck/total
            if((duck-idle)/total>.02)benefit++
          }
          if((idle-duck)/total>.02)worse++
          best=Math.max(best,(duck-idle)/total)
        }
      }
      report[role]={tests,blocked,benefit,worse,
        before:blocked?+(before/blocked).toFixed(3):null,
        after:blocked?+(after/blocked).toFixed(3):null,
        best:+best.toFixed(3)}
      for(const [mesh,mat] of stored)mesh.material=mat
      stage.sync({board:Array(64).fill(null)},new Map())
    }
  }finally{
    stage.table.root.visible=true
    renderer.shadowMap.enabled=oldShadows
    dark.dispose()
    light.dispose()
  }
  return report
}
