import { accent, arc, beat, blink, both, emote, hand, opposite, ramp, random } from '../choreography/motion'
import { act } from '../ru-staging/stage'
import { aside, fold, here, land, shuffle, skip, stepBack, tick, tock } from './marks'

// Both pawns wait in line. One wants to keep a place. So does the other.
export const queue=act('pp',({ p, s, spec, t, victim })=>{
  const near=spec.cameraSide?(victim?opposite(spec.cameraSide):spec.cameraSide):s
  const inside=opposite(near)
  const plush=spec.style==='festival'
  const human=spec.style==='modern'||spec.style==='medieval'
  const face=ramp(t,.003,.048)
  const wait=beat(t,.037,.103,.249,.289)
  const tap=accent(t,.136,tick,.182)+accent(t,.183,tock,.233)
  const ask=accent(t,.237,here,.327)
  const variety=random(spec.seed,2)
  p.left.compact=p.right.compact=true
  if(victim){
    // Pin the spot with two fingers, hurry away, then turn to see
    // the entire queue has moved. An open hand demands the place back.
    const point=beat(t,.189,.258,.332,.381)
    const leave=ramp(t,.342,shuffle)
    const turn=ramp(t,.473,.547)
    const shock=accent(t,.474,.551,.61)
    const protest=ramp(t,.54,.596)
    const vanish=ramp(t,.644,.754)
    p.aim=face
    p.forward=-aside(t)
    p.side=near*(plush?stepBack(t):0)
    p.yaw=near*(1.571*face-.19*point+.521*leave-1.14*turn)
    p.headYaw=near*(-.432*wait-.445*point+.536*leave-.516*turn-.272*protest)
    p.headRoll=near*(.147*wait-.163*ask+.245*shock-.139*protest)
    p.headPitch=.242*wait+.57*ask-.225*(leave-turn)-.389*shock+.204*protest
    p.lookX=near*(-.82*wait-.411*point+.811*leave-1.67*turn)
    p.lookY=-.64*wait-.86*ask+.79*shock-.415*protest
    p.pitch=-.053*wait+.054*ask-.097*shock+.025*protest
    p.stretch=1-.127*ask+.073*shock+.067*protest-.186*vanish
    p.lift=.082*arc(t,.359,shuffle)+.09*arc(t,.496,.581)+.235*arc(t,.639,.754)
    p.scale=1-vanish
    both(p,wait,.017,-.049,-.066,-.375)
    both(p,point,spec.photo?.117:.036,(spec.photo?.054:.071)-.079*ask,.045,2.77,'point',.18)
    both(p,leave-turn,.016,-.074,-.108,-.466)
    both(p,accent(t,.324,.356,.383),.098,-.021,-.027)
    hand(p,near,shock,.034,.095,-.033,-.79,'open')
    hand(p,inside,shock,-.027,.036,-.026,-.821,'open')
    hand(p,near,protest,.056,plush?.164:.234,-.031,-.588,'open',.14)
    hand(p,inside,protest,spec.photo?.015:-.038,-.071,-.041,-1.16,'open',.128)
    emote(p,'smile',point+leave)
    emote(p,'oops',wait)
    emote(p,'shock',turn)
    emote(p,'angry',ramp(t,.568,.595))
    blink(p,accent(t,.356,.395,.422))
  }else{
    // Consult the watch. Swear to keep the spot safe, hand on heart.
    // One neat skip over the rope, then refuse all eye contact.
    const promise=beat(t,.249,.289,.336,.394)
    const nod=accent(t,.261,.293,.312)+accent(t,.312,.339,.366)
    const wind=accent(t,.353,.416,.478)
    const flight=arc(t,skip-.085,skip+.085)
    const scoot=ramp(t,.416,.567)
    const lock=beat(t,.54,fold,.828,.95)
    const cross=4*lock*(1-lock)
    const proud=beat(t,.553,.61,.84,.974)
    const step=ramp(t,.67,land)
    const squash=accent(t,.541,.587,.649)+.61*accent(t,.758,.801,.874)
    const advance=.138*ramp(t,.024,.135)+.631*scoot
    p.advance=advance+(1-advance)*step
    p.aim=face*(1-ramp(t,.57,.616))
    p.yaw=near*(1.571*p.aim-.257*promise+.173*wind-.16*flight+.145*proud)
    p.side=near*(.023*beat(t,.55,.577,.691,land)-.146*beat(t,.028,.096,.448,.505))
    if(plush)p.side+=near*.015*accent(t,.567,.575,.594)
    p.lift=.043*arc(t,.024,.135)+.543*flight+.097*arc(t,.67,land)
    p.pitch=.052*wait+.057*nod-.07*wind-.062*flight-.055*proud
    p.roll=near*(.065*wait-.041*wind+.163*flight)
    p.stretch=1-.053*wait-.178*wind+.034*flight-.171*squash-.057*lock
    p.headYaw=near*(-.447*wait-.416*promise-.241*wind-.416*flight+.352*proud)
    p.headPitch=.625*wait+.134*tap+.401*nod+.263*wind+.194*flight-.26*proud
    p.headRoll=near*(.171*wait-.094*promise+.147*flight-(.077+.123*variety)*proud)
    p.lookX=near*(-.822*wait-.791*promise-.46*wind+.83*proud)
    p.lookY=-.93*wait+.28*promise-.91*flight+.526*proud
    hand(p,inside,wait,spec.photo?.233:.19,(plush?.295:.238)+.026*tap,.063,1.37)
    hand(p,near,wait,.035,-.04,-.091,-.496)
    hand(p,near,promise,-.166,-.054,.121,.924)
    hand(p,inside,promise,.162,.274,-.025,-.212,'point',.074)
    both(p,wind,.034,-.026,-.085,-.71)
    both(p,beat(t,.418,.476,.506,.547),.036,.003,-.008,-1.27,'open',.113)
    hand(p,near,lock,-.388,spec.photo?.012:.062,spec.photo?.238:.199,1.364)
    hand(p,near,cross,.028,-.056,plush?.102:.141)
    hand(p,inside,lock,-.388,spec.photo?-.141:-.127,.213,1.654)
    hand(p,inside,cross,.006,-.158,.038)
    blink(p,accent(t,.382,.414,.443)+accent(t,.56,.588,.612))
    emote(p,'oops',wait)
    emote(p,'smile',promise)
    emote(p,'smug',wind+flight+proud)
  }
  if(spec.photo){
    p.headPitch*=human?.53:plush?.25:.33
    p.headRoll*=.58
    p.headYaw*=.67
  }
})
