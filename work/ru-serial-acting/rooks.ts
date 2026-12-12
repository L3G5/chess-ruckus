import { Vector3 } from 'three'
import { accent, arc, beat, blink, phase, ramp, wave } from '../choreography/motion'
import { gold, make, reveal, sides } from '../props/frame'
import { amber, assembly, cherry, coal, ivory, sky, teal, walnut } from '../ru-props/helpers'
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
    p.headYaw=-.439*grand-.527*guard+follow*.652
    p.headRoll=-.278*guard+.119*follow+(last?.184:0)
    p.face=move?'smile':take?'angry':setup?'smug':bark>.34?'shock':'neutral'
    arm(p,-1,-.218,.419+.069*grand+.067*bark,.168,-.437,'fist')
    arm(p,1,.243-.128*guard,.391+.103*fetch+.147*bark+.211*(last?1:0),.163+.114*guard,
      -.453-bark*.361,last?'point':take?'fist':'open')
    blink(p,accent(t,.536,.579,.625))
  },
  build(root){
    // The sign is readable without lettering in either language.
    const sign=make(root,m=>{
      m.block('#845346',[0,-.043,-.017],[.038,.303,.038],.008)
      m.block('#6b231b',[0,.112,0],[.231,.231,.031],.018,[0,0,.785])
      m.block(amber,[0,.112,.018],[.205,.205,.013],.011,[0,0,.785])
      m.ball(walnut,[0,.116,.033],[.076,.068,.021])
      for(const s of sides){
        m.ball(coal,[.062*s,.151,.044],[.031,.029,.017])
        m.ball(ivory,[.028*s,.126,.053],[.023,.017,.005],[0,0,s*.49])
        m.ball(coal,[.027*s,.123,.06],.01)
        m.ball(ivory,[.023*s,.082,.054],[.034,.023,.012])
      }
      m.ball(coal,[0,.093,.068],[.023,.019,.011])
      m.ball(cherry,[0,.061,.053],[.016,.025,.008])
    })
    const ball=make(root,m=>{
      m.ball('#f85b30',[0,0,0],.094)
      m.ring(ivory,[0,0,0],.093,.012,[0,.246,.18])
      m.ring(sky,[0,0,0],.091,.013)
    })
    return (a,{t,visible,move,take})=>{
      sign.position.copy(a.left)
      sign.position.x-=.102
      sign.position.y-=.022
      sign.position.z+=.113
      sign.rotation.set(-.146-.52*a.tilt,.184,-.119+.061*wave(t,2.035))
      reveal(sign,visible)
      const roll=phase(t,.221,.702)
      if(take){
        ball.position.copy(a.right)
        ball.position.z+=.072
        ball.position.y+=.046
      }else ball.position.set(.376-.297*roll,.108+.184*arc(roll)+.069*arc(t,.702,.834),.374)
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
    p.headYaw=setup?.217:middle?.579*search:move?-.597*track:.512*track
    p.headRoll=.091*fly+(take?.194:0)
    p.roll=-.104*search+.092*fly
    p.stretch=1+.052*Math.abs(fly)+.057*plead-.117*(take?1:0)
    p.lift=.073*Math.abs(fly)
    p.face=setup?'smug':middle?'smile':move?'scared':take?'shock':'oops'
    arm(p,-1,-.253-.044*fly,.429+.129*plead-.113*fly,.149,.519)
    arm(p,1,.246,.619+.141*fly+.068*search,.125,-.34,setup||take?'point':'open')
    blink(p,accent(t,.537,.583,.634))
  },
  build(root){
    const nest=make(root,m=>{
      m.lathe(walnut,[[0,.001],[.133,0],[.182,.058],[.164,.081],[.146,.046],[0,.014]])
      for(let i=0;i<6;i++)m.ring(i%2?'#b27745':'#d79548',[0,.014+i*.009,0],.143+i*.006,.013,[1.5,i,0],16)
      for(const s of sides)m.ball(ivory,[.044*s,.07,0],[.042,.056,.041],[0,0,-s*.27])
    },'wood')
    const bird=assembly(root,'Missed delivery')
    make(bird,m=>{
      m.ball(ivory,[-.032,.012,0],[.081,.056,.057])
      m.tube(ivory,[[.019,.01,0],[.08,.064,0],[.086,.126,0]],.027)
      m.ball(ivory,[.092,.127,0],.043)
      m.drum('#e77425',[.17,.124,0],.022,.002,.115,[0,0,1.571])
      for(const s of sides){
        m.ball(coal,[.112,.142,.037*s],.009)
        m.tube('#d15c2a',[[-.042,-.009,.021*s],[-.096,-.044,.021*s],[-.158,-.051,.029*s]],.008)
      }
    })
    const wings=sides.map(s=>make(bird,m=>{
      m.ball(ivory,[-.043,.073,.046*s],[.051,.091,.027],[0,0,.414])
      for(let i=0;i<3;i++)m.ball(coal,[-.06-i*.023,.135-i*.017,.047*s],[.026,.046,.021],[0,0,.446])
    }))
    const bundle=make(bird,m=>{
      m.tube(sky,[[.207,.124,0],[.214,.068,0],[.202,.023,0]],.011)
      m.ball('#5bb5df',[.207,-.032,0],[.089,.071,.067])
      m.ball(ivory,[.209,-.021,.049],[.041,.036,.013])
      m.ball('#f6b66f',[.21,-.02,.061],[.028,.027,.011])
      for(const s of sides)m.ball(coal,[.21+.012*s,-.017,.073],.005)
    })
    const roof=new Vector3()
    return (a,{t,visible,setup,middle,move})=>{
      const h=a.carved?.198:a.puppet?.301:.277
      wear(nest,a.head,0,h,.087,visible*1.09,.235)
      roof.set(0,h+.126,.087).applyMatrix4(a.head)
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
    const stroke=setup?beat(t,.211,.37,.409,.492):0
    const flush=middle?.122*wave(t,1.581):0
    const victory=take?splat:0
    p.roll=last?.116*wave(t,1.487):-.064*stroke
    p.headYaw=setup?-.417*wave(t,1.48):middle?.42*wave(t,1.52):take?.391:move?.513*splat:-.245
    p.headPitch=.162+flush-.56*victory
    p.stretch=1+.073*stroke+.156*victory+(move?.147*accent(t,.476,.598,.812):last?-.115:0)
    p.face=setup?'angry':middle?'oops':move?(t<.531?'smug':'shock'):take?'smile':'neutral'
    arm(p,-1,-.177,.346,.206,-.68,'open')
    arm(p,1,.316-.24*touch-.147*stroke,.388+.122*splat-.121*touch+.203*victory+.093*stroke,.187+.143*touch+.081*stroke,
      -.323-.61*stroke,move?'open':take?'point':'fist')
    blink(p,accent(t,.473,.527,.558))
  },
  build(root){
    const door=assembly(root,'Wet paint')
    make(door,m=>{
      m.block(walnut,[0,0,0],[.337,.293,.036],.013)
      for(let i=-2;i<=2;i++)m.block(i%2?teal:'#1b9c82',[i*.066,0,.021],[.067,.293,.021],.005)
      m.block('#67c7b8',[0,.139,.024],[.362,.028,.027],.004)
      m.ball(gold,[-.114,-.019,.045],.019)
    })
    const brush=make(root,m=>{
      m.block('#d78328',[0,0,0],[.039,.184,.035],.015)
      m.block('#26616d',[0,.108,0],[.129,.078,.047],.006)
      m.block(ivory,[0,.177,0],[.123,.071,.034],.004)
      m.block(teal,[0,.206,0],[.127,.029,.039],.003)
      m.ball(teal,[.024,.191,.022],[.022,.027,.009])
      m.block(gold,[0,.094,.026],[.117,.012,.009],.003)
    })
    const prints=[door,door,door,root].map((on,i)=>make(on,m=>{
      const color=i===3?teal:i===1?'#f89b38':'#ffe690'
      m.ball(color,[0,0,0],[.058,.055,.012])
      for(let j=-1;j<=1;j++)m.ball(color,[.044*j,.068-.013*Math.abs(j),0],
        [.018,.029,.012],[0,0,-j*.21])
      m.ball(color,[.062,.003,0],[.016,.03,.012],[0,0,-.548])
    }))
    return (a,{t,visible,setup,middle,move,take,last})=>{
      const stroke=beat(t,.211,.37,.409,.492)
      brush.position.copy(a.right)
      brush.position.z+=.047
      brush.rotation.z=.074+(setup?1.808*stroke:0)
      reveal(brush,move||take?0:visible)
      door.position.copy(a.left)
      door.position.x+=.093
      door.position.z+=.113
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
      const y=a.carved?.08:a.puppet?.221:.18
      const z=a.carved?.285:a.puppet?.301:a.style==='modern'?.247:.208
      wear(prints[3],a.head,.012,y,z,take?ramp(t,.438,.538)*visible*.92:0,-.214,0,-.342)
    }
  },
}

export const rooks:Section={dog,stork,paint}
