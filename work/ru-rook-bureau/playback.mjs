import {Show} from '/src/art/show.ts'
import {Match} from '/src/game/match.ts'
import {defaults} from '/src/game/options.ts'
import {createPosition} from '/work/chess/fen.ts'
import {gestureCue} from '/work/choreography/motion.ts'
import {catalogue} from '/src/library/catalogue.ts'
import {Theatre} from '/src/library/theatre.ts'
import {Matrix4,Vector3} from 'three'

export function checkPlayback(){
  const canvas=document.querySelector('canvas')
  const show=new Show(canvas,{move(){},stop(){}})
  const {stage}=show, props=stage.props.root
  // This check needs the final actor matrices and camera, not rasterized pixels.
  stage.renderArranged=()=>{}
  const styles=['court','festival','medieval','modern']
  const snapshot=()=>{
    const matrices=[]
    props.updateMatrixWorld(true)
    props.traverseVisible(o=>{if(o.isMesh)matrices.push(...o.matrixWorld.elements)})
    return JSON.stringify(matrices)
  }
  let normal=0,suppressed=0
  for(const style of styles)for(const side of ['w','b'])for(const routine of [6,8]){
    const seed=side==='w'?42:43,opts={...defaults(),style,side,speed:'normal',antics:true,zoomMoves:false}
    const game=new Match(opts)
    for(const [from,to] of [[8,24],[48,32],[0,16]])game.push(0,{from,to},seed)
    const turn={...game.turns.at(-1),routine,seed}
    for(const opt of [opts,{...opts,antics:false},{...opts,speed:'reduced'}]){
      show.clear(turn.before,opt,new Map())
      const duration=show.move(turn,null,0)
      const seek=t=>{
        show.tick(gestureCue(seed,t)*duration)
        return snapshot()
      }
      const start=seek(.36)
      if(opt.antics&&opt.speed==='normal'){
        if(start==='[]'||seek(.79)===start||seek(.36)!==start)throw Error('Missing prop or unstable seek')
        normal++
      }else{
        if(start!=='[]'||seek(.79)!=='[]')throw Error('Disabled prop still showing')
        suppressed++
      }
    }
  }
  const theatre=new Theatre(stage,'court',[createPosition()],new Map())
  const clips=catalogue()
  const vertex=new Vector3(),matrix=new Matrix4()
  let extent=0,poses=0
  const misses={}
  for(const style of styles)for(const seed of [2,7,8,42,43])for(const id of ['r6','r8']){
    theatre.load(clips.find(c=>c.id===id),style,seed)
    for(const [large,w,h] of [[false,346,195],[false,720,640],[true,720,640]]){
      canvas.style.width=w+'px'
      canvas.style.height=h+'px'
      stage.resize()
      theatre.enlarge(large)
      for(let i=1;i<90;i++){
        theatre.draw(i/90)
        props.updateMatrixWorld(true)
        props.traverseVisible(o=>{
          if(!o.isMesh)return
          const a=o.geometry.attributes.position
          matrix.multiplyMatrices(stage.camera.projectionMatrix,stage.camera.matrixWorldInverse).multiply(o.matrixWorld)
          for(let n=0;n<a.count;n++){
            vertex.fromBufferAttribute(a,n).applyMatrix4(matrix)
            const current=Math.max(Math.abs(vertex.x),Math.abs(vertex.y))
            if(current>1){
              const tag=[style,id,seed,large,w].join('/')
              if(!misses[tag]||current>misses[tag][0])misses[tag]=[current,i/90,vertex.x,vertex.y,o.name]
            }
            extent=Math.max(extent,current)
          }
        })
        poses++
      }
    }
  }
  theatre.dispose()
  show.dispose()
  if(!(extent>0&&extent<1))throw Error('Library prop outside frame at '+JSON.stringify(misses))
  return {normal,suppressed,poses,extent}
}
