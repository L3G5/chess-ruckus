import {serials} from '../ru-serials'
import {Rehearsal,moments} from '../ru-serial-acting/rehearse'
import {inside,outline,overlap} from '../ru-angle/contact'
import {styles,studio} from './model'

studio(()=>{
  const theatre=new Rehearsal()
  const tests=serials.filter(row=>(process.env.ROLE??'n').includes(row.role)&&(!process.env.ONLY||process.env.ONLY.split(',').includes(row.id)))
  let poses=0
  for(const {id,role} of tests)for(const moment of moments(role)){
    let floor=Infinity,hits=0,own=0,prop=0
    const problems:Record<string,string>={}
    for(const style of styles)for(const seed of (process.env.SEEDS??'42,43,6,7').split(',').map(Number))for(const photo of [false,true]){
      const {actor}=theatre.frame(id,moment,.2,style,seed)
      actor.setPhoto(photo?'fixture':undefined)
      for(const tilt of [.22,.89])for(let j=5;j<100;j+=Number(process.env.STEP??3)){
        const q=j/100
        theatre.frame(id,moment,q,style,seed,tilt)
        const body=outline(actor.root,actor),props=outline(theatre.props.root)
        const face=inside(actor,theatre.props.root),sleeve=inside(actor,actor.root,true)
        const key=[style,seed,tilt,q,photo?'portrait':'plain'].join(' ')
        if(face>prop){prop=face;problems.face=key}
        if(sleeve>own){own=sleeve;problems.sleeve=key}
        if(props.floor<floor){floor=props.floor;problems.floor=key}
        const score=overlap(body.parts.get(role+' head')??new Set(),props.parts.get('rule')??new Set())
        if(score>hits){hits=score;problems.head=key}
        poses++
      }
    }
    if(hits>2||floor<0||own>.003||prop>.003)console.log(id,moment,'min',floor.toFixed(3),'head',hits,'own',own.toFixed(3),'prop',prop.toFixed(3),JSON.stringify(problems))
  }
  theatre.dispose()
  console.log(poses,'after landing')
})
