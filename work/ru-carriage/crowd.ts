// Test the longest silhouettes along a knight's L. Place several tall
// spectators at the same location to check the worst one in each cell.
import {actor,models,gap,styles,studio} from './model'
import {restPose} from '../choreography'
import {Group} from 'three'
const photo=process.argv.includes('--photo')
studio(()=>{
 for(const style of styles.filter(s=>!process.env.SET||s===process.env.SET))for(const side of [-1,1] as const){
  const {driver,rider,draw,dispose}=models(style,side>0?42:43,side,true,.81,false,photo)
  const people=[1,3,4,7].map(i=>actor(style,i))
  const act=new Group(),crowd=new Group()
  const seq=process.env.DENSE?Array.from({length:64},(_,i)=>(i+1)*.005):[...Array.from({length:47},(_,i)=>(i+1)*.02),.065,.133,.171,.219,.265,.33,.354,.437,.5,.61,.663,.69,.705,.728,.749,.767]
  for(const piece of people){
    piece.pose(restPose(),side*Math.PI/2,.53,0,0)
    crowd.add(piece.root)
  }
  for(const figure of [driver,rider]){
   if(process.env.DENSE&&figure===driver)continue
   let worst=Infinity,hit:unknown,count=0
   const overlap:unknown[]=[]
   act.add(figure.root)
   for(const t of seq){
    draw(t)
    if(!figure.root.visible||figure.root.position.y>1.61)continue
    const at=figure.root.position
    for(let i=-3;i<=1;i++)for(let j=-2;j<=1;j++){
     if((!i&&!j)||(i===-2&&j===-1))continue
     const x=(i-2*j)/Math.sqrt(5),z=(2*i+j)/Math.sqrt(5)
     const dx=x-at.x,dz=z-at.z,d=Math.hypot(dx,dz)
     if(d>1.17)continue
     const turn=-Math.atan2(dx,dz)
     act.rotation.y=turn
     act.position.copy(at).applyAxisAngle(act.up,turn).negate()
     act.position.y=0
     crowd.rotation.y=turn
     crowd.position.set(0,0,d)
     act.updateMatrixWorld(true)
     crowd.updateMatrixWorld(true)
     const {dist,first,second,y}=gap(act,crowd)
     count++
     const data=[+dist.toFixed(4),+t.toFixed(3),i,j,first,second,+y.toFixed(3)]
     if(dist<worst){worst=dist;hit=data}
     if(dist<-.003)overlap.push(data)
    }
   }
   console.log(style,side,figure.piece.role,count,JSON.stringify(hit),JSON.stringify(overlap))
   act.remove(figure.root)
  }
  dispose()
  people.forEach(p=>p.dispose())
 }
})
