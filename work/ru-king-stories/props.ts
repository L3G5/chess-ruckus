import {ExtrudeGeometry,Matrix4,Shape,Vector3} from 'three'
import {accent,arc,beat,opposite,ramp,wave} from '../choreography/motion'
import {across,face,flat,gold,make,reveal,sides,type Builder} from '../props/frame'
import {amber,assembly,cherry,coal,ivory,shaft,sky,teal,walnut} from '../ru-props/helpers'
import {crest,crossbar,enamelGrip,minister,parrot} from './company'
import {answer,birdDown,dangle,imitate,kingDown,late,launch,openWide,pounce,
  retreat,rise,roar,sit,squawk,stand,strike,swat,swing,wingbeat} from './walks'

export const perch:Builder=root=>{
  const scene=assembly(root,'Parrot school')
  const bar=crossbar(scene)
  const {bird,body,head,jaw,wing}=parrot(scene)
  return c=>{
    const {t,s}=c
    const present=beat(t,.054,.161,.855,.952)
    const shout=beat(t,.134,squawk,.232,.297)
    const cringe=accent(t,.278,.366,kingDown)
    const hop=imitate(t)
    const dip=accent(t,.47,answer,.59)+accent(t,.737,birdDown,.858)
    const flap=wingbeat(t-launch)
    c.grip(scene,s)
    scene.rotation.set(-c.pitch*.65,0,-c.roll*.8,'ZXY')
    reveal(scene,present)
    bar.rotation.y=.084*s
    // The larger mounted face needs room for the tip of the beak.
    // Move both feet along the dowel, keeping the grip where it is.
    const seat=c.plush?.049:0
    bird.position.set(s*(seat+.073*hop),.161+.413*hop,.013*hop-.084*seat)
    bird.scale.set(-s,1,1).multiplyScalar(1.216)
    body.rotation.z=.185*shout-.279*cringe-.241*dip+.14*hop+.063*wave(t,2.9)
    body.scale.y=1-.141*dip+.107*hop
    head.rotation.z=.154*shout-.146*accent(t,.24,.309,.389)-.177*cringe+.146*dip
    jaw.rotation.z=-1.07*shout-.491*hop
    wing.rotation.z=-.228*shout-.117*cringe-(1.119+.921*flap)*hop
  }
}

export const heraldry:Builder=root=>{
  const scene=assembly(root,'Coat of arms')
  const {sign,lion,jaw}=crest(scene)
  const grip=enamelGrip(scene)
  make(sign,m=>{
    m.ball(amber,[0,-.02,.045],[.044,.033,.007])
    for(const k of sides){
      m.ball(gold,[k*.049,.011,.045],[.014,.019,.007])
      m.ball(gold,[k*.019,.032,.045],[.014,.019,.007])
    }
  })
  // The paw print stays on the enamel. The rest of the lion follows
  // its nose out of the flat relief, right down to the tip of the tail.
  const chest=make(scene,m=>{
    m.ball('#cc571b',[.027,-.091,0],[.092,.081,.052])
    m.ball(amber,[.021,-.107,.027],[.074,.068,.038])
    m.ball('#ffc642',[.083,-.143,.047],[.049,.042,.036])
    for(let i=-1;i<=1;i++)m.ball(ivory,[.083+.021*i,-.159,.073],.014)
  })
  chest.name='Lion cub'
  const tail=make(scene,m=>{
    m.tube(amber,[[0,0,0],[.072,-.009,0],[.122,.031,.012],[.104,.079,.015]],.014)
    m.ball('#bf3e16',[.104,.078,.015],[.021,.034,.021],[0,0,.378])
  })
  tail.name='Tail'
  const paw=make(scene,m=>{
    m.ball(amber,[0,.017,-.008],[.044,.067,.033])
    m.ball('#ffc642',[0,0,0],[.051,.042,.043])
    for(let i=-1;i<=1;i++)m.ball(ivory,[.027*i,-.014,.025],[.018,.025,.021])
  })
  paw.name='Paw'
  const leg=make(scene,m=>m.drum(amber,[0,0,0],.038,.036,1,flat,12))
  leg.name='Foreleg'
  const reel=make(scene,m=>{
    m.drum(walnut,[0,0,.077],.026,.026,.184,face,12)
    m.drum(gold,[0,0,.159],.049,.049,.025,face,12)
    m.drum(cherry,[0,0,.103],.04,.04,.087,face,12)
    m.drum(gold,[0,0,.064],.049,.049,.017,face,12)
  })
  reel.name='Yarn reel'
  const yarn=make(scene,m=>m.drum('#fc384a',[0,0,0],.011,.011,1,flat,8))
  yarn.name='Thread'
  const ball=make(scene,m=>{
    m.ball('#cf1336',[0,0,0],.103)
    for(let i=-2;i<=2;i++){
      m.ring(i%2?'#ed2440':'#ff4850',[0,0,0],.098,.009,[.139*i,.37,.588])
      m.ring(i%2?'#fd2a52':'#ff626c',[0,0,0],.099,.009,[1.191,.168*i,.1])
    }
  })
  ball.name='Ball of wool'
  const eye=new Vector3(),base=new Vector3(),end=new Vector3(),axis=new Vector3()
  const inv=new Matrix4()
  return c=>{
    const {t,s}=c
    const show=beat(t,.057,.167,.867,.956)
    scene.visible=show>.005
    if(!scene.visible)return
    const snarl=beat(t,.181,roar,.313,.422)
    const run=strike(t),patter=arc(t,pounce,swat),bounce=arc(t,swat,retreat)
    const drop=beat(t,.227,dangle,.767,.901)
    c.grip(grip,s)
    reveal(grip,show)
    sign.rotation.set(-.189-.242*snarl,-s*.133,-s*(.068+.143*snarl))
    grip.quaternion.copy(sign.quaternion)
    sign.position.set(0,0,.126*show).applyQuaternion(grip.quaternion).add(grip.position)
    reveal(sign,1.129*show)
    c.grip(reel,opposite(s))
    reveal(reel,show)
    eye.copy(reel.position)
    eye.z+=.129*show
    // From the lip of the spool. The swat sends the ball away from
    // the crest in a pendulum swing without stretching the thread.
    const length=(.148+.173*drop)*show
    const theta=s*(.091*drop+.238*ramp(t,.343,swat)-1.265*swing(t))
    end.set(Math.sin(theta),-Math.cos(theta),.133).normalize().multiplyScalar(length)
    ball.position.copy(eye).add(end)
    ball.rotation.set(1.792*drop,0,theta+3.118*s*swing(t))
    reveal(ball,show)
    shaft(yarn,eye,ball.position,axis,show)

    // Convert the destination back into the enamel's frame. This lets
    // the kitten come home to the very same relief, on either hand.
    sign.updateMatrix()
    inv.copy(sign.matrix).invert()
    base.set(0,0,.058+.039*snarl).applyMatrix4(sign.matrix)
    end.copy(ball.position)
    end.x+=s*(.244+.189*bounce)
    end.y+=.149
    base.lerp(end,run)
    base.z+=.117*patter+.081*bounce
    base.y+=.086*patter+.051*bounce
    lion.position.copy(base).applyMatrix4(inv)
    lion.rotation.z=s*(.192*snarl+.234*patter-.173*bounce)
    lion.scale.setScalar(1+.189*snarl+.198*run)
    jaw.position.set(0,-.036-.049*snarl-.021*run,.063)

    chest.position.copy(base)
    chest.scale.set(s*run,run,run)
    chest.visible=run>.005
    tail.position.set(s*.092*run,-.106*run,0).add(base)
    tail.scale.copy(chest.scale)
    tail.visible=chest.visible
    tail.rotation.z=s*(.224+.429*wave(t-pounce,4.21))

    // The toes make contact on the forward stroke only.
    const reach=accent(t,.492,swat,.702)
    end.copy(ball.position)
    end.x+=s*.148
    end.y+=.019
    paw.position.copy(base)
    paw.position.x-=s*.094*run
    paw.position.y-=.098*run
    paw.position.z+=.065*run
    paw.position.lerp(end,reach)
    paw.rotation.z=-s*(.412+.293*reach)
    reveal(paw,run*1.227)
    end.set(-s*.028*run,-.096*run,.039*run).add(base)
    shaft(leg,end,paw.position,axis,run)
  }
}

function molar(){
  const tooth=new Shape()
  tooth.moveTo(0,.083)
  tooth.bezierCurveTo(-.092,.127,-.108,.071,-.084,.015)
  tooth.bezierCurveTo(-.058,-.029,-.076,-.112,-.046,-.102)
  tooth.bezierCurveTo(-.027,-.099,-.023,-.016,0,-.015)
  tooth.bezierCurveTo(.023,-.016,.027,-.099,.046,-.102)
  tooth.bezierCurveTo(.076,-.112,.058,-.029,.084,.015)
  tooth.bezierCurveTo(.108,.071,.092,.127,0,.083)
  return new ExtrudeGeometry(tooth,{depth:.018,bevelThickness:.009,bevelSize:.008,bevelSegments:2,curveSegments:6})
}

export const courtiers:Builder=root=>{
  const scene=assembly(root,'Royal audience')
  const bench=assembly(scene,'Velvet bench')
  make(bench,m=>{
    m.block(walnut,[0,-.026,0],[.574,.049,.171],.017)
    m.block(gold,[0,-.042,0],[.577,.012,.174],.005)
    m.block('#bf2144',[0,.039,.064],[.579,.082,.052],.014)
    m.drum(gold,[0,.081,.066],.012,.012,.581,across,12)
    for(let i=-1;i<=1;i++)m.ball(gold,[.169*i,.039,.088],.014)
    for(const k of sides)m.ball(gold,[k*.282,.081,.068],.021)
  }).name='Red velvet'
  const handle=make(bench,m=>{
    m.drum(walnut,[0,-.088,0],.024,.024,.153,flat,12)
    m.drum(gold,[0,-.056,0],.066,.026,.053,flat,12)
    m.drum(gold,[0,-.162,0],.026,.026,.026,flat,12)
  })
  handle.name='Bench grip'
  const court=[0,1,2].map(i=>minister(bench,i))
  const tooth=molar()
  const mirror=make(scene,m=>{
    m.drum(teal,[0,.057,0],.025,.022,.216,flat,12)
    for(const y of [-.042,.105])m.drum(gold,[0,y,0],.027,.027,.019,flat,12)
    m.drum('#d9ac52',[0,.284,0],.152,.152,.034,face,28)
    m.drum('#145081',[0,.284,.019],.139,.139,.025,face,28)
    m.ring(sky,[0,.284,.033],.127,.007,flat,28)
    m.stamp(tooth,'#fffffa',[0,.284,.044])
    m.ball(coal,[-.044,.342,.072],.012)
  })
  mirror.name='Dental mirror'
  tooth.dispose()
  return c=>{
    const {t,s}=c
    const show=beat(t,.055,.158,.873,.968)
    scene.visible=show>.005
    if(!scene.visible)return
    const aa=beat(t,.143,openWide,.397,.509)
    const still=accent(t,.498,.548,sit[0])
    const down=beat(t,.536,sit[0],.709,.806)
    c.grip(mirror,s)
    mirror.rotation.set(-.261-.089*aa,s*(.093-.251*aa),
      s*(-.089+.107*aa-.366*still-1.093*down))
    reveal(mirror,show)
    c.grip(bench,opposite(s))
    bench.rotation.set(.104,-.081*s,-.786*c.roll)
    bench.translateY(.142*show)
    reveal(bench,show)
    for(const [i,person] of court.entries()){
      const up=rise(t,i)
      const bounce=arc(t,stand[i]-.05,stand[i]+.078)+(i===1?arc(t,late-.049,late+.069):0)
      const sink=accent(t,sit[i]-.038,sit[i],sit[i]+.05)
      const actor=person(1.155,1.546*up+.451*bounce-.097*sink,-.318+.292*sink-.091*bounce)
      actor.position.set((1-i)*s*.177,0,-.013)
      actor.rotation.set(0,s*.232,(1-i)*s*.081*up)
    }
  }
}
