import { Vector3 } from 'three'
import { tau } from '../../src/art/sculpt'
import { accent, arc, beat, opposite, phase, ramp, wave } from '../choreography/motion'
import { face, flat, gold, make, reveal, sides, type Builder, type Props } from '../props/frame'
import { amber, atGrip, cherry, coal, ivory, shaft } from './helpers'

const cover: Builder = root => {
  const bag=make(root,m=>{
    m.lathe('#3387cb',[[0,.021],[.253,.021],[.311,.034],[.323,.081],[.302,.143],[.281,.173],[0,.173]])
    m.ring('#5ac9ff',[0,.052,0],.303,.017)
    m.ring('#c4f5ff',[0,.161,0],.284,.015)
    for(let i=0;i<18;i++) {
      const a=tau*i/18
      m.ball(i%2?'#309be4':'#51b7ee',[.297*Math.sin(a),.099,.297*Math.cos(a)],
        [.063,.069,.047],[.08*Math.sin(a),a,.157])
    }
  },'matte')
  return c=>{
    const fit=ramp(c.t,.346,.47)
    const tight=accent(c.t,.415,.469,.534)
    bag.position.y=.252*(1-fit)
    const radius=c.human?1.086:1
    const scale=ramp(c.t,.347,.408)
    bag.visible=scale>.002
    bag.scale.setScalar(radius*(1+.277*(1-fit)-.055*tight))
    bag.scale.y=scale*(1+.243*tight)
  }
}

const shoe: Builder = root => {
  const lucky=make(root,m=>{
    const path: [number,number,number][]=[]
    for(let i=0;i<=14;i++) {
      const a=(i/14-.5)*3.78
      const x=.132*Math.sin(a), y=-.141*Math.cos(a)
      path.push([x,y,0])
      if(i%2===0)for(const z of sides)m.ball('#935120',[x,y,.037*z],[.011,.014,.009])
    }
    m.tube('#ffa100',path,.041,10,24)
    for(const s of sides)m.block(gold,[.12*s,.067,0],[.1,.079,.078],.021)
  },'metal')
  const nail=make(root,m=>{
    m.drum('#595867',[0,0,0],.016,.006,.14)
    m.drum('#a4a2a8',[0,.069,0],.041,.041,.023)
    m.ring(amber,[0,.08,0],.033,.004)
  },'metal')
  return c=>{
    atGrip(c,lucky.position)
    lucky.position.y+=.112
    lucky.position.z+=.038
    lucky.rotation.set(.025,-c.s*.438,c.s*.199*accent(c.t,.323,.427,.584))
    reveal(lucky,beat(c.t,.181,.271,.486,.568))
    nail.position.copy(c.palm(opposite(c.s)))
    nail.position.y+=.116+.171*arc(c.t,.55,.702)
    nail.position.z+=.059
    nail.rotation.z=c.s*(tau*phase(c.t,.55,.688)+.414)
    reveal(nail,beat(c.t,.586,.665,.76,.823))
  }
}

const baton: Builder = root => {
  const rod=make(root,m=>{
    m.drum('#201e2a',[0,.162,0],.031,.026,.475)
    for(let j=0;j<3;j++)m.drum('#f6f7f9',[0,.078+j*.117,0],.034,.034,.058)
    m.ring(cherry,[0,.031,0],.036,.009)
    m.ball(cherry,[0,.398,0],[.032,.015,.032])
    m.tube(coal,[[0,-.059,0],[.057,-.105,0],[0,-.148,0],[-.027,-.071,0]],.007)
  })
  return c=>{
    const right=beat(c.t,.203,.307,.351,.437)
    const forward=beat(c.t,.368,.46,.558,.712)
    atGrip(c,rod.position)
    rod.rotation.set(-.414+.333*forward,.6*c.s,-c.s*(right*.688+.088-.216*forward),'YXZ')
    reveal(rod,beat(c.t,.121,.194,.728,.814))
  }
}

const measure: Builder = root => {
  const reel=make(root,m=>{
    m.block('#264164',[0,0,0],[.241,.223,.145],.055)
    m.block(cherry,[0,.008,0],[.209,.211,.16],.048)
    for(const z of sides){
      m.drum('#302634',[0,0,z*.079],.078,.078,.019,face)
      m.ring(amber,[0,0,z*.091],.058,.011,flat)
      m.ball('#bcc4c9',[0,0,.096*z],.017)
    }
    m.block(amber,[0,.113,0],[.085,.029,.081],.009)
  })
  return c=>{
    atGrip(c,reel.position)
    reel.position.z+=.045
    reel.rotation.y=-c.s*.628
    reveal(reel,beat(c.t,.154,.262,.603,.691))
  }
}

const tape: NonNullable<Props['shared']> = root => {
  const blade=make(root,m=>{
    m.block('#ffcb0d',[0,0,0],[.062,1,.059],.005)
    for(let i=0;i<17;i++){
      const y=i/18-.45
      if(i%4===0)m.block(coal,[0,y,0],[.064,.014,.061],.002)
      else m.block('#9a5203',[.019,y,.015],[.027,.011,.032],.002)
    }
    m.block('#7f7e7a',[0,-.496,0],[.093,.023,.083],.004)
  })
  const start=new Vector3(),end=new Vector3(),direction=new Vector3()
  return (a,b)=>{
    const t=a.t
    const tension=beat(t,.232,.301,.473,.547)
    atGrip(a,start).applyMatrix4(a.root.matrix)
    atGrip(b,end)
    end.z+=.045
    end.applyMatrix4(b.root.matrix)
    start.lerp(end,1-tension)
    start.y+=.14*arc(t,.475,.538)
    shaft(blade,start,end,direction,tension)
  }
}

const bundle: Builder = root => {
  const baby=make(root,m=>{
    m.ball('#057b88',[0,0,0],[.278,.119,.125])
    m.ball('#80e4cd',[-.149,.048,0],[.145,.146,.143])
    m.ball('#ffd6a9',[-.152,.075,.055],[.115,.099,.084])
    for(const s of sides) {
      const x=-.152+s*.041
      m.tube('#422c3d',[[x-.018,.095,.122],[x,.09,.133],[x+.018,.095,.122]],.005,5,4)
      m.ball('#ff9880',[x+s*.016,.065,.126],[.019,.011,.009])
    }
    m.ball(amber,[-.151,.053,.138],.029)
    m.ring(ivory,[-.151,.051,.155],.019,.006,flat)
    m.ball('#3ebea9',[.084,.017,.006],[.196,.109,.132])
    for(const j of [0,1]) {
      m.tube(ivory,[[-.079+j*.092,.116,.041],[-.043+j*.089,.068,.126],
        [.043+j*.081,-.043,.116],[.081+j*.078,-.091,.013]],.012)
    }
    m.ball(cherry,[.081,.049,.134],.021)
    m.ball(cherry,[.116,.049,.134],.021)
    m.block(cherry,[.098,.029,.135],[.04,.041,.018],.006,[0,0,.785])
  },'matte')
  return c=>{
    const rock=wave(phase(c.t,.18,.844),1.52)
    baby.position.copy(c.palm(opposite(c.s)))
    baby.position.x+=c.s*.144
    baby.position.y+=.083
    baby.position.z+=.087
    baby.rotation.set(-.222,-.463*c.s,-.105+.137*rock,'YXZ')
    reveal(baby,beat(c.t,.129,.233,.729,.852))
    baby.scale.x*=c.s
  }
}

export const rooks: Record<string,Props> = {
  rp:{partner:cover}, rn:{lead:shoe}, rb:{lead:baton}, rr:{partner:measure,shared:tape},
  rq:{lead:bundle},
}
