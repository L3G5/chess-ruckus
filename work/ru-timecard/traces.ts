import { Mesh } from 'three'
import { studio, styles } from '../ru-door-knock/model'
import { inside, outline, overlap } from '../ru-angle/contact'
import { setup } from './studio'

studio(()=>{
  for(const style of styles){
    const {pose,props,rook,pawn,dispose}=setup(style,1,41,true,true)
    console.log(style)
    for(const t of [.174,.233,.287,.36,.403,.46,.5,.605,.63,.664,.69,.728,.754,.782]){
      pose(t)
      const pad=props.root.getObjectByName('Clocking stamp')!
      const sig=props.root.getObjectByName('Fresh impression')!
      const inkwell=outline(pad).parts.get('rule')??new Set<number>()
      const hits:string[]=[]
      for(const [actor,s] of [[rook,1],[pawn,-1]] as const){
        let i=0
        const face=Reflect.get(actor,'photo')
        if(face&&sig.visible&&inside(actor,sig)>.002)hits.push(actor.piece.role+' sticker')
        if(face&&pad.visible&&inside(actor,pad)>.002)hits.push(actor.piece.role+' ink')
        actor.root.traverseVisible(m=>{
          if(!(m instanceof Mesh))return
          const k=i++
          let label=actor.piece.role+k
          if(m===actor.handAnchor(s))label+='near'
          if(m===actor.handAnchor(s===1?-1:1))label+='far'
          for(let q=m.parent;q;q=q.parent)if(q===actor.head){label+='head';break}
          const hand=outline(m).parts.get('rule')!
          const deep=inside(actor,m,true)
          if(deep>.002)hits.push(label+' self '+deep.toFixed(3))
          const n=overlap(hand,inkwell)
          if(n>1&&!label.includes('near'))hits.push(label+' pad '+n)
        })
      }
      if(hits.length)console.log(t,hits.join(' · '))
    }
    dispose()
  }
})
