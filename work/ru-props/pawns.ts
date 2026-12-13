import { Matrix4, Quaternion, Vector3 } from 'three'
import { halfPi, tau, type Clay } from '../../src/art/sculpt'
import { accent, arc, beat, phase, ramp, wave } from '../choreography/motion'
import { gold, make, reveal, sides, type Builder, type Props } from '../props/frame'
import { amber, assembly, atGrip, betweenHands, cherry, coal, ivory, mint, onHead, sizeOf, sky, up, walnut } from './helpers'

const hat: Builder = root => {
  const cap = assembly(root, 'Earflap hat')
  const fleece = '#f6cf8f'
  make(cap, m => {
    m.lathe('#b92636', [[0,.013],[.308,.014],[.343,.08],[.34,.304],[.314,.358],[.26,.39],[0,.398]])
    m.ring('#5d1920',[0,.167,0],.337,.013)
    m.ring('#ffc445',[0,.208,0],.342,.008)
    for (let i=0; i<4; ++i) {
      const theta=i*tau/4
      m.tube('#801e2d',[[0,.397,0],[.264*Math.sin(theta),.394,.264*Math.cos(theta)],
        [.34*Math.sin(theta),.293,.34*Math.cos(theta)]],.007)
    }
    m.lathe(fleece, [[0,0],[.345,0],[.39,.053],[.376,.126],[.359,.15],[.329,.147]])
    for (let i=0;i<29;++i) {
      const a = tau*i/29
      m.ball(i%2?fleece:'#e9bc7b',[.352*Math.sin(a),.076,.352*Math.cos(a)],[.052,.071,.059])
    }
    m.block(fleece,[0,.149,.347],[.447,.257,.109],.045)
    m.ball(cherry,[0,.159,.402],[.083,.079,.026])
    for (let i=0;i<3;i++) m.block(ivory,[0,.159,.429],[.108,.012,.007],.005,[0,0,i*tau/6])
  }, 'matte')
  const flaps = sides.map(s => make(cap, m => {
    m.block('#9e2433',[0,-.129,0],[.091,.291,.213],.042)
    m.block(fleece,[s*.039,-.139,0],[.061,.253,.192],.029)
    for(let i=-1;i<=1;i++) m.ball(fleece,[s*.038,-.234,i*.067],[.038,.056,.045])
    m.tube('#6e2f1d',[[0,-.25,0],[s*.016,-.302,0],[0,-.367,.012]],.013)
    m.ball('#d43a31',[0,-.367,.012],.046)
  }, 'matte'))
  return (c, actor) => {
    const down = ramp(c.t,.405,.503)
    const jiggle = wave(phase(c.t,.45,.716),1.55)
    const height = (c.human?.126:.169) - (c.plush?.235:.194)*down
    onHead(cap,actor,height)
    const size = c.human ? .919 : 1
    reveal(cap,size * ramp(c.t,.213,.307))
    cap.scale.y *= c.style === 'modern' ? 1.06 : 1.283
    for (const [i,s] of sides.entries()) {
      const flap = flaps[i]
      flap.position.set(.333*s,.071,.015)
      flap.rotation.z = s*(.196+.197*accent(c.t,.389,.49,.594)) + .332*jiggle
    }
  }
}

const fly: Builder = root => {
  const bug = assembly(root, 'Fly')
  make(bug,m=>{
    m.ball(coal,[0,0,0],[.045,.04,.064])
    m.ball('#254750',[0,.01,.051],.04)
    for (const s of sides) {
      m.ball('#fb5253',[s*.023,.018,.073],.023)
      m.ball(ivory,[s*.024,.03,.084],.008)
    }
  })
  const wings = sides.map(s => make(bug,m=>m.ball(sky,[s*.048,.023,-.015],[.069,.014,.038],[0,s*.435,0])))
  return c=>{
    const buzz=phase(c.t,.214,.636)
    const away=ramp(c.t,.479,.675)
    bug.position.copy(c.palm(c.s))
    bug.position.y+=.116+.026*wave(buzz,3.5)+.317*away
    bug.position.x+=c.s*(.036*wave(buzz,2.7)+.194*away)
    bug.rotation.y=.672*wave(buzz,2.71)
    wings[0].rotation.z=-(wings[1].rotation.z=.584*wave(buzz,13))
    reveal(bug,beat(c.t,.174,.241,.553,.677))
  }
}

const broom: Builder = root => {
  const brush = make(root,m=>{
    m.drum(walnut,[0,-.013,0],.019,.027,.289)
    m.ring(amber,[0,.109,0],.021,.007)
    m.ball('#b85a22',[0,.132,0],.025)
    for (let j=-6; j<=6; ++j) {
      const x=j/6
      m.tube(['#dc983b','#9f561f','#efbf52'][(j+6)%3],
        [[.019*x,-.131,0],[.036*x,-.241,.007],[.137*x,-.412,.033*x*x]],.014,6,5)
    }
    for (let j=0; j<14; ++j) {
      const x=Math.sin(tau*j/14), z=Math.cos(tau*j/14)
      m.tube(j%2?'#e19738':'#97421a',[[.017*x,-.149,.017*z],[.039*x,-.237,.035*z],
        [.134*x,-.409,.082*z]],.016,5,5)
    }
    m.drum('#b87627',[0,-.199,0],.022,.049,.122)
    for(let i=0;i<3;i++) m.ring(i===1?gold:cherry,[0,-.17-i*.028,0],.033+.004*i,.012)
  },'wood')
  const floor = new Vector3(), inverse = new Matrix4()
  return c=>{
    const sweep=.76*accent(c.t,.223,.318,.392)+accent(c.t,.39,.488,.585)
    atGrip(c,brush.position)
    // Solve the bristle contact against the actual floor, including hop height.
    floor.copy(brush.position)
    floor.z+=.195+.085*sweep
    floor.x+=c.s*(.121-.228*sweep)
    floor.applyMatrix4(c.root.matrix)
    floor.y=c.floor+.087
    floor.applyMatrix4(inverse.copy(c.root.matrix).invert())
    floor.subVectors(brush.position, floor)
    const length=floor.length()
    brush.quaternion.setFromUnitVectors(up,floor.normalize())
    reveal(brush,beat(c.t,.105,.181,.568,.669))
    brush.scale.y*=length/.412
  }
}

function squash(m: Clay, pale: boolean) {
  const shade = pale?'#a5c83c':'#1d7a37', stripe = pale?'#f4ec72':mint
  const profile: [number,number][] = [[0,-.323],[.077,-.313],[.114,-.257],[.129,-.188],
    [.114,.045],[.103,.198],[.077,.278],[.04,.322],[0,.33]]
  m.lathe(shade,profile,[0,0,0],[0,0,-halfPi],24)
  for (let i=0;i<9;++i) {
    const a=tau*i/9
    m.tube(i%2?stripe:'#75ae38',profile.slice(1,-1).map(([r,x])=>[x,r*Math.sin(a),r*Math.cos(a)]),.009,5,9)
  }
  m.tube('#547613',[[.299,0,0],[.354,.016,0],[.376,.07,0]],.029)
  m.ball('#a9cb30',[.332,.068,0],[.075,.021,.042],[0,0,-.48])
  m.ball(amber,[-.321,0,0],[.018,.029,.029])
  m.ring('#56850f',[.306,0,0],.05,.009,[0,0,halfPi])
}

const firstSquash: NonNullable<Props['shared']> = root => {
  const fruit = make(root, m=>squash(m,false))
  const end = new Vector3(), rotate = new Matrix4(), orientation = new Quaternion()
  // The palms point toward each other. The stem stays at the same end throughout.
  const reverse = new Quaternion().setFromAxisAngle(up,Math.PI)
  return (a,b)=>{
    const t=a.t, take=ramp(t,.418,.495)
    betweenHands(a,fruit.position,.07,.071)
    betweenHands(b,end,.078,.069)
    fruit.position.lerp(end,take)
    // Keep the short toss below the queen's chin as she bends to catch it.
    fruit.position.y+=.09*arc(t,.416,.496)
    fruit.quaternion.setFromRotationMatrix(rotate.extractRotation(a.root.matrix))
    orientation.setFromRotationMatrix(rotate.extractRotation(b.root.matrix)).multiply(reverse)
    fruit.quaternion.slerp(orientation,take)
    reveal(fruit,ramp(t,.119,.206)*(1-take+take*sizeOf(b)))
  }
}

const another: Builder = root => {
  const second = make(root, m=>squash(m,true))
  return c=>{
    second.position.copy(c.between(0,0))
    second.position.y+=.061+.054*arc(c.t,.564,.704)
    second.position.z+=.064
    second.rotation.z=.187*c.s
    reveal(second,1.06*beat(c.t,.563,.64,.802,.895))
  }
}

export const pawns: Record<string,Props> = {
  pn:{partner:hat}, pb:{lead:fly}, pr:{lead:broom}, pq:{lead:another,shared:firstSquash},
}
