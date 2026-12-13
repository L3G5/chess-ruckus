import assert from 'node:assert/strict'
import {Group,Vector3} from 'three'
import {actor,studio,styles,gap,bounds} from '../ru-carriage/model'
import {sampleMove,sampleVictim,type MoveSpec} from '../choreography'
import {ease,clamp} from '../choreography/motion'
const first=new Vector3(),last=new Vector3()
// Coordinates in the report are thousandths of a square or action.
const mark=(x:number)=>Math.round(x*1000)
const marks=[...new Set([...Array.from({length:97},(_,i)=>(i+2)/100),.216,.455,.485,.515,.535,.555,.575,.595,.615,.635,.655,.675,.695,.715,.735,.795,.833,.875,.899,.926])].sort((a,b)=>a-b)
studio(()=>{
  for(const style of styles.filter(s=>!process.env.SET||s===process.env.SET))for(const photo of [false,true])for(const crowded of [false,true]){
    let worst=Infinity, floor=Infinity
    const lips:number[]=[]
    const hits:unknown[]=[]
    const self:unknown[]=[]
    const floorHits:unknown[]=[]
    const special:unknown[]=[]
    for(const side of [-1,1] as const){
      const seed=side===1?42:43
      const spec:MoveSpec={role:'b',captured:'n',distance:Math.SQRT2,seed,cameraSide:side,style,crowded,photo}
      const bishop=actor(style,side===1?58:5,!crowded)
      const knight=actor(style,side===1?1:62,!crowded)
      const stage=new Group()
      stage.add(bishop.root,knight.root)
      if(photo)for(const model of [bishop,knight])model.setPhoto('local-cameo')
      for(const t of marks){
        const a=sampleMove(spec,t),b=sampleVictim(spec,t)
        const reveal=ease(clamp(Math.min(t,1-t)*6))
        const look=crowded?.537:.219
        bishop.pose(a,side*Math.PI/2,look,-side*Math.PI/2,reveal)
        knight.pose(b,side*Math.PI/2,look,side*Math.PI/2,reveal)
        bishop.root.position.set(a.side,a.lift,spec.distance*(a.advance-1))
        knight.root.position.set(-b.side,b.lift,-(b.forward||0))
        function reset(){
          stage.rotation.y=0
          stage.position.set(0,0,0)
          stage.updateMatrixWorld(true)
        }
        reset()
        if(knight.root.visible) {
          const {dist,first,second,x,y}=gap(bishop.root,knight.root)
          if(dist<-.003)hits.push([side,mark(t),mark(dist),first,second,mark(x),mark(y)])
          worst=Math.min(worst,dist)
        }
        for(const model of [bishop,knight])if(model.root.visible){
          reset()
          const [low]=bounds(model.root)
          floor=Math.min(floor,low)
          if(low<-.003)floorHits.push([model.piece.role,mark(t),mark(low)])
          for(const j of [-1,1] as const){
            const palm=model.handAnchor(j)
            if(!palm.visible)continue
            reset()
            model.head.getWorldPosition(first)
            palm.getWorldPosition(last)
            if(first.distanceTo(last)>.584)continue
            const active=model===bishop&&j===side&&t>.855&&t<.95
            const delta=last.sub(first)
            stage.rotation.y=-Math.atan2(delta.x,delta.z)
            stage.position.copy(first).applyAxisAngle(stage.up,stage.rotation.y).negate()
            stage.position.y=0
            stage.updateMatrixWorld(true)
            const hit=gap(model.head,palm)
            if(hit.dist<-.004)(active?special:self).push([side,mark(t),model.piece.role,j,mark(hit.dist),hit.first])
            if(t===.875&&active)lips.push(mark(hit.dist))
          }
        }
      }
      bishop.dispose()
      knight.dispose()
    }
    console.log(style,photo?'photo':'plain',crowded?'busy':'open',JSON.stringify({gap:mark(worst),floor:mark(floor),lips,hits,self,special,floorHits}))
    assert.equal(hits.length+floorHits.length+self.length+special.length,0)
    assert.equal(lips.length,2)
    assert(lips.every(v=>v>=-4&&v<=85))
  }
})
