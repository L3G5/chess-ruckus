import { Vector3 } from 'three'
import { accent, arc, beat, blink, phase, ramp, wave } from '../choreography/motion'
import { reveal, sides } from '../props/frame'
import { chicks, decorator, kennel } from './courtyard'
import { jump } from '../ru-acting/business'
import { arm, wear, type Routine, type Section } from './stage'

const dog:Routine={
  act(p,{t,setup,middle,move,take,last}){
    const bark=(middle||last)?accent(t,.39,.482,.597)+.72*accent(t,.625,.71,.794):0
    const fetch=move?jump(p,t,.416,.715,.163):0
    const guard=take?ramp(t,.301,.57):0
    const follow=move?ramp(t,.213,.572):0
    const grand=setup?accent(t,.207,.429,.695):0
    p.stretch+=.083*grand+.127*bark-.118*guard
    p.pitch+=.17*bark+.09*guard
    p.roll=-.094*follow+.084*fetch
    p.headPitch+=-.242*bark-.191*grand+.231*follow+.175*guard
    p.headYaw=-.342*grand-.296*guard+follow*.412
    p.lookX=-.633*grand-.845*guard+.947*follow
    p.headRoll=-.278*guard+.119*follow+(last?.184:0)
    p.face=move?'smile':take?'angry':setup?'smug':bark>.34?'shock':'neutral'
    arm(p,-1,-.419,.359+.076*grand+.075*bark,.177,.364,'fist')
    arm(p,1,.413-.046*guard,.339+.109*fetch+.147*bark+.211*(last?1:0),.182+.124*guard,
      -.453-bark*.361,last?'point':take?'fist':'open')
    blink(p,accent(t,.536,.579,.625))
  },
  build(root){
    const {sign,ball}=kennel(root)
    return (a,{t,visible,move,take})=>{
      sign.position.copy(a.left)
      sign.position.x-=.081
      sign.position.y-=.022
      sign.position.z+=.103
      sign.rotation.set(-.146-.52*a.tilt,.184,-.119+.061*wave(t,2.035))
      reveal(sign,visible)
      const roll=phase(t,.221,.702)
      if(take){
        ball.position.copy(a.right)
        ball.position.z+=.072
        ball.position.y+=.046
      }else ball.position.set(.432-.302*roll,.113+.177*arc(roll)+.066*arc(t,.702,.834),.464)
      ball.rotation.z=3.71*roll
      reveal(ball,move?visible*ramp(t,.181,.286):take?visible:0)
    }
  },
}

const stork:Routine={
  act(p,{t,setup,middle,move,take,last}){
    const track=2*ramp(t,.103,.84)-1
    const fly=move?wave(t,3.524):0
    const search=middle?wave(t-.115,1.67):0
    const plead=last?beat(t,.29,.489,.687,.809):0
    p.headPitch=-.097+.109*Math.abs(fly)+.079*search
    p.headYaw=setup?.217:middle?.421*search:move?-.407*track:.382*track
    p.lookX=setup?0:middle?.85*search:move?-.886*track:.889*track
    p.lookY=take?-.312:.931
    p.headRoll=.091*fly+(take?.194:0)
    p.roll=-.104*search+.092*fly
    p.stretch=1+.052*Math.abs(fly)+.057*plead-.117*(take?1:0)
    p.lift=.073*Math.abs(fly)
    p.face=setup?'smug':middle?'smile':move?'scared':take?'shock':'oops'
    arm(p,-1,-.431-.034*fly,.412+.137*plead-.132*fly,.137,.641)
    arm(p,1,.435,.561+.149*fly+.053*search,.113,-.591,setup||take?'point':'open')
    blink(p,accent(t,.537,.583,.634))
  },
  build(root){
    const {nest,bird,wings,bundle}=chicks(root)
    const roof=new Vector3()
    return (a,{t,visible,setup,middle,move})=>{
      const h=(a.carved?.218:a.puppet?.331:a.style==='modern'?(a.portrait?.334:.293):(a.portrait?.346:.312))+.012*(1-visible)
      wear(nest,a.head,0,h,.015,visible*1.09,.034)
      roof.set(0,h+.126,.015).applyMatrix4(a.head)
      const flight=phase(t,.081,.893)
      const x=middle?.194*wave(t-.103,1.446):move?.243-.486*flight:-.271+.423*flight
      bird.position.set(x,Math.min(1.43,roof.y+.095+.068*arc(flight)),.081)
      bird.rotation.y=middle?Math.PI*ramp(t,.398,.556):move?Math.PI:0
      bird.rotation.z=-.037+.113*wave(t,2.188)
      reveal(bird,setup?0:visible*.829)
      for(const [i,wing] of wings.entries())wing.rotation.x=sides[i]*(.837+.806*wave(t,4.833))
      bundle.visible=!middle
    }
  },
}

const paint:Routine={
  act(p,{t,setup,middle,move,take,last}){
    const touch=move?beat(t,.279,.52,.562,.671):0
    const splat=ramp(t,.469,.576)
    const reach=move?arc(t,.273,.528)+arc(t,.553,.724):0
    const stroke=setup?beat(t,.211,.37,.409,.492):0
    const flush=middle?.122*wave(t,1.581):0
    const victory=take?splat:0
    p.roll=last?.116*wave(t,1.487):-.064*stroke
    p.headYaw=setup?-.229*wave(t,1.48):middle?.291*wave(t,1.52):take?.24:move?.119*splat:-.199
    p.lookX=move?-.631+1.547*splat:middle?.86*wave(t,1.52):take?.941:-.69
    p.lookY=take?.923:-.693
    p.headPitch=.106+flush-.503*victory-.09*stroke-.088*touch
    p.stretch=1+.073*stroke+.156*victory+(move?.147*accent(t,.476,.598,.812):last?-.115:0)
    p.face=setup?'angry':middle?'oops':move?(t<.531?'smug':'shock'):take?'smile':'neutral'
    arm(p,-1,-.369+.047*touch,.256,.202,.871,'open')
    arm(p,1,.412-.471*touch-.178*stroke,.276+.139*splat-.19*touch+.223*victory+.012*stroke-.085*reach,
      .17+.261*touch+.268*stroke+.096*reach,
      -.645-1.004*stroke+2.238*touch+.553*reach,move?'point':take?'point':'fist')
    blink(p,accent(t,.473,.527,.558))
  },
  build(root){
    const {door,brush,prints}=decorator(root)
    return (a,{t,visible,setup,middle,move,take,last})=>{
      const stroke=beat(t,.211,.37,.409,.492)
      brush.position.copy(a.right)
      brush.position.z+=.076+.021*stroke
      brush.rotation.z=.074+(setup?1.808*stroke:0)
      reveal(brush,move||take?0:visible)
      door.position.copy(a.left)
      door.position.x+=.051
      door.position.y-=.04
      door.position.z+=.142
      door.rotation.set(-.086-.372*a.tilt,.065,-.114)
      reveal(door,visible)
      for(let i=0;i<3;i++){
        const mark=prints[i]
        mark.position.set((i-1)*.088,i%2?.023:-.044,.04)
        mark.rotation.z=(1-i)*.349
        const appear=move?.538:middle?.202+.151*i:last?.226:.34
        const show=!setup&&(!move||i===2)
        reveal(mark,show?ramp(t,appear,appear+.055)*(move?.73:.481):0)
      }
      const y=a.carved?.137:a.puppet?.241:.209
      const z=a.carved?.306:a.puppet?.326:a.style==='modern'?.279:.256
      const show=take?ramp(t,.438,.538)*visible:0
      if(a.portrait)wear(prints[3],a.print,.201,.554,.318,show*3.37,-.111,0,-.342)
      else wear(prints[3],a.head,.012,y,z,show*.86,-.214,0,-.342)
    }
  },
}

export const rooks:Section={dog,stork,paint}
