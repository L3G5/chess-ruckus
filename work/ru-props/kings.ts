import { accent, arc, beat, ramp, wave } from '../choreography/motion'
import { gold, make, reveal, sides, type Builder, type Props } from '../props/frame'
import { amber, assembly, atGrip, cherry, coal, heading, house, ivory, mint, sizeOf, sky, teal } from './helpers'

const pillow: Builder = root => {
  const cushion=make(root,m=>{
    m.block('#e3f6ff',[0,0,0],[.712,.44,.218],.102)
    m.block('#fffef9',[0,0,.027],[.702,.418,.224],.094)
    m.tube('#5199db',[[-.319,.175,0],[0,.21,0],[.319,.175,0],[.34,0,0],
      [.313,-.187,0],[0,-.212,0],[-.318,-.183,0],[-.352,0,0],[-.319,.175,0]],.011)
    for(const x of sides)for(const y of sides) {
      m.ball('#659bdb',[x*.273,y*.136,.118],[.027,.027,.009])
      m.ball(ivory,[x*.334,y*.188,0],.045)
    }
  },'matte')
  return (c,actor)=>{
    cushion.position.copy(actor.head.position)
    cushion.position.x-=c.s*.132
    cushion.position.z-=.279
    cushion.position.y+=.043
    cushion.rotation.set(-.073,c.s*.27,c.s*.156)
    reveal(cushion,beat(c.t,.411,.527,.636,.693))
  }
}

const pigeon: NonNullable<Props['shared']> = root => {
  const bird=assembly(root,'Visitor to the monument')
  make(bird,m=>{
    m.ball('#8c929e',[0,.127,-.016],[.098,.101,.164],[-.364,0,0])
    m.ball('#306c79',[0,.192,.074],[.088,.096,.089],[.313,0,0])
    m.ball('#475379',[0,.273,.099],[.093,.091,.094])
    m.ball('#8d5591',[0,.222,.14],[.063,.046,.032])
    m.ball(amber,[0,.267,.202],[.028,.018,.057],[-.15,0,0])
    m.ball(ivory,[0,.292,.179],[.028,.016,.027])
    for (const s of sides) {
      m.ball(ivory,[s*.071,.291,.136],.034)
      m.ball(coal,[s*.083,.293,.149],.019)
      m.ball(ivory,[s*.085,.3,.161],.006)
      m.tube('#e38227',[[s*.04,.095,0],[s*.044,.008,.014],[s*.059,.007,.06]],.012)
      m.tube('#f5a638',[[s*.044,.008,.014],[s*.027,.007,.061]],.007)
      m.ball('#475379',[s*.036,.106,-.176],[.039,.032,.132],[.12,-s*.115,0])
    }
  },'matte')
  const wings=sides.map(s=>{
    const wing=make(bird,m=>{
      m.ball('#6c7b9a',[s*.079,0,-.057],[.134,.033,.081],[0,s*.143,0])
      for(let j=0;j<4;j++)m.ball(j===0?'#edf5fb':'#343f5f',[s*(.134+.019*j),-.004,-.173+j*.044],
        [.103,.017,.03],[0,s*(.371-.128*j),0])
      m.block('#d7dfec',[.115*s,.019,-.077],[.022,.016,.154],.007,[0,.165*s,0])
    },'matte')
    wing.position.set(s*.059,.169,-.017)
    return wing
  })
  return (a,b)=>{
    const t=b.t, arrival=ramp(t,.323,.448), depart=ramp(t,.507,.648)
    const airborne=1-arrival+depart
    const perch=b.human?(b.style==='modern'?.226:.38):b.plush?.32:.39
    const altitude=Math.max(b.floor+.807,b.head.y+perch*sizeOf(b))
    const turn=house(a,b)
    bird.position.copy(b.head)
    bird.position.y=altitude+.191*(1-arrival)+.874*depart-.036*accent(t,.437,.461,.483)
    bird.rotation.set(.114*airborne,turn+.742*b.s,b.s*.154*accent(t,.418,.462,.516),'YXZ')
    bird.translateX(b.s*(.47*(1-arrival)-.349*depart))
    for(const [i,s] of sides.entries()) {
      wings[i].rotation.z=s*(-1.337*(1-airborne)+airborne*(.244+.779*wave(t,17)))
    }
    reveal(bird,beat(t,.31,.368,.557,.645))
  }
}

const leaves: Builder = root => {
  const bunch=make(root,m=>{
    for(const s of [-1,0,1]) {
      const x=.199*s, top=s?.265:.331
      m.tube('#48822c',[[0,-.046,0],[.039*s,.093,-.016],[x*.79,.199,-.039]],.022)
      m.ball(s?mint:'#46a931',[x*.819,top*.638,-.027],[.081,.166,.049],[.178,.492*s,-s*.847])
      m.tube('#f1ea68',[[.067*s,.112,.015],[x*.811,top*.639,.019],[x*1.239,top,.022]],.007)
      m.ball('#4ab642',[x,top*.613,.018],[.077,.075,.027],[.16,0,-s*.71])
    }
    for(const z of sides){
      m.ball('#67ac17',[.031,.139,.156*z],[.089,.136,.049],[.947*z,.216,.062])
      m.tube(mint,[[0,.01,.016*z],[.039,.177,.202*z],[.043,.208,.274*z]],.008)
    }
    m.ball('#fee17d',[0,.011,0],[.105,.071,.104])
  })
  const rootlet=make(root,m=>{
    m.lathe('#fdd875',[[0,-.193],[.041,-.112],[.127,-.047],[.161,.008],[0,.056]])
    m.tube('#fff3c4',[[0,-.162,0],[.035,-.194,.022],[.028,-.234,.041],[-.021,-.264,.032]],.016)
    for(const s of sides) {
      m.tube('#e5ae5a',[[s*.071,-.086,0],[s*.081,-.116,.033],[s*.095,-.149,.019]],.009)
    }
  })
  return (c,actor)=>{
    const yank=accent(c.t,.241,.316,.383)+accent(c.t,.388,.478,.579)
    bunch.position.copy(actor.head.position)
    bunch.position.y+=c.plush?.243:c.human?.247:.157
    bunch.rotation.z=c.s*.247*yank
    reveal(bunch,ramp(c.t,.086,.209))
    rootlet.rotation.z=c.s*.426*ramp(c.t,.491,.613)
    reveal(rootlet,beat(c.t,.464,.501,.604,.682))
  }
}

const pea: Builder = root => {
  const seed=make(root,m=>{
    m.ball('#58b414',[0,0,0],.077)
    m.ball('#c9f243',[-.029,.032,.039],[.035,.031,.021])
    m.ball('#f1f8a2',[-.035,.044,.053],.016)
    m.ball('#366623',[.011,.074,0],.013)
  })
  return c=>{
    const t=c.t
    atGrip(c,seed.position)
    seed.position.y+=.093+.093*arc(t,.568,.702)
    seed.position.z+=.037
    reveal(seed,beat(t,.139,.213,.335,.409)+beat(t,.574,.633,.811,.879))
  }
}

const mattresses: NonNullable<Props['shared']> = root => {
  const bed=assembly(root,'Three feather beds')
  const quilts=[['#87386e','#fba0c9'],[teal,sky],[cherry,'#ffd077']].map(([cloth,piping],i)=>
    make(bed,m=>{
      m.block(cloth,[0,0,0],[.793,.079,.723],.037)
      for(const y of sides) {
        m.block(piping,[0,y*.02,0],[.796,.012,.725],.005)
      }
      for(const x of sides)for(const z of sides){
        m.ball(gold,[x*.364,.024,z*.333],.016)
        for(let j=-2;j<3;j++){
          m.ball(piping,[j*.127,.04,z*.156],[.021,.007,.021])
        }
      }
      if(i===2) for(const z of sides)for(let j=-3;j<4;j++){
        m.block(ivory,[.106*j,0,z*.362],[.038,.039,.007],.004,[0,0,Math.PI/4])
      }
    },'matte'))
  return (_,b)=>{
    const t=b.t, rise=ramp(t,.23,.406)
    bed.position.copy(b.foot)
    bed.position.y=b.floor+.004
    bed.rotation.y=heading(b.root.matrix)
    for(const [i,q] of quilts.entries()) {
      const tumble=ramp(t,.535+.019*(2-i),.65+.019*(2-i))
      const tilt=(.45+i*.231)*tumble
      const size=1-ramp(t,.601+.009*i,.682+.007*i)
      q.position.set(b.s*(.107*i-.177)*tumble,((i+.5)*.079*rise+.357*Math.sin(tilt))*size,.012*i)
      q.rotation.set(0,(i-1)*(.061+.362*tumble),-b.s*tilt)
      reveal(q,size*rise)
      q.scale.y=size*rise*(1-.18*accent(t,.387,.425,.462))
    }
  }
}

export const kings: Record<string,Props> = {
  kp:{partner:pillow}, kn:{shared:pigeon}, kr:{partner:leaves}, kq:{lead:pea,shared:mattresses},
}
