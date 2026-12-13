import type {Act} from '../choreography/duet'
import {accent,arc,beat,blink,both,clamp,emote,hand,opposite,random,ramp} from '../choreography/motion'

export const frameAt=.168, tilt=.216, prim=.329, wink=.404, sprout=.457
export const puff=.517, cross=.571, stick=.625, fold=.704, gone=.778, land=.864
export const stop=1.268

// The reflection has tired of doing impressions. She takes the count's
// whiskers off the glass and returns them with a magnificent sneeze.
export const lookingGlass:Act=['Mirror rehearsal',({p,s,t,spec,victim})=>{
  const near=spec.cameraSide?(victim?opposite(spec.cameraSide):spec.cameraSide):s
  const far=opposite(near)
  const plush=spec.style==='festival',wood=!spec.style||spec.style==='court'
  const pride=random(spec.seed,4),flair=random(spec.seed,7)
  const arrive=ramp(t,.016,frameAt)
  const mirror=beat(t,.018,.17,.344,.416)
  const inspect=beat(t,.106,tilt,.239,.308)
  const flatter=beat(t,.228,prim,.353,.407)
  const blinkBoth=accent(t,.188,.214,.241)
  const adjust=plush?.32:1
  const glide=arc(t,.016,frameAt)
  const run=clamp(1-stop/Math.max(spec.distance,1))
  const step=ramp(t,fold,land)
  p.left.compact=p.right.compact=true
  p.side=0
  p.advance=victim?0:run*arrive+(1-run)*step
  // Split the missing distance when the queens start on adjacent tiles.
  const back=Math.max(0,stop-spec.distance)
  p.forward=-(victim?.48:.52)*back*arrive*(victim?1:1-step)
  p.lift=victim?0:(.058+.095*run)*glide
  p.aim=.35*mirror
  p.pitch=.029*inspect-.058*flatter
  p.roll=near*adjust*(-.089*inspect+.071*flatter)
  p.yaw=near*(.178*inspect-.102*flatter)
  p.stretch=1-.097*inspect+.118*flatter
  p.headYaw=near*(-.08*inspect+.187*flatter)
  p.headPitch=.113*inspect-.169*flatter
  p.headRoll=near*(-(.42+.171*pride)*inspect+.399*flatter)
  p.lookX=-near*.774*mirror
  p.lookY=.33*inspect-.26*flatter
  // Fan a palm by the ear. Offer the other cheek and tuck the first hand
  // away. The second pose gets an extra beat for the self-satisfied smile.
  hand(p,near,inspect,plush?.039:.065,.33,.088,-.41,'open')
  hand(p,far,inspect,-.018,-.066,-.057,-.71)
  hand(p,near,flatter,.048,-.079,-.122,-.726)
  hand(p,far,flatter,-.048,.17,.048,-.118,'open')
  blink(p,blinkBoth)
  emote(p,'smile',inspect)
  emote(p,'smug',flatter)
  if(victim){
    const wait=beat(t,.349,.413,.457,puff)
    const inhale=accent(t,.43,.49,puff)
    const blow=beat(t,.474,puff,.535,cross)
    const recoil=accent(t,puff,.557,.613)
    const laugh=beat(t,.557,.621,.687,.757)
    const hiccup=arc(t,.572,.638)+.63*arc(t,.638,.69)
    const duck=ramp(t,.68,gone)
    p.aim+=.156*wait+.458*blow+.303*recoil+.331*laugh
    p.yaw+=near*(.058*wait-.032*blow+.16*recoil-.223*laugh)
    p.roll+=near*(-.032*wait+.029*blow-.106*recoil+.069*hiccup)
    p.pitch+=-.113*inhale+.062*blow-.131*recoil+.159*duck
    p.stretch+=.15*inhale-.126*blow+.106*recoil-.14*hiccup-.28*duck
    p.lift+=.18*hiccup
    p.headPitch+=-.106*wait-.243*inhale-.237*blow-.213*recoil+.246*laugh
    p.headRoll+=near*(.204*wait+.117*blow-.397*recoil+.206*laugh)
    p.headYaw+=near*(.134*wait+.091*blow-.158*recoil+.094*laugh)
    p.lookX-=near*(.795*wait+.356*blow+.641*laugh)
    p.lookY+=.406*inhale+.593*recoil
    hand(p,near,wait,.044,-.064,-.033,-.754)
    hand(p,far,wait,-.018,-.048,-.074,-.621)
    both(p,blow,.009,-.048,-.129,-1.351,'open')
    hand(p,far,blow,-.033,-.045,-.034,.72,'fist')
    hand(p,near,laugh,.083,.106,.096,-.483,'open')
    hand(p,far,laugh,-.036,-.018,-.045,-.611,'fist')
    both(p,duck,.045,.076,-.027,-.5,'open')
    blink(p,Math.max(blow,.87*hiccup))
    emote(p,'smug',wait)
    emote(p,'oops',blow+inhale)
    emote(p,'smile',recoil+laugh+duck)
    p.scale=1-ramp(t,.676,gone)
  }else{
    const winkAt=beat(t,.352,wink,.428,.461)
    const discover=beat(t,.431,.477,puff,.547)
    const track=accent(t,puff,cross,stick)
    const catchIt=accent(t,.606,stick,.679)
    const sneeze=accent(t,stick,.665,.726)
    const jump=arc(t,fold,land)
    const splash=accent(t,.816,land,.921)
    const test=beat(t,.741,.841,.911,.983)
    const preen=accent(t,.867,.911,.984)
    p.aim+=.26*winkAt+.406*discover+.313*track+.21*catchIt
    p.yaw+=near*(-.108*winkAt+.085*discover-.185*track+.115*sneeze-.164*jump)
    p.roll+=near*(.068*winkAt-.071*discover+.04*track-.082*sneeze+.108*jump)
    p.pitch+=.076*winkAt-.091*discover-.046*track-.172*sneeze+.085*jump
    p.stretch+=.067*winkAt-.121*discover+.099*track-.144*catchIt+.094*sneeze+.09*jump-.163*splash+.068*preen
    p.lift+=(.41+.068*flair)*jump
    p.headPitch+=-.072*winkAt-.162*discover-.477*track+.126*catchIt-.195*sneeze+.311*jump+.107*test-.222*preen
    p.headYaw+=near*(.155*winkAt-.079*discover+.082*track+.115*sneeze-.286*jump+.19*test)
    p.headRoll+=near*(-.376*winkAt+.343*discover-.097*track+.307*sneeze-.197*jump-.05*test+.322*preen)
    p.lookX-=near*(.673*discover+.509*track+.633*jump-.4*preen)
    p.lookY+=.822*track-.841*sneeze-.21*jump-.572*test
    hand(p,near,winkAt,.07,.226,.057,-.463,'open')
    hand(p,far,winkAt,.025,-.054,-.042,-1.18)
    both(p,discover,.042,-.061,.037,-1.072,'open')
    both(p,track,.031,.107,-.016,-.711,'open')
    hand(p,far,beat(t,.348,.408,.586,.63),-.096,-.018,-.094,.298,'fist')
    both(p,sneeze,-.016,.124,-.081,-1.09,'open')
    both(p,jump,.078,.112,-.118,-1.618,'open')
    hand(p,near,test,.097,wood?.174:.151,.084,-.053,'point')
    hand(p,far,test,-.047,-.066,-.044,-.935)
    hand(p,near,preen,.017,.021,-.065,-.47,'open')
    blink(p,Math.max(winkAt,catchIt,splash))
    emote(p,'smug',winkAt)
    emote(p,'shock',discover+track)
    emote(p,'oops',catchIt+sneeze+jump)
    emote(p,'smug',test)
  }
  if(plush){
    // Clear the plush headdress on the way to each cheek, then tuck the
    // large mittens inside the file as the Queen rocks back in surprise.
    const spread=beat(t,.082,.164,.759,.951)
    const room=beat(t,.067,.144,.74,.825)
    both(p,spread,.091,-.048,-.057,-.013,undefined,-.146)
    hand(p,near,inspect,-.019,-.066,-.052)
    both(p,accent(t,.104,.145,.188),.039,-.025,-.012)
    if(victim){
      p.forward+=.063*accent(t,.537,.562,.587)
      hand(p,near,beat(t,.355,.408,.479,.553),-.091,0,0)
    }else{
      p.forward+=.019*room+.056*beat(t,.452,.48,.584,.618)
      p.pitch+=.019*beat(t,.444,.497,.529,.583)
      p.side=near*(.107*beat(t,.402,.449,.592,.643)+.024*accent(t,.59,.607,.628)+.065*beat(t,.617,.633,.657,.686))
      hand(p,near,beat(t,.431,.465,.642,.691),-.034,-.094,-.037)
      hand(p,near,accent(t,.617,.641,.668),-.027,-.047,.052,.267,'fist')
      hand(p,near,beat(t,.646,.661,.71,.729),-.028,-.058,-.061,.5,'fist')
      hand(p,near,beat(t,.777,.869,.958,.988),.086,-.083,-.055)
      hand(p,far,accent(t,.911,.943,.986),.053,-.033,-.016)
    }
    hand(p,far,beat(t,.216,.267,.382,.446),.013,-.086,-.146,.387)
    hand(p,far,flatter,.034,.074,.111,-.19,undefined,-.109)
  }
  p.lookX=clamp(p.lookX,-1)
  p.lookY=clamp(p.lookY,-1)
  if(spec.photo){
    p.headPitch*=.52
    p.headYaw*=.62
    p.headRoll*=.54
  }
}]
