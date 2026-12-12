import { ExtrudeGeometry, Shape, Vector3 } from 'three'
import { tau, type Clay } from '../../src/art/sculpt'
import { accent, beat, ramp } from '../choreography/motion'
import { face, flat, gold, make, reveal, sides, type Builder, type Props } from '../props/frame'
import { amber, assembly, atGrip, cherry, coal, heading, house, ivory, mint, sizeOf, teal, walnut } from './helpers'

const ticket: Builder = root => {
  const tag=make(root,m=>{
    m.block('#f7cb64',[0,0,0],[.145,.196,.031],.013)
    m.ring('#a0601f',[0,.103,0],.039,.009,flat)
    for(const z of sides){
      m.ring('#a35b22',[0,0,.017*z],.047,.008,flat)
      m.block(cherry,[0,0,.021*z],[.035,.035,.009],.003,[0,0,.785])
    }
  },'metal')
  return c=>{
    atGrip(c,tag.position)
    tag.position.y+=.095
    tag.position.z+=.042
    tag.rotation.set(0,-c.s*.461,-c.s*.309)
    reveal(tag,beat(c.t,.143,.219,.417,.49))
  }
}

const coats: Builder = root => {
  const pile=assembly(root,'Cloakroom')
  const layers=[['#75174e','#e14f69'],['#175275','#49c1cf'],['#bc421b','#ff8e42']].map(([edge,wool],i)=>
    make(pile,m=>{
      const drop=i===1?-1:1
      m.block(edge,[0,0,0],[.587,.113,.278],.045)
      m.block(wool,[0,.037,0],[.602,.09,.289],.044)
      m.tube(wool,[[drop*.06,.044,.099],[drop*.207,.05,.104],[drop*.3,.034,.116],
        [drop*.311,-.056,.136],[drop*.279,-.12,.13]],.045)
      m.ball(ivory,[drop*.279,-.123,.133],[.061,.036,.052])
      for(const z of sides) {
        m.tube(edge,[[drop*-.189,.067,.118*z],[drop*-.205,.018,.14*z],[drop*-.167,-.044,.131*z]],.021)
        for(const x of [-.072,.028,.128])m.ball(gold,[x,.011,.146*z],.014)
      }
      for (const s of sides) {
        m.block(edge,[-.142,.092,.044*s],[.178,.033,.068],.015,[0,-.416*s,0])
        m.ball(gold,[.142,.087,.061*s],.014)
      }
      m.tube(edge,[[-.07,.085,0],[.097,.085,0],[.234,.081,0]],.006)
      for(let j=-3;j<=3;j++)m.ball(i===0?'#f2c68e':ivory,[-.223,.069,j*.034],[.061,.041,.035])
    },'matte'))
  return c=>{
    pile.position.copy(c.between(0,0))
    pile.position.z+=.049
    pile.position.y+=.094
    for(const [i,coat] of layers.entries()){
      const hit=[.286,.42,.51][i]
      const took=ramp(c.t,hit-.065,hit)
      coat.position.y=.131*i+.173*(1-took)-.034*accent(c.t,hit-.02,hit,hit+.061)
      coat.position.x=c.s*.044*(i-1)
      coat.rotation.set(.026, .17*c.s*(i-1), i===1?-.071:.047)
      reveal(coat,took)
    }
  }
}

const carousel: NonNullable<Props['shared']> = root => {
  const pole=make(root,m=>{
    m.drum(ivory,[0,.676,0],.029,.029,1.323)
    m.tube(cherry,Array.from({length:81},(_,i)=>[.028*Math.sin(i*tau/12),.037+i*.016,.028*Math.cos(i*tau/12)]),.012,5,92)
    m.drum(gold,[0,.033,0],.059,.096,.061)
    m.drum(amber,[0,1.32,0],.099,.123,.037)
    m.drum(cherry,[0,1.368,0],.027,.125,.087)
    m.ball(gold,[0,1.43,0],.041)
  })
  const pos=new Vector3()
  return (_,b)=>{
    const size=sizeOf(b)*ramp(b.t,.167,.275)
    atGrip(b,pos).applyMatrix4(b.root.matrix)
    pole.position.copy(pos)
    pole.position.y=b.floor
    reveal(pole,size)
  }
}

const booth: NonNullable<Props['shared']> = root => {
  const shell=make(root,m=>{
    const hood=new Shape()
    hood.moveTo(-.396,0)
    hood.lineTo(.396,0)
    hood.absellipse(0,0,.396,.304,0,Math.PI,false,0)
    hood.closePath()
    m.stamp(new ExtrudeGeometry(hood,{depth:.177,bevelEnabled:true,bevelSize:.013,bevelThickness:.012,bevelSegments:2}), '#77223f')
    m.block(walnut,[0,.025,.09],[.857,.062,.248],.021)
    m.block(gold,[0,.054,.195],[.807,.021,.026],.011)
    for(const r of [.345,.372])m.tube(gold,Array.from({length:13},(_,i)=>
      [r*Math.cos(i*Math.PI/12),.021+(r-.109)*Math.sin(i*Math.PI/12),.192]),.009,6,17)
    for(let i=-2;i<=2;i++){
      m.ball('#bd3348',[.048*i,.13,.192],[.033,.087,.017],[0,0,-.349*i])
    }
    m.ball(gold,[0,.092,.218],.032)
  })
  return (a,b)=>{
    shell.position.copy(b.foot)
    shell.position.y=b.floor+.013
    shell.rotation.y=house(a,b)
    shell.translateZ(.31)
    reveal(shell,beat(b.t,.138,.23,.646,.725))
  }
}

const clock: NonNullable<Props['shared']> = root => {
  const dial=assembly(root,'Cuckoo clock')
  make(dial,m=>{
    m.drum(walnut,[0,0,0],.177,.177,.056,face)
    m.drum(ivory,[0,0,.034],.151,.151,.028,face)
    m.ring(gold,[0,0,.044],.153,.014,flat)
    for(let i=0;i<12;i++){
      const a=tau*i/12
      m.block(coal,[.124*Math.sin(a),.124*Math.cos(a),.05],[.014,i%3===0?.034:.018,.005],.002,[0,0,-a])
    }
    m.ball(cherry,[0,0,.075],.024)
  })
  const hands=[.078,.104].map((len,i)=>make(dial,m=>{
    m.block(i?coal:'#a12625',[0,len/2,.061+.007*i],[.017,len,.008],.004)
  }))
  return (a,b)=>{
    const t=b.t, toward=house(a,b), delta=heading(b.root.matrix)-toward
    const yaw=toward+.426*Math.sin(delta)
    const size=sizeOf(b)
    dial.position.set(0,.318,0).applyMatrix4(b.root.matrix)
    dial.rotation.set(-.148,yaw,b.roll*.8,'YXZ')
    dial.translateZ(.257*size)
    hands[0].rotation.z=.981-.313*ramp(t,.27,.55)
    hands[1].rotation.z=-.079-1.1*ramp(t,.266,.347)-1.039*ramp(t,.413,.494)
    reveal(dial,size*ramp(t,.153,.229))
  }
}

/** Blossom on a curved wooden surface, angled around the vertical axis. */
function flower(m: Clay, a: number, y: number, radius: number, color: string) {
  const sn=Math.sin(a), cs=Math.cos(a)
  for(let j=0;j<5;j++) {
    const b=tau*j/5
    m.ball(color,[radius*sn+.047*Math.sin(b)*cs,y+.046*Math.cos(b),radius*cs-.047*Math.sin(b)*sn],
      [.027,.049,.014],[0,a,-b])
  }
  m.ball(amber,[(radius+.008)*sn,y,(radius+.008)*cs],[.034,.034,.021],[0,a,0])
}

const doll: NonNullable<Props['shared']> = root => {
  const wooden=assembly(root,'Painted doll')
  make(wooden,m=>{
    m.lathe(teal,[[0,.006],[.253,.006],[.321,.065],[.361,.156],[.371,.275],[.36,.302],
      [.318,.302],[.307,.248],[.251,.075],[0,.046]])
    m.ring(gold,[0,.277,0],.365,.016)
    m.ring('#103b4c',[0,.089,0],.327,.013)
    for(let i=0;i<10;i++){
      const a=tau*i/10
      flower(m,a,.18,.36,i%2?cherry:ivory)
      m.ball(mint,[.363*Math.sin(a+.28),.149,.363*Math.cos(a+.28)],[.032,.076,.015],[0,a+.28,.446])
    }
  },'wood')
  const lid=make(wooden,m=>{
    m.lathe('#d42626',[[0,.29],[.224,.237],[.336,0],[.36,0],[.369,.029],[.34,.135],[.285,.237],
      [.292,.362],[.249,.497],[.172,.563],[.093,.601],[0,.614]])
    m.ring(gold,[0,.036,0],.362,.014)
    m.ring('#a02627',[0,.091,0],.351,.009)
    m.ball('#fbd59b',[0,.372,.194],[.217,.194,.105])
    for(const s of sides) {
      m.ball('#ad4822',[.074*s,.509,.233],[.097,.048,.031],[0,0,-.336*s])
      m.ball(cherry,[.129*s,.342,.274],[.037,.024,.012])
      m.ball(coal,[.084*s,.396,.29],[.018,.034,.014])
      m.ball(ivory,[.08*s,.408,.302],.007)
      m.tube(walnut,[[s*.047,.443,.29],[s*.078,.456,.279],[s*.112,.451,.269]],.009)
      m.ball(amber,[.074*s,.162,.305],[.081,.043,.026],[0,0,s*.486])
    }
    m.tube('#9c231e',[[-.036,.332,.296],[0,.319,.299],[.036,.332,.296]],.011)
    m.ball(gold,[0,.153,.332],.037)
    for(let i=1;i<6;i++) flower(m,tau*i/6,.154,.335,ivory)
  },'wood')
  return (a,b)=>{
    const t=b.t, raised=beat(t,.219,.381,.572,.666)
    wooden.position.copy(b.foot)
    wooden.position.y=b.floor
    wooden.rotation.y=house(a,b)
    reveal(wooden,beat(t,.134,.243,.653,.684))
    lid.position.y=.303+1.016*raised+.893*(1-ramp(t,.219,.381))
    lid.rotation.y=.643*a.s*accent(t,.551,.628,.673)
    reveal(lid,ramp(t,.255,.341))
  }
}

export const queens: Record<string,Props> = {
  qp:{lead:ticket,partner:coats}, qn:{shared:carousel}, qb:{shared:booth}, qr:{shared:clock}, qq:{shared:doll},
}
