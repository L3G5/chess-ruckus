import {interludeActs} from '../../ru-staging/index.ts'
import {beat,ramp,accent,arc,both} from '../../choreography/motion.ts'
import {face} from '../../ru-staging/stage.ts'
const original=interludeActs.p.q[1]
const list={
  fold:{},
  angle:{release:.41},
  wait:{start:.532,finish:.666,delay:.63},
  early:{start:.507,finish:.620,delay:.625,short:.145},
  parade:{delay:.618,pitch:.21,tuck:.13,up:.04,short:.143},
}
export function use(name){
  if(!name||name==='none'){interludeActs.p.q[1]=original;return}
  const input=typeof name==='string'?list[name]:name
  if(!input)throw Error(name)
  const {pivot=0,ease=.77,lean=0,startLean=.462,peakLean=.556,endLean=.656,waist=0,stand=0,dip=0,favor=0,bend=0,beg=.548,apex=.635,hold=.664,end=.759,look=1,align=.75,rock=.67,secondAim=0,short=.155,secondRaise=0,release=1,delay=.588,move=.704,start=.507,finish=.651,tuck=.165,up=0,pitch=.28,turn=1.607}=input
  interludeActs.p.q[1]=ctx=>{
    original(ctx)
    const {p,t,victim,s}=ctx
    if(!victim){
      const center=beat(t,.105,.205,.33,.40)
      face(p,align*center)
      p.side*=1-rock*center
      const second=beat(t,.557,.642,.81,.919)
      face(p,secondAim*beat(t,.565,.629,.675,.752))
      if(pivot>0)p.aim=1-ramp(t,pivot,ease)
      if(t<.50&&pivot>0){
        p.aim=.761*beat(t,.036,.315,.551,.865)
        face(p,ctx.meet)
        face(p,align*center)
        face(p,ramp(t,.405,.5))
      }
      both(p,second,0,secondRaise,-short)
      both(p,beat(t,.562,.608,.671,.762),0,waist,favor)
      p.stretch+=stand*beat(t,.548,.614,.682,.753)
      const strain=bend*beat(t,beg,apex,hold,end)
      p.pitch-=strain
      p.headPitch+=look*strain
    }else{
      const pass=ramp(t,start,finish)
      face(p,release*ramp(t,.442,.514))
      p.side*=ramp(t,delay,move)
      p.side-=s*lean*accent(t,startLean,peakLean,endLean)
      p.stretch+=dip*accent(t,.45,.52,.622)
      p.pitch=pass*pitch
      p.yaw=s*turn*pass
      both(p,beat(t,.465,.544,.654,.732),0,up,-tuck)
    }
  }
}
