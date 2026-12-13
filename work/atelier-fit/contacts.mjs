// Recalibrate marks when the actors change costume.
// Run with node --import tsx work/atelier-fit/contacts.mjs
import {studio,models,gap} from '../ru-door-knock/model.ts'
import {cast as halo,reachInside,clearance} from '../ru-blessing/model.ts'
import {fit,tug} from '../ru-blessing/marks.ts'
import {cast as exam,seal} from '../ru-wall-doctor/fixture.ts'
import {press,jump,first,second,release} from '../ru-wall-doctor/marks.ts'
const f=value=>Number(value.toFixed(5))
const range=arr=>[f(Math.min(...arr)),f(Math.max(...arr))]
studio(()=>{
  for(const style of ['medieval','modern']){
    const taps=[[],[],[]],head=[],worn=[],escaped=[],cold=[],room=[],turn=[]
    for(const side of [-1,1]){
      for(const busy of [false,true]){
        const {pawn,rook,draw,dispose}=models(style,busy?42:43,side,busy,busy?.81:.348,busy)
        const fist=pawn.handAnchor(side)
        for(const [i,t] of [.293,.305,.5].entries()){
          draw(t)
          taps[i].push(gap(fist,rook.root).dist)
          room.push(gap(pawn.root,rook.root,fist).dist)
        }
        dispose()
      }
      for(const seed of [41,42,43,44]){
        for(const photo of [false,true])for(const steep of [false,true]){
          const take=halo(style,seed,side,false,photo,steep)
          const ring=take.props.root.getObjectByName('Halo')
          for(const t of [.26,.304,fit,.36,tug,.404,.44,.47,.504,.512,.52,.56,.625]){
            take.pose(t)
            const hoop=ring||take.props.root.getObjectByName('Halo')
            head.push(clearance(hoop,take.knight).head,clearance(hoop,take.bishop).head)
            if(t===fit)worn.push(reachInside(take))
            if(t===tug)escaped.push(reachInside(take))
          }
          take.dispose()
        }
      }
      for(const seed of [42,43]){
        const photo=seed===42,scene=exam(style,seed,side,photo,photo,photo?.6:.22,Math.SQRT2*(photo?1:6))
        for(const t of [press,first,.375,second,.487,jump,.517,.546,release]){
          scene.sample(t,t>second)
          cold.push(seal(scene))
          if(t===press)turn.push(f(seal(scene)))
        }
        scene.dispose()
      }
    }
    console.log(style,{knocks:taps.map(range),room:range(room),head:range(head),worn:range(worn),
      escaped:range(escaped),bell:range(cold),turn})
  }
})
