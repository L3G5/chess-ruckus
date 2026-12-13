import {mirror,opposite} from '../choreography/motion'
import {studio,stage,styles} from './model'
import type {Side} from '../choreography/model'
import {gap} from './gaps'

studio(()=>{
  for(const style of styles)for(const index of [0,7,56,63]){
    const data:Record<string,number[]>={}
    const m=stage(style,index,false)
    try{
      for(const seed of [42,43,6])for(const variant of [12,13,14])for(let step=160;step<861;step+=6){
        const s=mirror(seed)
        const t=step/1000
        m.draw(variant,t,seed)
        const measure=(part:string,side:Side)=>{
          const x=gap(m.locate(part),m.lead.handAnchor(side))
          if(!data[part])data[part]=[Infinity,-Infinity]
          data[part][0]=Math.min(data[part][0],x)
          if(x>data[part][1])data[part]=[data[part][0],x,t,seed]
        }
        if(variant===12){
          measure('Beware of dog',opposite(s))
          if(t>=.221&&t<=.246||Math.abs(t-.711)<.002||t>=.848)measure('Rubber ball',s)
        }
        if(variant===13)measure('Street map',s)
        if(variant===14){
          measure('Rear handle',opposite(s))
          if(t<=.222)measure('Wet brush',s)
        }
      }
      console.log(style,index,JSON.stringify(data))
    }finally{m.dispose()}
  }
})
