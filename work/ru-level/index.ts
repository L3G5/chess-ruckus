import type {Act} from '../choreography/duet'
import {accent,arc,beat,blink,both,clamp,emote,hand,opposite,phase,ramp,random} from '../choreography/motion'
import {duck,floor,land,stop,touch,trim} from './marks'

export const boundary:Act=['Boundary dispute',({p,s,t,spec,victim})=>{
  const near=spec.cameraSide?(victim?opposite(spec.cameraSide):spec.cameraSide):s
  const far=opposite(near)
  const wood=!spec.style||spec.style==='court'
  const plush=spec.style==='festival'
  const human=!wood&&!plush
  const woodenPrint=wood&&spec.photo
  const busy=spec.crowded!==false
  const brace=beat(t,.108,.222,.286,.377)
  const tap=accent(t,touch,.291,.33)
  const slam=accent(t,.445,floor,.534)
  const follow=ramp(t,.476,stop)
  const peer=beat(t,.511,.567,.602,.653)
  const stare=beat(t,.173,.261,.414,.496)
  p.left.compact=p.right.compact=true
  if(victim){
    // He stretches to his full height for the inspection, takes a little
    // off, then pulls in an entire floor when the inspector raises a finger.
    const approach=ramp(t,.023,.2)
    const pride=beat(t,.022,.212,.436,floor)
    const trimOff=ramp(t,.335,trim)
    const wind=accent(t,.39,.44,.483)
    const drop=phase(t,.442,floor)
    const lower=drop*drop
    const settle=arc(t,floor,.547)
    const obey=ramp(t,.609,duck)
    const count=beat(t,.325,.38,.449,.503)
    const ask=beat(t,.059,.168,.336,.42)
    const alarm=beat(t,.462,.505,.533,.593)
    p.aim=approach*.873
    p.yaw=near*(.592*approach+.007*peer+.345*obey)
    p.pitch=.053*brace+.16*peer-.064*alarm+.154*obey
    p.stretch=1+(plush?.319:.421)*pride-.098*trimOff+.052*wind
      -(human?.102:plush?.123:.193)*lower-.052*slam+.057*settle-(human?.073:.117)*obey
    p.scale=1-ramp(t,.646,.742)
    p.headYaw=near*(.292*ask-.12*count+.31*alarm+.133*peer+.227*obey)
    p.headPitch=-.143*ask-.103*stare+.169*tap+.162*trimOff-.315*wind
      -.231*lower-(human?.535:plush?.276:.357)*peer+.352*obey
    p.headRoll=near*(.216*ask-.167*count-.242*alarm+.127*peer)
    p.lookX=near*(.759*ask-.84*follow)
    p.lookY=.78*stare+.56*peer-.78*obey
    if(spec.photo){
      p.headPitch*=plush?.17:.45
      p.headYaw*=.54
      p.headRoll*=.43
    }
    hand(p,far,brace,woodenPrint?.081:plush?.045:-.065,human?.098:.017,human?.186:woodenPrint?.047:.096,-.477,'open')
    hand(p,near,ask,.045,.063,.131,-1.46,'open')
    hand(p,near,count,.046,-.073,.081,-.314)
    both(p,alarm,busy?.038:.101,.048,-.097,-1.59,'open')
    both(p,peer,.024,-.038,.047,-.251)
    both(p,obey,woodenPrint?.028:-.061,woodenPrint?-.072:-.018,.148,-.716)
    if(human){
      hand(p,far,beat(t,.295,.373,.44,.486),.026,-.062,.13,-.708)
      hand(p,far,beat(t,.517,.562,.616,.66),.053,-.093,.016,-.826)
    }
    blink(p,.76*tap+slam+obey)
    emote(p,'smug',pride)
    emote(p,'oops',count)
    emote(p,'shock',lower)
    emote(p,'sad',obey)
    return
  }

  // A flourish of the near hand sets the level down. His other palm
  // stops the taller colleague. One finger specifies the exact amount.
  const charge=accent(t,0,.058,.126)
  const toss=beat(t,.042,.137,.163,.273)
  const glide=arc(t,.054,.248)
  const step=ramp(t,.668,land)
  const receive=beat(t,.589,.674,.722,.809)
  const check=beat(t,.619,.682,.72,.82)
  const certify=beat(t,.741,.816,.871,.97)
  const landing=accent(t,.737,.803,.924)
  const order=beat(t,.293,.373,.46,.538)
  const aim=beat(t,.004,.123,.729,.888)
  const spark=random(spec.seed,6)
  const gap=.994
  p.advance=clamp(1-gap/Math.max(1,spec.distance))*ramp(t,.034,.242)*(1-step)+step
  p.aim=.872*aim
  p.yaw=near*(.483*aim+.188*toss+.059*peer+.283*certify)
  p.stretch=1-.109*charge+.058*glide-.081*tap-.068*stare+(human?.158:.084)*follow*(1-ramp(t,.702,.826))
    -.126*landing
  p.pitch=-.062*charge+.064*glide+.046*brace-.042*order-.11*slam+.206*peer+.168*check
  p.roll=near*(.041*charge-.082*slam+.076*certify)
  p.headYaw=near*(.331*brace+.28*order+.109*peer+.159*toss+.221*check+.27*certify)
  p.headPitch=-.228*stare+.171*tap-.145*order+.187*slam-(human?.759:plush?.492:.575)*peer+.479*check-.14*certify
  p.headRoll=near*(-.19*brace+.197*order-.247*slam+.289*peer-(.194+.215*spark)*certify)
  p.lookX=near*(.882*follow-.731*stare)*aim
  p.lookY=.745*stare+.678*peer-.808*check
  if(spec.photo){
    p.headYaw*=.43
    p.headPitch*=plush?.16:.54
    p.headRoll*=.48
  }
  hand(p,near,toss,.121,.266,-.092,-.294)
  hand(p,far,brace,woodenPrint?.058:plush?.069:-.044,human?.121:plush?-.014:.016,human?.156:woodenPrint?.043:.092,-.346,'open')
  hand(p,near,order,plush?.105:.076,human?.14:.071,.078,-.038,'point',.122)
  hand(p,far,order,.081,-.033,.084,-.865)
  both(p,slam,.025,-.038,-.074,-.836,'open')
  hand(p,far,peer,-.016,.018,.127,-.367)
  hand(p,near,receive,.094,.194,-.147,-.536)
  hand(p,far,check,.033,-.105,.064,-.159)
  hand(p,near,certify,plush?.107:.066,.076+.067*spark,plush?.16:.123,-.292,'point',.127)
  if(human){
    hand(p,near,beat(t,.45,.52,.555,.617),.062,.026,-.166,-.32)
    hand(p,far,beat(t,.001,.063,.106,.166),.053,.033,.153,-.595)
  }
  if(plush){
    hand(p,near,beat(t,.144,.207,.26,.321),.047,-.066,.067)
    hand(p,far,beat(t,.112,.142,.164,.198),.038,-.023,.018)
  }
  blink(p,charge+.94*tap+slam+.86*landing)
  emote(p,'angry',brace+order)
  emote(p,'shock',slam+peer)
  emote(p,'oops',check)
  emote(p,'smug',certify)
}]
