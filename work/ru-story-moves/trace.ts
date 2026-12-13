import {Mesh} from 'three'
import {readFileSync} from 'node:fs'
import type {Name,Moment} from '../ru-serial-acting/stage'
import {Rehearsal} from '../ru-serial-acting/rehearse'
import {inside,outline,overlap} from '../ru-angle/contact'
import {studio,type Style} from './model'

studio(()=>{
  const theatre=new Rehearsal()
  for(const line of readFileSync(process.argv[2],'utf8').trim().split('\n')){
    if(!line.includes('{'))continue
    const [raw,beat]=line.split(' ')
    const id=raw as Name, moment=beat as Moment
    const {sleeve,face,head}=JSON.parse(line.slice(line.indexOf('{')))
    for(const [i,key] of [sleeve,face,head].entries())if(key){
      const [cast,seed,angle,t,picture]=key.split(' ')
      const style=cast as Style
      const {actor}=theatre.frame(id,moment,.2,style,+seed)
      actor.setPhoto(picture==='plain'?undefined:'fixture')
      theatre.frame(id,moment,+t,style,+seed,+angle)
      const self=i===0
      const labels:string[]=[]
      const subject=self?actor.root:theatre.props.root
      const skull=i===2?outline(actor.root,actor).parts.get(actor.piece.role+' head'):undefined
      subject.traverseVisible(o=>{
        if(!(o instanceof Mesh))return
        const hit=skull?overlap(skull,outline(o).parts.get('rule')!):inside(actor,o,self)
        if(hit<.003)return
        const label=actor.handAnchor(-1)===o?'L':actor.handAnchor(1)===o?'R':
          (o.parent?.name||'body')+'['+o.parent!.children.indexOf(o)+']'
        labels.push(label+' '+hit.toFixed(skull?0:3))
      })
      if(labels.length)console.log(id,moment,cast,seed,angle,t,skull?'head':'photo',labels.join(' '))
    }
  }
  theatre.dispose()
})
