import {interludeActs} from '../../ru-staging/index.ts'
import {beat,ramp,both,hand,opposite} from '../../choreography/motion.ts'
import {face} from '../../ru-staging/stage.ts'
import {interludeProps} from '../../ru-props/index.ts'
const original=interludeActs.p.q[1],builder=interludeProps.pq.lead
let tilt=0
interludeProps.pq.lead=root=>{
  const play=builder(root)
  return (c,actor)=>{
    play(c,actor)
    root.children[0].rotation.z+=tilt*c.s*beat(c.t,.561,.642,.708,.786)
  }
}
export function use(input){
  const {lean=.13,advance=0,step=.563,arrive=.669,delay=0,turn=.624,end=.732,reach=0,raise=0,roll=0,z=0,side=0,arch=0,look=1}=input
  tilt=roll
  interludeActs.p.q[1]=ctx=>{
    original(ctx)
    const {p,t,victim,s}=ctx
    if(victim)return
    const brace=beat(t,.546,.635,.693,.76)
    p.pitch+=(.439-lean)*brace
    p.headPitch+=(lean*look-.408)*brace
    const load=beat(t,.561,.642,.708,.786)
    both(p,load,.217*(Math.cos(roll)-1),raise,-reach)
    const dy=.217*Math.sin(roll)
    hand(p,s,load,0,dy,z)
    hand(p,opposite(s),load,0,-dy,-z)
    if(t>.5)p.advance+=(1-p.advance)*advance*ramp(t,step,arrive)
    p.side+=side*load
    p.lift+=arch*load
    if(delay)face(p,delay*beat(t,.495,.551,turn,end))
  }
}
