import type { Pose, Side } from '../choreography/model'
import { accent, beat, blink, emote, hand, opposite, wave } from '../choreography/motion'

/** Turn the sole out to the audience on both high steps. */
export const footSweep=(t:number)=>beat(t,.282,.344,.385,.437)+beat(t,.48,.533,.584,.649)

/** The king sends his boot to test the ice. It takes the lead. */
export function testIce(p:Pose,s:Side,t:number,hold:number) {
  const cuff=beat(t,.014,.123,.825,.954)
  const tap=accent(t,.153,.256,.333)
  const recoil=accent(t,.267,.365,.469)
  const heel=accent(t,.38,.476,.548)
  const march=accent(t,.483,.567,.658)
  const stamp=accent(t,.563,.658,.747)
  const tug=beat(t,.444,.562,.685,.809)
  const inspect=beat(t,.043,.172,.279,.359)
  const brace=beat(t,.642,.702,.854,.938)
  const land=beat(t,.721,.791,.852,.953)
  p.aim=0
  p.pitch*=.38
  p.roll=s*(.063*inspect+.112*recoil+.107*tug-.046*land)
  p.left.compact=p.right.compact=true
  // Bend from the elbow with knuckles down inside the cuff.
  hand(p,s,cuff,.067-.023*tug+.071*tap+.033*recoil+.061*stamp+.036*brace,
    .148-.366*tap+.059*recoil-.307*heel-.029*march-.441*stamp-.065*land,
    .256-.021*tug+.071*tap+.034*stamp+.023*brace,-2.936,'fist',-.395)
  hand(p,opposite(s),cuff,-.143+.104*recoil+.072*tug,.102+.237*recoil+.232*tug,
    .118-.129*tug,-.77+.58*tug,'fist')
  hand(p,opposite(s),inspect,.036,.014,.021,.01,'point')
  hand(p,opposite(s),Math.max(recoil,tug),-.024,.012,.015,.16,'open',-.134)
  p.headYaw=s*(.32*inspect+.187*recoil+.264*tug+.42*land)
  p.headPitch+=.331*inspect-.118*recoil+.217*tug+.268*land
  p.headRoll+=s*(.149*inspect-.214*recoil-.146*tug+.169*land)
  p.lookX=s*(.814*cuff-.277*tug)
  p.lookY=-.712*inspect+.183*recoil-.945*tug-.619*land
  emote(p,'smug',hold)
  emote(p,'oops',inspect)
  emote(p,'shock',Math.max(recoil,tug))
  emote(p,'scared',land)
  blink(p,accent(t,.647,.676,.715))
}

/** A regal promenade ends with the king hiding behind the crook. */
export function braveStorm(p:Pose,s:Side,t:number,hold:number) {
  const raise=beat(t,.011,.152,.853,.973)
  const pride=beat(t,.042,.211,.389,.467)
  const buffet=beat(t,.316,.392,.474,.509)*wave(t,9.1)
  const gust=beat(t,.389,.507,.594,.731)
  const tug=accent(t,.498,.626,.788)
  const hide=beat(t,.61,.762,.846,.955)
  p.aim=0
  p.pitch*=.45
  p.pitch+=-.094*pride+.049*gust-.086*hide
  p.roll=s*(.068*pride+.05*buffet-.109*tug-.143*hide)
  p.stretch-=.133*hide
  p.left.compact=p.right.compact=true
  hand(p,s,raise,.086-.006*gust-.081*hide,.284+.048*pride+.023*buffet+.073*tug+.191*hide,
    .139+.025*gust+.119*hide,-.078-.467*gust+.269*hide,'fist')
  hand(p,opposite(s),raise,-.183+.182*gust+.129*hide,.078+.265*gust+.024*hide,
    .123-.101*gust-.061*hide,-.989+.654*gust+.915*hide,'fist')
  hand(p,opposite(s),Math.max(gust,hide),.014,.014,.008,0,'open')
  p.headPitch+=-.183*pride-.27*gust-.112*tug-.074*hide
  p.headRoll+=s*(.131*pride-.241*gust+.171*tug-.149*hide)
  p.headYaw=s*(-.165*pride+.303*gust+.203*tug-.441*hide)
  p.lookX=s*(-.353*pride+.84*gust+.655*tug-.782*hide)
  p.lookY=.429*pride+.923*gust+.507*hide
  emote(p,'smug',hold)
  emote(p,'shock',Math.max(gust,tug))
  emote(p,'scared',hide)
  blink(p,accent(t,.472,.515,.578)+accent(t,.709,.749,.797))
}
