import {Mesh} from 'three'
import {readFileSync} from 'node:fs'
import type {Name,Moment} from '../ru-serial-acting/stage'
import {Rehearsal} from '../ru-serial-acting/rehearse'
import {inside} from '../ru-angle/contact'
import {studio,type Style} from './model'

studio(()=>{
  const theatre=new Rehearsal()
  for(const line of readFileSync(process.argv[2],'utf8').trim().split('\n')){
    if(!line.includes('{'))continue
    const [raw,beat]=line.split(' ')
    const id=raw as Name, moment=beat as Moment
    const {sleeve,face}=JSON.parse(line.slice(line.indexOf('{')))
    for(const key of [sleeve,face])if(key){
      const [cast,seed,angle,t]=key.split(' ')
      const style=cast as Style
      const {actor}=theatre.frame(id,moment,.2,style,+seed)
      actor.setPhoto('fixture')
      theatre.frame(id,moment,+t,style,+seed,+angle)
      const self=key===sleeve
      const labels:string[]=[]
      const subject=self?actor.root:theatre.props.root
      subject.traverseVisible(o=>{
        if(!(o instanceof Mesh))return
        const hit=inside(actor,o,self)
        if(hit<.003)return
        const label=actor.handAnchor(-1)===o?'L':actor.handAnchor(1)===o?'R':
          (o.parent?.name||'body')+'['+o.parent!.children.indexOf(o)+']'
        labels.push(label+' '+hit.toFixed(3))
      })
      if(labels.length)console.log(id,moment,cast,seed,angle,t,labels.join(' '))
    }
  }
  theatre.dispose()
})
