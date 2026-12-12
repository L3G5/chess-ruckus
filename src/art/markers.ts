import { Mesh, MeshBasicMaterial, PlaneGeometry } from 'three'
import { boardY, paintTexture } from './table'
import type { Move } from '../../work/chess/types'

export type Hints = {
  current?:number
  check?:number
  last?:Move
  hover?:number
  focus?:number
  moves?:Map<number,Move[]>
}

const step=128
/** One transparent board decal for the entire legal move set, even with 60+ drops. */
export class Markers {
  readonly marked=new Set<number>()
  private map=paintTexture(8*step,8*step,()=>{})
  readonly mesh=new Mesh(new PlaneGeometry(8,8),new MeshBasicMaterial({
    map:this.map,transparent:true,depthWrite:false,
  }))

  constructor(){
    this.mesh.rotation.x=-Math.PI/2
    this.mesh.position.y=boardY+.008
    this.mesh.renderOrder=2
  }

  paint({last,current,check,hover,focus,moves}:Hints) {
    const ctx=(this.map.image as HTMLCanvasElement).getContext('2d')!
    ctx.clearRect(0,0,8*step,8*step)
    this.marked.clear()
    const to=(sq:number)=>{
      this.marked.add(sq)
      ctx.setTransform(1,0,0,1,(sq%8+.5)*step,(7.5-(sq>>3))*step)
    }
    const spot=(square:number|undefined,color:string,border?:string)=>{
      if(square===undefined||square<0) return
      to(square)
      ctx.fillStyle=color
      ctx.fillRect(-64,-64,128,128)
      if(border) {
        ctx.lineWidth=4
        ctx.strokeStyle=border
        ctx.strokeRect(-60,-60,120,120)
      }
    }
    if(last) {
      spot(last.from??undefined,'#edc12c69')
      spot(last.to,'#ffe05491','#ffdf69d1')
    }
    spot(check,'#d40b11a8','#ff805c')
    spot(current,'#27bda07d','#bffece')
    spot(hover,'#fffdf129',hover!==undefined&&moves?.has(hover)?'#d2ffcf':'#fff8d175')
    if(moves) for(const [sq,options] of moves) {
      to(sq)
      const {capture,castle,rookFrom}=options[0]
      const isCastle=!!castle&&rookFrom===sq
      const ring=capture!==undefined||isCastle
      ctx.beginPath()
      ctx.arc(0,0,ring?53:16,0,Math.PI*2)
      ctx.fillStyle=ring?'#23000013':'#1038319e'
      ctx.lineWidth=ring?8:2
      ctx.strokeStyle=ring?isCastle?'#94fff1':'#ff8058':'#dcffcae6'
      ctx.fill()
      ctx.stroke()
      if(!ring) {
        ctx.beginPath()
        ctx.arc(0,0,7,0,Math.PI*2)
        ctx.fillStyle='#83ecb6'
        ctx.fill()
      }
    }
    spot(focus,'#ffffff11','#fff9ed')
    ctx.resetTransform()
    this.map.needsUpdate=true
  }

  dispose(){
    this.map.dispose()
    this.mesh.geometry.dispose()
    this.mesh.material.dispose()
  }
}
