import {mirror,opposite} from '../choreography/motion'
import {stage,studio,styles} from './model'
import {gap} from './gaps'

studio(()=>{
  const ranges=new Map<string,number[]>()
  for(const style of styles){
    const c=stage(style,2,false)
    try{
      for(const seed of [42,43])for(const v of [12,13,14])for(let i=17;i<=85;i+=4){
        c.draw(v,i/100,seed)
        const test=(name:string,side:-1|1)=>{
          const a=gap(c.locate(name),c.lead.handAnchor(side))
          const key=style+' '+name
          const list=ranges.get(key)??[]
          list.push(a)
          ranges.set(key,list)
        }
        if(v===12){test('Near grip',-1);test('Far grip',1)}
        if(v===13)test('Saucer',mirror(seed))
        if(v===14){test('Red comb',mirror(seed));test('Hoop grip',opposite(mirror(seed)))}
      }
    }finally{c.dispose()}
  }
  for(const [key,list] of ranges)console.log(key,Math.min(...list),Math.max(...list))
})
