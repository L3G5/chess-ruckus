import {actor,models,gap,styles,studio} from './model'
import {restPose} from '../choreography'
import {Group} from 'three'

const crowded=[1,3,4,7]
studio(()=>{
 for(const style of styles){
  for(const side of [-1,1] as const){
   const {pawn,rook,draw,dispose}=models(style,side>0?42:43,side,true,.81,false,process.argv.includes('--photo'))
   const people=crowded.map(i=>actor(style,i))
   const act=new Group(),crowd=new Group()
   const seq=Array.from({length:40},(_,i)=>(i+1)*.02)
   seq.push(.293,.45,.5,.523,.551,.624,.667)
   for(const piece of people){
    piece.pose(restPose(),side*Math.PI/2,.53,0,0)
    crowd.add(piece.root)
   }
   for(const [x,z] of [[-1,-1],[1,-1],[-1,1],[1,1],[0,2]]){
    const location=[x/Math.SQRT2,z/Math.SQRT2]
    crowd.position.set(location[0],0,location[1])
    const results=[]
    for(const figure of [pawn,rook]){
     if(figure===pawn&&z>0)continue
     let worst=Infinity,hit:any={}
     const overlap:number[]=[]
     act.add(figure.root)
     for(const t of seq){
      draw(t)
      if(!figure.root.visible)continue
      const at=figure.root.position
      const dx=location[0]-at.x,dz=location[1]-at.z
      const turn=-Math.atan2(dx,dz)
      act.rotation.y=turn
      act.position.set(0,0,0)
      act.position.copy(at).applyAxisAngle(act.up,turn).negate()
      act.position.y=0
      crowd.rotation.y=turn
      crowd.position.set(0,0,Math.hypot(dx,dz))
      act.updateMatrixWorld(true)
      crowd.updateMatrixWorld(true)
      const {dist,first,second,y}=gap(act,crowd)
      if(dist<worst){worst=dist;hit={dist:Math.round(dist*1000),t:t.toFixed(3),first,second,y:Math.round(y*1000)}}
      if(dist<-.003)overlap.push(t)
     }
     results.push([figure.piece.role,hit,overlap.map(t=>+t.toFixed(3))])
     act.remove(figure.root)
    }
    console.log(style,side,x,z,JSON.stringify(results))
   }
   dispose()
   people.forEach(p=>p.dispose())
  }
 }
})
