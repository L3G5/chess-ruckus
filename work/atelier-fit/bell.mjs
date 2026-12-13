// Find a patch of jacket where the stethoscope can rest on either side,
// clear of pockets, straps and the badge. Radii in board-square units.
import {Raycaster,Vector3} from 'three'
import {studio} from '../ru-door-knock/model.ts'
import {cast} from '../ru-wall-doctor/fixture.ts'
import {press} from '../ru-wall-doctor/marks.ts'
const fit=new Map()
studio(()=>{
  for(const side of [1,-1])for(const seed of [42,43]){
    const take=cast('modern',seed,side)
    take.sample(press)
    const target=take.rook.head.parent
    const ray=new Raycaster(), axis=new Vector3(),from=new Vector3()
    for(let j=0;j<7;j++)for(let k=0;k<12;k++){
      const angle=.53+.04*k
      const y=.33+j*.012
      const key=[angle.toFixed(3),y.toFixed(3)].join('/')
      axis.set(-side*Math.sin(angle),0,Math.cos(angle))
      from.copy(axis).multiplyScalar(-.26)
      from.y=y
      ray.set(from,axis)
      const hits=ray.intersectObject(target,true)
      const distances=fit.get(key)||[]
      distances.push(.26-hits[0].distance)
      fit.set(key,distances)
    }
    take.dispose()
  }
})
const choices=Array.from(fit,([key,a])=>({key,radius:(Math.max(...a)+Math.min(...a))/2,delta:Math.max(...a)-Math.min(...a)}))
console.table(choices.filter(x=>x.radius<.23&&x.radius>.16).sort((a,b)=>a.delta-b.delta).slice(0,12))
