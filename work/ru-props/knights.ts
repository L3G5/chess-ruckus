import { Euler, Vector3 } from 'three'
import { halfPi, tau } from '../../src/art/sculpt'
import { accent, arc, beat, opposite, phase, ramp, wave } from '../choreography/motion'
import { gold, make, reveal, sides, type Builder, type PropFrame, type Props } from '../props/frame'
import { along, amber, assembly, atGrip, cherry, coal, ivory, mint, shaft, sizeOf, teal, walnut } from './helpers'

function panAngle(c: PropFrame, rot: Euler) {
  const toss = accent(c.t, .227, .34, .441)
  const peek = ramp(c.t, .524, .659)
  return rot.set(-.322*toss - .383*peek - c.pitch, c.s*(.325+.208*peek), -c.roll, 'YXZ')
}

const pan: Builder = root => {
  const skillet = make(root,m=>{
    m.drum('#81321e',[0,0,.068],.026,.03,.308,[halfPi,0,0])
    m.drum(gold,[0,0,.131],.03,.03,.026,[halfPi,0,0])
    m.drum('#4c4b59',[0,0,.169],.019,.021,.095,[halfPi,0,0])
    m.lathe('#363849',[[0,-.034],[.15,-.034],[.185,-.018],[.207,.037],[.206,.052],
      [.193,.052],[.164,-.006],[0,-.006]],[0,0,.36])
    m.ring('#a64829',[0,-.027,.36],.156,.012)
    m.ring('#cfddf3',[0,.048,.36],.198,.009)
  },'metal')
  return c=>{
    atGrip(c,skillet.position)
    panAngle(c,skillet.rotation)
    reveal(skillet,beat(c.t,.111,.189,.701,.809))
  }
}

const plate: Builder = root => {
  const dish=make(root,m=>{
    m.lathe(ivory,[[0,-.035],[.097,-.033],[.194,.011],[.211,.029],[.199,.038],[.136,.008],[0,.002]])
    m.ring('#3787dc',[0,.033,0],.189,.009)
    m.ring('#3787dc',[0,.016,0],.151,.004)
  })
  return c=>{
    dish.position.copy(c.between(0,0))
    dish.position.y+=.064
    dish.position.z+=.077
    dish.rotation.x=-c.pitch
    reveal(dish,beat(c.t,.253,.351,.598,.688))
  }
}

const pancake: NonNullable<Props['shared']> = root => {
  const blin=make(root,m=>{
    m.lathe('#c76419',[[0,-.016],[.159,-.018],[.184,-.016],[.186,.008],[.145,.012],[0,.011]])
    m.ring('#ffc456',[0,0,0],.177,.014)
    m.ball('#eda441',[0,.01,0],[.165,.019,.165])
    for(let i=0;i<12;i++) {
      const a=i*tau/12
      m.ball('#b35612',[.113*Math.sin(a),.022,.113*Math.cos(a)],[.016,.004,.013])
    }
    m.ball('#ad440e',[.01,.024,0],[.096,.009,.086])
    m.block('#fff082',[.006,.044,-.019],[.083,.028,.077],.009,[0,-.443,0])
  })
  const pan = new Euler(), start = new Vector3(), end = new Vector3(), drift = new Vector3()
  return (a,b)=>{
    const t=a.t, flight=phase(t,.34,.503)
    atGrip(a,start)
    blin.position.set(0,.022,.36).applyEuler(panAngle(a,pan)).add(start).applyMatrix4(a.root.matrix)
    end.set(0,b.human?.257:b.plush?.243:.176,0).applyMatrix4(b.root.matrix)
    end.sub(b.foot).add(b.head)
    blin.position.lerp(end,flight)
    drift.subVectors(b.foot,a.foot).setY(0).normalize()
    blin.position.addScaledVector(drift,.21*arc(t,.341,.502))
    blin.position.y+=.639*arc(t,.34,.503)
    blin.rotation.set((pan.x+a.pitch)*(1-flight)+tau*flight, .18*a.s, b.roll*flight)
    const splat=accent(t,.462,.51,.566)
    const size=beat(t,.131,.202,.657,.714)*((1-flight)+flight*sizeOf(b))
    reveal(blin,size*(1+.269*splat))
    blin.scale.y*=1-.573*splat
  }
}

const spoons: Builder = root => {
  const pair=sides.map(s=>make(root,m=>{
    m.drum('#e29229',[0,.049,0],.023,.016,.334)
    m.drum(cherry,[0,-.072,0],.021,.021,.093)
    m.ring(coal,[0,.123,0],.022,.007)
    m.ring(cherry,[0,.145,0],.022,.008)
    m.ball('#cc5c16',[0,.248,0],[.076,.109,.041])
    m.ball(cherry,[0,.254,.019],[.067,.094,.031])
    for(let j=0;j<5;j++) {
      const a=tau*j/5
      m.ball(amber,[.031*Math.sin(a),.254+.031*Math.cos(a),.046*s],[.014,.019,.009])
    }
    m.ball(coal,[0,.254,.051*s],.012)
  },'wood'))
  return c=>{
    const t=c.t
    const click=accent(t,.22,.316,.391)+accent(t,.407,.49,.552)+accent(t,.64,.735,.832)
    for(const [i,s] of sides.entries()) {
      const spoon=pair[i]
      c.grip(spoon,s)
      spoon.position.z+=.025
      const contact=Math.asin(Math.min(.84,Math.max(-.44,(Math.abs(spoon.position.x)-.074)/.248)))
      spoon.rotation.set(.283,-s*.219,s*((1-click)*-.454+click*contact))
      reveal(spoon,beat(t,.135,.212,.768,.842))
    }
  }
}

const birch: Builder = root => {
  const whisk=make(root,m=>{
    for (let i=0;i<9;i++) {
      const x=.145*wave(i,.341)
      const z=.104*wave(i,.223)
      const y=.408+.103*wave(i,.293)
      m.tube(walnut,[[x*.13,-.079,z*.13],[x*.143,.126,z*.134],[x,y,z]],.008,5,4)
      for (let j=0;j<3;j++) {
        const a=i*2.44+j*1.537
        const u=.51+.203*j
        const xx=x*u+.068*Math.cos(a),zz=z*u+.046*Math.sin(a)
        m.ball(['#57ac18','#258032','#94bc23'][(i+j)%3],[xx,y*u,zz],
          [.059,.109,.036],[.438*Math.sin(a),a,-.624*Math.cos(a)])
        m.ball(mint,[xx,y*u+.066,zz],[.023,.057,.024])
      }
    }
    m.drum('#bc7131',[0,.033,0],.043,.035,.236)
    for(const y of [-.051,-.023,.101,.128])m.ring('#fff3a1',[0,y,0],.041,.008)
  },'matte')
  return c=>{
    const {t,s}=c
    const swish=accent(t,.217,.333,.413)+accent(t,.414,.495,.578)
    const sniff=ramp(t,.567,.683)
    c.grip(whisk,s)
    whisk.rotation.set(.365+1.487*swish,.17*s,s*(-.449+.949*sniff))
    reveal(whisk,beat(t,.113,.184,.758,.851))
  }
}

const tea: Builder = root => {
  const glass=assembly(root,'Tea in a railway glass holder')
  make(glass,m=>{
    m.drum('#95aac9',[0,.026,0],.107,.086,.213)
    m.drum('#784222',[0,.137,0],.105,.108,.067)
    m.ring('#e3f2f5',[0,.171,0],.104,.009)
    m.drum('#bc5b13',[0,.17,0],.099,.099,.005)
    m.drum('#f6e93c',[.019,.174,.021],.053,.053,.006,[0,.359,0],12)
    m.drum('#fefb96',[.019,.178,.021],.042,.042,.005,[0,.359,0],12)
    for(const y of [-.081,-.053,.085,.102])m.ring('#fdd378',[0,y,0],y<0?.096:.109,.009)
    m.tube('#667aa4',[[-.095,.084,0],[-.169,.089,0],[-.189,.053,0],[-.172,-.032,0],[-.095,-.052,0]],.019)
    for(let i=0;i<8;i++){
      const a=tau*i/8
      m.ball('#37508b',[.097*Math.sin(a),.015,.097*Math.cos(a)],[.03,.048,.025],[0,a,0])
      m.ball(gold,[.118*Math.sin(a),.015,.118*Math.cos(a)],.017)
    }
  },'metal')
  const spoon = make(root,m=>{
    m.drum('#cde3e6',[0,0,0],.012,.011,1)
    m.ball('#efebe5',[0,.47,0],[.021,.098,.023])
  },'metal')
  const start=new Vector3(),end=new Vector3(),direction=new Vector3()
  return c=>{
    const {s,t}=c
    const visible=beat(t,.164,.241,.743,.84)
    const spin=tau*(3*phase(t,.212,.584)+phase(t,.639,.792))
    glass.position.copy(c.palm(opposite(s)))
    glass.position.x+=s*.097
    glass.position.z+=.068
    glass.rotation.y=s>0?0:Math.PI
    start.copy(glass.position)
    start.x+=.051*Math.sin(spin)
    start.y+=.128
    start.z+=.051*Math.cos(spin)
    atGrip(c,end)
    end.y+=.068
    reveal(glass,visible)
    shaft(spoon,start,end,direction,visible)
  }
}

const concertina: Builder = root => {
  const box=assembly(root,'Concertina')
  const bellows=make(box,m=>{
    m.block(coal,[0,0,0],[1,.202,.133],.019)
    for(let i=0;i<10;i++) {
      const x=(i-4.5)/10
      m.block(i%2?'#791c39':cherry,[x,0,0],[.066,.239,.16],.021)
      m.block('#edb368',[x,0,.081],[.031,.212,.012],.005)
    }
  })
  const ends=sides.map(s=>make(box,m=>{
    m.block(teal,[0,0,0],[.139,.306,.209],.026)
    for(const y of [-.126,.126])m.block(gold,[0,y,0],[.149,.026,.22],.012)
    m.block(coal,[-s*.008,0,.106],[.099,.221,.019],.008)
    if(s===1){
      for(let i=-3;i<=3;i++){
        m.block(ivory,[0,i*.029,.122],[.092,.025,.022],.004)
        if(i%3!==1)m.block(coal,[-.023,i*.029+.014,.135],[.042,.011,.013],.003)
      }
    }else{
      for(let i=0;i<8;i++)m.ball(gold,[i%2?.028:-.016,(Math.floor(i/2)-1.5)*.056,.123],.016)
    }
  }))
  const span=new Vector3()
  return c=>{
    span.copy(c.palm(1)).sub(c.palm(-1))
    const width=Math.max(.264,span.length())
    box.position.copy(c.between(0,0))
    box.position.z+=.069
    box.quaternion.setFromUnitVectors(along,span.normalize())
    bellows.scale.x=width-.121
    for(const [i,s] of sides.entries()) ends[i].position.x=s*(width/2-.018)
    reveal(box,beat(c.t,.131,.221,.768,.868))
  }
}

export const knights: Record<string,Props> = {
  np:{lead:pan,partner:plate,shared:pancake}, nn:{lead:spoons}, nb:{lead:birch},
  nr:{lead:tea}, nq:{lead:concertina},
}
