import type { Act } from '../choreography/duet'
import { accent, arc, beat, blink, both, emote, glove, hand, opposite, phase, ramp, random } from '../choreography/motion'
import { caught, clutch, give, guard, heart, land, offer, pluck, show, swoon } from './marks'

export const lastPetal:Act=['Bouquet for one',({p,s,spec,t,victim})=>{
  const near=spec.cameraSide?(victim?opposite(spec.cameraSide):spec.cameraSide):s
  const far=opposite(near)
  const wood=!spec.style||spec.style==='court'
  const plush=spec.style==='festival'
  const human=!wood&&!plush
  const turn=ramp(t,.014,.164)
  const open=beat(t,.055,show,.226,offer)
  const reach=give(t)
  const recoil=accent(t,pluck,.482,.527)
  const catchIt=accent(t,.499,caught,.55)
  const flourish=random(spec.seed,6)
  p.left.compact=p.right.compact=true
  p.aim=turn
  p.side=0
  if(victim){
    // Clear a very generous space for the bouquet. Both palms wait
    // beneath the roses, and stay there when the flowers go away.
    const wide=beat(t,.094,.211,.239,offer)
    const cup=beat(t,.239,offer,.553,heart)
    const load=clutch(t)
    const read=beat(t,.453,.505,.551,.583)
    const skip=arc(t,.266,.365)
    const gasp=accent(t,.546,heart,.641)
    // Ease into the fall, keep accelerating up to the rim strike.
    const u=phase(t,.6,swoon)
    const fall=u*u*(1.62-.62*u)
    const bounce=arc(t,swoon,.738)
    const retire=ramp(t,spec.crowded?.639:.683,.779)
    p.stretch=1+.103*wide-.143*accent(t,.216,.266,.314)+.046*skip-.087*catchIt+.105*gasp-.063*fall
    p.pitch=-.116*wide+.043*cup-.052*recoil+.031*read-.068*gasp-1.568*fall+.134*bounce
    p.lift=.067*skip
    p.yaw=near*(.591*wide+.355*load)
    p.sole=wood?.285-.006*fall:plush?.349-.041*fall:.308-.012*fall
    p.headPitch=-.172*wide-.096*reach-.215*recoil+.665*read-.198*gasp+.143*fall
    p.headYaw=near*(spec.photo?.116*turn+1.198*ramp(t,.302,.396)+.056*load:.71*turn-.227*wide-.101*load)
    p.headRoll=near*(.169*wide-.179*read+(.274+.147*flourish)*load)
    p.lookX=near*(-.911*turn+.61*read)
    p.lookY=.472*wide+.79*recoil-.89*read
    both(p,wide,spec.crowded?.015:.094,spec.photo?-.014:.046,spec.photo?-.036:.046,-.787,'open')
    both(p,skip,.025,-.056,.019)
    if(spec.photo)hand(p,near,accent(t,.267,.334,.388),.011,-.105,.101)
    const wrist=plush?.029:human?.046:-.076
    const fingers=human?.294:plush?.251:.235
    hand(p,near,cup,-.024,wrist-.035*catchIt,fingers+(spec.photo?.038:0),1.112,'open',.11)
    hand(p,far,cup,-.021,wrist+.036-.021*catchIt,fingers-.101,.135,'open',.07)
    glove(p,near).cup=(human?1.727:1.57)*cup
    glove(p,far).cup=.937*cup
    // The tiniest share gets the most extravagant reception.
    hand(p,near,load,human?-.194:plush?-.163:-.124,plush?-.038:-.068,spec.photo?.227:.176,.092)
    hand(p,far,load,human?-.194:plush?-.164:-.138,plush?.007:-.063,.166,.19)
    if(spec.photo){
      const fold=accent(t,.551,.577,heart)
      hand(p,near,fold,.028,-.127,.092)
      hand(p,far,fold,.079,-.124,.038)
    }
    p.scale=1-retire
    // Tuck a carved portrait farther onto the tile before the rim lands.
    p.forward=spec.crowded?(wood&&spec.photo?.285:.204)*fall:0
    blink(p,load)
    emote(p,'smile',turn)
    emote(p,'shock',recoil+read)
  }else{
    const hold=guard(t)
    const parade=beat(t,.704,.829,.855,.94)
    const finish=accent(t,.78,land,.973)
    const step=ramp(t,.691,land)
    const sneak=beat(t,.548,.608,.666,.749)
    const one=beat(t,.456,.517,.632,.731)
    const nod=accent(t,.528,.563,.594)
    // Give the festival crown room to turn in a packed diagonal.
    const extra=spec.crowded&&plush&&spec.distance>1.4?.126:0
    const gap=.971+.024*flourish+extra
    const stride=gap/Math.max(spec.distance,1)
    p.advance=(1-stride)*ramp(t,.045,.36)+step*stride
    p.lift=.093*arc(t,.046,.36)+.181*arc(t,.691,land)+extra*accent(t,.691,.741,.795)
    p.aim*=1-ramp(t,.655,.754)
    p.pitch=-.07*open+.072*reach-.132*recoil+.082*sneak-.06*parade+.117*finish
    p.roll=near*(.037*open+.057*reach+.044*recoil-.038*parade)
    if(spec.photo&&plush)p.roll+=near*(.069*guard(t)+.021*open)
    if(plush&&spec.crowded)p.side=-near*(.055*beat(t,.667,.71,.818,.853)+.041*accent(t,.692,.725,.761))
    p.yaw=near*(.065*hold-.07*parade)
    p.stretch=1+.052*open-.064*reach+.132*recoil-.092*finish
    p.headYaw=near*(.73*p.aim+.144*open-.18*sneak+.189*parade)
    p.headPitch=-.133*open+.229*reach-.222*recoil+.19*nod+.246*sneak-.213*parade+.168*finish
    p.headRoll=near*(-.133*reach+.218*hold-.282*parade)
    p.lookX=-near*(.721*p.aim+.158*parade)
    p.lookY=-.45*reach-.745*sneak+.618*parade
    hand(p,near,open,plush?-.172:-.103,.061,.269+.36*extra,-.212)
    hand(p,near,reach,-.181,plush?-.037:wood?-.059:.004,plush?.194+extra:.167,-.122)
    // Pull back the prize, then hold up exactly one finger.
    hand(p,near,hold,plush?.023:human?.034:-.009,human?.074:-.038,-.176,-.198)
    hand(p,near,recoil,.007,.088,-.099,-.221)
    const dip=accent(t,pluck,.467,.488)
    hand(p,near,dip,.043,-.156,.002)
    if(spec.photo)hand(p,near,accent(t,.402,.475,.528),-.032,-.084,-.036)
    if(spec.photo)hand(p,near,accent(t,.064,.126,.179),0,-.049,.162)
    hand(p,far,open,plush?-.042:.058,plush?-.032:.086,.032,plush?-.28:-.75,'open')
    hand(p,far,reach,plush?-.029:-.088,-.054,.039,.862)
    hand(p,far,one,plush?-.066:-.018,.028,.271,-.238+.23*nod,'point',.289)
    hand(p,near,parade,plush?.036:.006,plush?.009:.088,.059,-.236)
    if(spec.crowded){
      hand(p,near,accent(t,.694,.768,.859),-.105,-.092,.049)
      hand(p,far,accent(t,.682,.741,.823),-.066,-.075,0)
    }
    hand(p,far,parade,.062,.016,.021,-.901,'open')
    blink(p,recoil+finish)
    emote(p,'smile',open+reach)
    emote(p,'angry',hold)
    emote(p,'smug',parade)
  }
  if(spec.photo){
    if(!victim)p.headYaw=near*((plush?1.55:wood?1.641:1.213)*turn*(1-ramp(t,.618,.756))-.227*guard(t))
    p.headPitch*=human?.411:.25
    if(human)p.headPitch-=.212*(victim?catchIt:reach)
    p.headRoll*=.572
  }
}]
