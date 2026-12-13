import {Show} from '/src/art/show.ts'
import {setup,portraitData} from './rehearse.mjs'
import {defaults} from '/src/game/options.ts'
import {createPosition} from '/work/chess/fen.ts'
import {gestureCue} from '/work/choreography/motion.ts'
import {catalogue} from '/src/library/catalogue.ts'
import {Theatre} from '/src/library/theatre.ts'
import {Matrix4,Vector3} from 'three'

export function checkPlayback(photos){
  const canvas=document.body.appendChild(document.createElement('canvas'))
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
  const ids=createPosition().board.filter(p=>p?.role==='k').map(p=>p.id)
  const portraits=new Map(photos?ids.map(id=>[id,portraitData]):[])
  let normal=0,suppressed=0,clear=0
  for(const style of styles)for(const side of ['w','b'])for(const routine of [2,7])for(const actor of ['w','b']){
    const seed=side==='w'?42:43,opts={...defaults(),style,side,speed:'normal',antics:true,zoomMoves:false}
    const turn={...setup(opts,actor,seed),routine,seed}
    for(const opt of [opts,{...opts,antics:false},{...opts,speed:'reduced'}]){
      show.clear(turn.before,opt,portraits)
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
      if(seek(1)!=='[]')throw Error('Props still visible at end')
      clear++
    }
  }
  const theatre=new Theatre(stage,'court',[createPosition()],portraits)
  const clips=catalogue()
  const vertex=new Vector3(),matrix=new Matrix4()
  let extent=0,poses=0
  const misses={}
  for(const style of styles)for(const seed of [2,7,8,42,43])for(const id of ['k2','k7']){
    theatre.load(clips.find(c=>c.id===id),style,seed)
    for(const [large,w,h] of [[false,346,195],[false,720,640],[true,720,640]]){
      canvas.style.width=w+'px'
      canvas.style.height=h+'px'
      stage.resize()
      theatre.enlarge(large)
      for(let i=1;i<90;i++){
        theatre.draw(i/90)
        props.updateMatrixWorld(true)
        const actor=stage.actors.get(theatre.cast.lead.id).model
        actor.root.updateMatrixWorld(true)
        for(const root of [props,actor.head,actor.handAnchor(-1),actor.handAnchor(1)])root.traverseVisible(o=>{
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
  const disposed=[]
  props.traverse(o=>{if(o.isMesh)o.geometry.addEventListener('dispose',()=>disposed.push(o.name))})
  theatre.dispose()
  show.dispose()
  if(disposed.length!==6)throw Error('Disposal '+JSON.stringify(disposed))
  if(!(extent>0&&extent<1))throw Error('Outside the frame '+JSON.stringify(misses))
  return {normal,suppressed,clear,poses,extent,misses,disposed}
}
