import {direction,fingers,spill} from './spill'
import {Group,Vector3} from 'three'
import {accent,arc,beat,phase,ramp,TAU} from '../choreography/motion'
import {gold,make,reveal,sides,type Builder,type Props} from '../props/frame'
import {lift,open,first,second,full,toss,clink,crush,check} from './index'

const felt='#282044',hem='#564677',band='#f32148',ruby='#b30d32'
const blue='#087fc9',pool='#0bbbec',crestBlue='#61eeff',white='#f5ffff'

// A concertina top hat. The lower ring stays between the fists while
// the crown folds into it. The brim and the red bow keep their thickness.
function operaHat(root:Group){
  const bottom=make(root,m=>{
    m.drum(felt,[0,0,0],.348,.374,.05,undefined,32)
    m.ring(hem,[0,-.021,0],.353,.021,undefined,32)
    m.ring(gold,[0,.015,0],.345,.012,undefined,32)
    for(const s of sides){
      m.tube(gold,[[s*.321,0,.095],[s*.446,-.074,.06],[s*.454,-.074,-.042],[s*.321,0,-.095]],.021)
    }
  })
  bottom.name='Opera hat'
  const crown=make(root,m=>{
    m.lathe(felt,[[.32,0],[.352,.013],[.348,.034],[.325,.182],[.319,.368],
      [.287,.368],[.288,.163],[.307,.018],[.289,0]],undefined,undefined,36)
    m.lathe(hem,[[.336,.11],[.34,.117],[.338,.13],[.332,.136]],undefined,undefined,36)
    m.lathe(band,[[.325,.214],[.33,.224],[.328,.35],[.318,.361]],undefined,undefined,36)
    for(const h of [.226,.32])m.ring(gold,[0,h,0],.328,.009,undefined,36)
    for(const s of sides){
      m.ball(ruby,[s*.091,.278,.322],[.099,.079,.041],[0,s*.274,s*.139])
      m.ball(band,[s*.108,.282,.343],[.067,.079,.032],[0,s*.31,s*.156])
    }
    m.ball(gold,[0,.277,.351],[.065,.067,.037])
  })
  crown.name='Folding crown'
  const brim=make(root,m=>{
    m.lathe(felt,[[.292,-.03],[.457,-.023],[.522,-.006],[.537,.024],
      [.525,.038],[.448,.018],[.303,.017],[.289,0],[.292,-.03]],undefined,undefined,36)
    m.ring(hem,[0,.016,0],.524,.019,undefined,36)
    m.ring(gold,[0,.027,0],.52,.01,undefined,36)
    m.ring(hem,[0,.008,0],.305,.016,undefined,32)
  })
  brim.name='Upturned brim'
  const water=make(root,m=>{
    m.ball(pool,[0,0,0],[.302,.071,.302])
    m.ring(crestBlue,[0,.026,0],.25,.032)
    for(let i=0;i<7;i++){
      const a=i*TAU/7
      m.ball(i%2?white:crestBlue,[.223*Math.sin(a),.041,.223*Math.cos(a)],.017+.01*(i%3))
    }
  })
  water.name='Full to the brim'
  return {brim,crown,water}
}

function ice(root:Group,name:string){
  const cube=make(root,m=>{
    m.block('#50d6ff',[0,0,0],[.497,.497,.497],.067)
    m.block('#b5f5ff',[0,.218,0],[.458,.068,.458],.051)
    for(const s of sides){
      for(const [x,z] of [[s,0],[0,s]]){
        m.block('#178ee6',[x*.223,-.194,z*.223],[x?.064:.431,.059,z?.064:.431],.032)
        for(const move of [-.059,.064]){
          m.block(white,[x*.249+z*move,.059+move*.66,z*.249+x*move],
            [x?.009:move>0?.185:.105,.033,z?.009:move>0?.185:.105],.007,[-x*.801,0,z*.801])
        }
        m.ball('#95faff',[x*.242-z*.079,-.104,z*.242-x*.079],.031)
      }
    }
  })
  cube.name=name
  return cube
}

// The knight tests the other ear after landing. One small cube left.
const refill:Builder=root=>{
  const chip=ice(root,'One for the road')
  const start=new Vector3()
  return c=>{
    const {t,s}=c
    const u=phase(t,.762,check)
    const size=beat(t,.762,.798,.894,.949)
    reveal(chip,.471*size)
    start.set(s*(c.plush?.438:c.human?.369:.474),.963,c.style==='court'?.221:-.102)
    chip.position.copy(c.palm(s,.019,.037))
    chip.position.y+=.032+.117*size+.056*arc(t,check,.892)
    chip.position.lerp(start,1-u*u)
    chip.position.x+=s*.067*arc(u)
    chip.rotation.set(.215*(1-u),s*(.43+.966*u),s*(.419*(1-u)-.15*arc(t,check,.892)))
  }
}

export const splashZoneProps:Props={lead:refill,shared:root=>{
  const hat=new Group()
  root.add(hat)
  const {brim,crown,water}=operaHat(hat)
  const cube=ice(root,'One ice cube')
  const splash=spill(hat)
  const drops=Array.from({length:fingers},(_,i)=>{
    const bead=make(root,m=>{
      m.ball(i%2?pool:blue,[0,0,0],[.058,.112,.058])
      m.ball(crestBlue,[.016,.013,.018],[.044,.087,.038])
      m.ball(white,[.021,.042,.048],[.014,.038,.014])
    })
    bead.name='Mane spray'
    return bead
  })
  const from=new Vector3(),to=new Vector3(),dir=new Vector3(),up=new Vector3(0,1,0),along=new Vector3()
  return (a,b)=>{
    const t=a.t
    const emerge=ramp(t,lift-.023,lift+.018)
    const pop=ramp(t,lift+.008,open)+.121*accent(t,.215,open,.295)
    const slam=ramp(t,clink,crush)
    const spring=accent(t,crush,.63,.683)
    const height=.093+.907*pop-.898*slam+.245*spring
    const scale=emerge*Math.cbrt(b.root.matrix.determinant())
    reveal(hat,scale)
    hat.position.copy(b.between(0,0)).applyMatrix4(b.root.matrix)
    hat.position.y+=.092*scale
    const m=b.root.matrix.elements
    hat.rotation.y=Math.atan2(m[8],m[10])
    crown.scale.y=height
    brim.position.y=.042+.357*height
    const fill=ramp(t,.333,full)*(1-ramp(t,clink,crush))
    reveal(water,beat(t,.314,.343,clink,crush))
    water.position.y=brim.position.y-(.201-.225*fill)*(1-slam)
    splash(t,brim.position.y)
    dir.copy(hat.position).sub(a.foot)
    dir.y=0
    dir.normalize()
    from.set(a.foot.x,a.foot.y+(a.plush?1.242:1.144),a.foot.z)
    to.copy(hat.position)
    to.y+=brim.position.y*scale
    for(const [i,drop] of drops.entries()){
      if(t>=clink){
        const u=phase(t,.571+i%3*.004,.643+i%3*.006)
        const theta=direction(i)+hat.rotation.y
        const radius=.343+.464*u
        drop.position.set(Math.sin(theta)*radius+to.x,to.y+.827*arc(u)+.099*(i%3)-.103*u*u,Math.cos(theta)*radius+to.z)
        reveal(drop,1.098*beat(u,0,.22,.74,1))
        along.set(Math.sin(theta),3-6.11*u,Math.cos(theta))
        drop.quaternion.setFromUnitVectors(up,along.normalize())
        continue
      }
      const j=i%5,start=(i<5?first:second)-.031+.013*j
      const u=phase(t,start,start+.096)
      const size=beat(u,0,.145,.783,1)*(1.193+.159*(j%3))
      reveal(drop,size)
      const theta=i*2.404,spread=.038+.124*arc(u)
      const range=.102+.866*u
      drop.position.lerpVectors(from,to,range)
      drop.position.y+=(.188+.039*(i%3))*arc(u)
      drop.position.x+=dir.z*Math.cos(theta)*spread
      drop.position.z-=dir.x*Math.cos(theta)*spread
      along.copy(dir)
      along.y=.344-1.81*u
      drop.quaternion.setFromUnitVectors(up,along.normalize())
    }
    const u=phase(t,toss-.023,clink)
    const angle=TAU*.381*u
    reveal(cube,beat(t,toss-.023,toss+.013,crush,.671)*scale)
    cube.position.lerpVectors(from,to,.164+.836*u)
    cube.position.y+=.287*u*cube.scale.y+.301*arc(u)+.318*(1-u)**2+.097*spring
    cube.rotation.set(.443*Math.sin(Math.PI*u)+.062,angle,.833*(1-u)-.162*spring)
  }
}}
