import {Group,Vector3} from 'three'
import {models,gap,styles,studio} from './model'
const headAt=new Vector3(),handAt=new Vector3()
studio(()=>{
 for(const style of styles){
  for(const busy of [false,true])for(const side of [-1,1] as const){
   const {driver,rider,draw,dispose}=models(style,side>0?42:43,side,busy,busy?.81:.348,false,process.argv.includes('--photo'))
   const act=new Group()
   act.add(driver.root,rider.root)
   for(const figure of [driver,rider])for(const each of [-1,1] as const){
    const hand=figure.handAnchor(each)
    const overlap:number[]=[]
    let worst=Infinity,mark=0
    for(let i=0;i<72;i++){
     const t=.08+i*.01
     draw(t)
     if(!figure.root.visible)continue
     act.rotation.y=0
     act.position.set(0,0,0)
     act.updateMatrixWorld(true)
     figure.head.getWorldPosition(headAt)
     hand.getWorldPosition(handAt)
     const delta=handAt.sub(headAt)
     if(delta.length()>.555)continue
     act.rotation.y=-Math.atan2(delta.x,delta.z)
     act.position.copy(headAt).applyAxisAngle(act.up,act.rotation.y).negate()
     act.position.y=0
     act.updateMatrixWorld(true)
     const {dist}=gap(figure.head,hand)
     if(dist<worst){worst=dist;mark=t}
     if(dist<-.005)overlap.push(+t.toFixed(3))
    }
    console.log(style,busy,side,figure.piece.role,each,Math.round(1000*worst),mark.toFixed(3),JSON.stringify(overlap))
   }
   dispose()
  }
 }
})
