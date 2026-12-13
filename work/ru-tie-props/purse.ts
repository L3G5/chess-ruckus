import type { Group } from 'three'
import { accent, beat, clamp, phase, ramp, wave } from '../choreography/motion'
import { gold, ink, make, reveal, sides } from '../props/frame'
import type { Routine } from '../ru-ensemble-props/marks'
import { right } from './hands'

/** The two kiss-lock frames part, the purse turns upside down, then
 * the entire contents of the treasury fly away on their own wings. */
export function purse(root:Group):Routine {
  const leather='#c41141', trim='#ffcc56'
  const bag=make(root,m=>{
    m.ball('#7b1235',[0,-.026,0],[.161,.102,.093])
    m.ball(leather,[0,-.033,0],[.159,.093,.097])
    m.ball('#321022',[0,.052,0],[.12,.022,.056])
    for(const s of sides) {
      m.ball('#e32045',[s*.087,-.025,0],[.066,.082,.092],[0,0,s*.23])
      m.ball(gold,[s*.134,.035,0],.021)
      m.ball('#f44048',[s*.052,-.051,.075],[.02,.058,.017],[0,0,-s*.27])
    }
    m.ball('#ea2240',[0,-.037,0],[.044,.087,.099])
    m.tube(trim,[[-.044,-.019,.101],[-.026,-.04,.103],[0,-.014,.104],[.026,-.04,.103],[.044,-.019,.101]],.009)
    m.block(trim,[0,-.058,.099],[.076,.015,.014],.006)
    m.ball('#55ede6',[0,-.028,.109],.014)
  })
  bag.name='Royal purse'
  const clasps=sides.map(s=>{
    const lock=make(bag,m=>{
      m.tube(trim,[[-.135,0,0],[-.122,.047,0],[-.085,.078,0],[0,.087,0],[.085,.078,0],[.122,.047,0],[.135,0,0]],.013,8,20)
      m.ball('#98143b',[0,.009,0],[.13,.071,.022])
      m.ball('#38152b',[0,.024,-.014*s],[.115,.048,.017])
      m.drum('#b77426',[.032*s,.099,0],.01,.016,.039,undefined,8)
      m.ball(trim,[.032*s,.128,0],.028)
      m.ball('#fff6a5',[.025*s,.139,.017],.01)
    })
    lock.name=s===1?'Front clasp':'Rear clasp'
    lock.position.set(0,.032,s*.014)
    return lock
  })
  const moth=make(root,m=>{
    m.ball('#6c3343',[0,-.021,0],[.021,.057,.024])
    m.ball('#ffb32d',[0,.008,0],[.027,.041,.028])
    m.ball('#fff6b1',[0,.041,0],.029)
    for(const s of sides){
      m.ball(ink,[s*.016,.046,.018],.012)
      m.tube('#532136',[[s*.009,.05,.005],[s*.018,.08,0],[s*.044,.097,.002]],.005,5,5)
      m.ball(gold,[s*.044,.097,.002],.008)
    }
  })
  moth.name='Treasury moth'
  const wings=sides.map(s=>{
    const wing=make(moth,m=>{
      m.ball('#ae6439',[s*.064,-.017,0],[.045,.056,.015],[0,0,s*.48])
      m.ball('#ffdc7b',[s*.059,-.014,.002],[.042,.051,.018],[0,0,s*.48])
      m.ball('#99603b',[s*.069,.02,0],[.08,.05,.018],[0,0,s*.62])
      m.ball('#fffce0',[s*.065,.016,.002],[.074,.048,.021],[0,0,s*.62])
      m.ball('#f9b828',[s*.089,.035,.02],[.026,.019,.008],[0,0,s*.62])
      m.ball('#653664',[s*.087,.036,.027],.011)
    },'matte')
    wing.name=s===1?'Right wing':'Left wing'
    return wing
  })
  return (a,_b,t)=>{
    const show=beat(t,.023,.116,.851,.975)
    const open=ramp(t,.118,.198)+.1*accent(t,.18,.204,.266)
    const tip=ramp(t,.235,.377)
    const shake=accent(t,.362,.423,.48)-.4*accent(t,.48,.512,.581)
    reveal(bag,show)
    bag.position.copy(right(a))
    bag.position.x=a.foot.x+clamp(bag.position.x-a.foot.x-.081,.133,.17)
    bag.position.z+=.126
    a.limit(bag.position,.296)
    bag.position.y=Math.min(bag.position.y-.032-.02*shake-.043*beat(t,.223,.284,.544,.622),a.head.y-.351)
    bag.rotation.set(.21+.187*open-.906*tip,-.18,-Math.PI*tip+.24*shake,'YXZ')
    for(let i=0;i<2;i++)clasps[i].rotation.x=sides[i]*.811*open

    const out=ramp(t,.57,.672),rise=ramp(t,.627,.906)
    const flutter=phase(t,.628,.919)
    const flap=wave(flutter,2)
    reveal(moth,beat(t,.576,.667,.912,.991))
    moth.position.set(0,.142,.028).applyQuaternion(bag.quaternion).add(bag.position)
    moth.position.x+=(a.foot.x+.274-moth.position.x)*out+.052*accent(t,.626,.668,.71)+.084*rise-.014*ramp(t,.856,.911)
    moth.position.z+=(a.foot.z+.228-moth.position.z)*out+.019*accent(t,.583,.624,.67)-.186*rise
    moth.position.y+=-.114*accent(t,.58,.65,.716)+(a.head.y+.222-moth.position.y)*rise+.022*flap
    moth.rotation.set(-.574+.194*flap,0,-.63*(1-rise)+.24*flap)
    for(let i=0;i<2;i++)wings[i].rotation.y=sides[i]*(.258+.983*flap)
  }
}
