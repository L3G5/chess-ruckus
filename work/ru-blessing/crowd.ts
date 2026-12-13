// Project the moving silhouettes toward the nearest four neighbors.
// The gap uses the nearest rendered triangle in each .007-square cell.
import {actor,gap,styles,studio} from '../ru-carriage/model'
import {restPose} from '../choreography'
import {Group} from 'three'
import {cast} from './model'

studio(()=>{
 for(const style of styles){
  if(process.env.STYLE&&process.env.STYLE!==style)continue
  const group=new Group(),crowd=new Group()
  const people=[1,3,4,7].map(i=>actor(style,i))
  for(const side of [-1,1] as const)for(const far of [false,true]){
    const {knight,bishop,props,pose,dispose}=cast(style,Number(process.env.SEED??44),side,true,!!process.env.PHOTO,far)
    for(const extra of people) {
      extra.pose(restPose(),side*(far?2.813:1.571),far?.61:.22,0,0)
      crowd.add(extra.root)
    }
    for(const figure of (process.env.BISHOP?[bishop]:[knight,bishop])){
      let worst=Infinity,hit:unknown
      const overlaps=[]
      group.add(figure.root)
      if(figure===bishop)group.add(props.root)
      for(let f=Number(process.env.START??1);f<=Number(process.env.STOP??99);f+=Number(process.env.STEP??1)){
        const t=f/100
        pose(t)
        if(!figure.root.visible||figure.root.position.y>1.56)continue
        const at=figure.root.position
        for(let i=-3;i<=1;i++)for(let j=-2;j<=1;j++){
          if((!i&&!j)||(i===-2&&j===-1))continue
          const x=(i-2*j)*(far?-1:1)/Math.sqrt(5),z=(2*i+j)/Math.sqrt(5)
          const dx=x-at.x,dz=z-at.z,d=Math.hypot(dx,dz)
          if(d>1.18)continue
          const angle=-Math.atan2(dx,dz)
          group.rotation.y=angle
          group.position.copy(at).applyAxisAngle(group.up,angle).negate()
          group.position.y=0
          crowd.rotation.y=angle
          crowd.position.set(0,0,d)
          group.updateMatrixWorld(true)
          crowd.updateMatrixWorld(true)
          const {dist,first,second,y}=gap(group,crowd)
          const data=[+dist.toFixed(4),t,i,j,first,second,+y.toFixed(3)]
          if(dist<worst){worst=dist;hit=data}
          if(dist<-.003){ overlaps.push(data)
            process.exitCode=1
          }
        }
      }
      console.log(style,side,far,figure.piece.role,JSON.stringify(hit),JSON.stringify(overlaps))
      group.remove(figure.root,props.root)
    }
    dispose()
  }
  people.forEach(p=>p.dispose())
 }
})
