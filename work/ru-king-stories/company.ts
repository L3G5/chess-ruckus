import {ExtrudeGeometry,Shape,type Group} from 'three'
import {tau} from '../../src/art/sculpt'
import {across,face,flat,gold,make,sides} from '../props/frame'
import {amber,assembly,cherry,coal,ivory,mint,teal,walnut} from '../ru-props/helpers'

// Shared cast for the walk and its five punchlines. The tarsus, wing
// and jaw all have their own pivots. The feet meet the top of the bar.
export function parrot(parent:Group){
  const bird=assembly(parent,'Kesha')
  make(bird,m=>{
    for(const s of sides){
      m.ball(amber,[s*.033,.009,.007],[.024,.024,.032])
      for(const i of sides)m.ball('#ff8f1a',[s*.033+i*.011,0,.024],[.01,.016,.012])
    }
  }).name='Claws'
  const body=assembly(bird,'Green parrot')
  make(body,m=>{
    m.ball('#03a663',[0,.088,0],[.089,.097,.074])
    m.ball(mint,[.048,.077,.022],[.049,.061,.052])
    m.ball('#1e63cf',[-.109,-.005,-.051],[.027,.113,.024],[0,0,-.718])
    m.ball(teal,[-.096,.003,-.053],[.042,.087,.022],[0,0,-.491])
  })
  const head=assembly(body,'Polly')
  head.position.set(.016,.143,0)
  make(head,m=>{
    m.ball('#46c737',[0,.016,0],[.088,.088,.081])
    for(const k of sides){
      m.ball('#ffe463',[.023,.018,k*.059],[.06,.063,.031])
      m.ball(ivory,[.028,.031,k*.077],.035)
      m.ball(coal,[.038,.031,k*.098],.022)
      m.ball(ivory,[.044,.04,k*.116],.007)
      m.ball(walnut,[.092,.014,k*.051],.006)
    }
    m.ball(cherry,[-.052,.096,.018],[.027,.073,.023],[0,0,.922])
    m.ball('#fc5830',[-.017,.101,.027],[.023,.06,.016],[0,0,.481])
    m.ball('#ff9a16',[.088,.005,0],[.057,.033,.056])
    m.ball('#ed691a',[.125,-.012,0],[.02,.033,.036],[0,0,.219])
  })
  const jaw=make(head,m=>m.ball('#c54221',[.034,-.009,0],[.045,.019,.043]))
  jaw.name='Lower beak'
  jaw.position.set(.042,-.019,0)
  const wing=make(body,m=>{
    for(const k of sides){
      m.ball('#00666e',[-.042,-.021,k*.07],[.074,.05,.021],[0,0,.34])
      for(let i=0;i<3;i++)m.ball(['#1d4daf','#207ec1','#4ccbec'][i],[-.098,-.066+i*.028,k*.077],
        [.067,.019,.016],[0,0,.441-i*.106])
      m.ball(teal,[-.041,-.018,k*.09],[.06,.039,.014],[0,0,.321])
    }
  })
  wing.name='Flight feathers'
  wing.position.set(-.009,.103,0)
  return {bird,body,head,jaw,wing}
}

export function crossbar(parent:Group){
  const bar=make(parent,m=>{
    m.drum(walnut,[0,.056,0],.018,.021,.176,flat,12)
    for(const y of [-.028,.091])m.drum(gold,[0,y,0],.025,.025,.023,flat,12)
    m.drum('#bf612c',[0,.14,0],.022,.022,.271,across,12)
    for(const s of sides)m.ball(gold,[s*.136,.14,0],.027)
  })
  bar.name='T-perch'
  return bar
}

export function crest(parent:Group){
  const sign=assembly(parent,'Royal arms')
  const profile=new Shape()
  profile.moveTo(-.173,.163)
  profile.lineTo(.173,.163)
  profile.bezierCurveTo(.184,-.076,.132,-.129,0,-.199)
  profile.bezierCurveTo(-.132,-.129,-.184,-.076,-.173,.163)
  const blank=new ExtrudeGeometry(profile,{depth:.022,bevelSize:.009,bevelThickness:.009,bevelSegments:1,curveSegments:6})
  make(sign,m=>{
    m.stamp(blank,gold)
    m.stamp(blank,'#1e4a79',[0,0,.021],[.907,.901,.657])
    for(const s of sides)m.ball(amber,[s*.135,.127,.042],.012)
    m.ball(amber,[0,-.15,.042],.013)
  }).name='Blue enamel'
  blank.dispose()
  const lion=assembly(sign,'Lion on call')
  make(lion,m=>{
    for(let i=0;i<10;i++){
      const u=tau*i/10
      m.ball(i%2?'#c84d1e':'#9a3419',[.089*Math.sin(u),.089*Math.cos(u),0],.044)
    }
    m.ball('#ffaf22',[0,.024,.034],[.085,.073,.027])
    m.ball('#621b20',[0,-.032,.038],[.061,.074,.023])
    for(const s of sides){
      m.ball(amber,[s*.065,.082,.026],.026)
      m.ball('#913929',[s*.066,.081,.043],.014)
      m.ball(ivory,[s*.034,.045,.057],.018)
      m.ball(coal,[s*.034,.044,.073],.012)
      m.ball(ivory,[s*.03,.047,.083],.004)
      m.ball(walnut,[s*.034,.068,.057],[.024,.006,.008],[0,0,s*.32])
      m.ball(ivory,[s*.024,.003,.07],[.032,.025,.016])
      m.drum(ivory,[s*.034,-.019,.06],.011,.001,.033,flat,8)
    }
    m.ball(coal,[0,.015,.085],[.021,.017,.008])
  }).name='Mane'
  const jaw=make(lion,m=>{
    m.ball(amber,[0,0,0],[.058,.029,.017])
    m.ball('#fb6591',[0,.016,.008],[.027,.018,.012])
  })
  jaw.name='Lion jaw'
  return {sign,lion,jaw}
}

export function enamelGrip(parent:Group){
  const grip=make(parent,m=>{
    m.drum(walnut,[0,.011,0],.022,.022,.108,flat,12)
    for(const y of [-.036,.059])m.drum(gold,[0,y,.064],.018,.018,.137,face,12)
  })
  grip.name='Enamel grip'
  return grip
}

// These ministers sink inside their robes. Their hats and faces keep
// their size, even when a minister is only just peeking over the desk.
export function minister(parent:Group,i:number){
  const stand=assembly(parent,'The court rises')
  const cloth=['#295c84','#802a59','#146b63'][i]
  make(stand,m=>{
    m.lathe(cloth,[[0,0],[.068,0],[.068,.021],[.041,.097],[.029,.116],[0,.118]],undefined,flat,12)
    m.ring(gold,[0,.028,0],.061,.008)
    for(const s of sides){
      m.ball(cloth,[s*.041,.071,0],[.02,.053,.021],[0,0,.201*s])
      m.ball(ivory,[s*.046,.051,.023],.021)
    }
  }).name='Robe '+i
  const neck=assembly(stand,'Collar')
  neck.position.y=.124
  const head=make(neck,m=>{
    m.ring(ivory,[0,-.037,0],.037,.009)
    m.ball('#ffcf94',[0,0,0],.051)
    for(const s of sides){
      m.ball(coal,[.019*s,.006,.046],.008)
      if(i===1)m.ball(walnut,[s*.015,-.01,.048],[.02,.009,.007],[0,0,.264*s])
    }
    if(i!==1)m.ball('#6a2438',[0,-.019,.046],.009)
    m.drum('#922947',[0,.041,0],.039,.057,.026,flat,12)
    m.ring(gold,[0,.032,0],.052,.006)
    m.ball(amber,[0,.06,0],.014)
  })
  head.name='Minister '+i
  return (amount:number,up:number,nod:number)=>{
    const height=.451+.577*up
    stand.scale.set(amount,amount*height,amount)
    neck.scale.y=1/height
    head.rotation.x=nod
    return stand
  }
}
