import type {Routine} from '../choreography/routines'
import {accent,arc,beat,blink,both,emote,hand,opposite,ramp,wave} from '../choreography/motion'

// Worry about the appliance at home. The one under the pawn's arm is
// happily building pressure. A tentative puff sends it one short step.
export const steamPulse=(t:number)=>accent(t,.222,.304,.396)+accent(t,.414,.503,.654)
export const ironDash:Routine=['Full steam ahead',831,({p,s,t,prep,land,recover})=>{
  const show=beat(t,.024,.176,.857,.994)
  const worry=beat(t,.084,.175,.342,.536)
  const charge=accent(t,.283,.419,.491)
  const puff=steamPulse(t)
  const blow=arc(t,.464,.789)
  const turn=accent(t,.739,.876,.981)
  p.aim=p.faceFront=.949*show
  p.advance=.189*ramp(t,.189,.366)+.811*ramp(t,.45,.771)
  p.side=s*(.064*worry+.061*charge-.123*blow)
  p.lift=.114*arc(t,.191,.352)+.417*blow
  p.pitch+=.084*prep+.192*charge-.391*blow+.117*land
  p.roll+=s*(.148*worry+.058*puff-.237*blow)
  p.headYaw=s*(.983*worry-.42*blow+.638*turn)
  p.headPitch+=.263*charge-.168*puff+.162*turn
  p.headRoll+=s*(.135*worry-.162*turn)
  p.stretch+=.096*worry-.167*charge+.135*blow
  p.lookX=s*(.927*worry-.62*blow+.978*turn)
  p.lookY=-.908*charge+.612*blow-.672*turn
  hand(p,s,show,.128-.093*blow+.043*turn,.051+.087*puff+.067*turn,.126+.069*charge,-.351-.327*worry,'fist')
  hand(p,opposite(s),worry,.129,.21,.149,-.521,'point')
  hand(p,opposite(s),blow,.207,.235,.035,-1.347,'open')
  hand(p,opposite(s),recover,.041,.11,.135,.12,'open')
  emote(p,'oops',worry)
  emote(p,'angry',charge)
  emote(p,'shock',puff+blow)
  emote(p,'scared',turn)
  blink(p,accent(t,.404,.457,.527)+accent(t,.732,.791,.838))
}]

// Walk straight while checking first one diagonal, then the other.
// Even the palm that holds the lunch out to the audience is empty.
export const pourSalt=(t:number)=>beat(t,.178,.297,.55,.689)
export const shakeSalt=(t:number)=>wave(t-.281,7.489)*beat(t,.202,.279,.572,.625)
export const saltLunch:Routine=['Lunch for one',849,({p,s,t,land,recover})=>{
  const pour=pourSalt(t),shake=shakeSalt(t)
  const show=beat(t,.022,.198,.828,.997)
  const palm=beat(t,.124,.269,.768,.951)
  const check=accent(t,.037,.167,.343)-accent(t,.514,.664,.793)
  const slump=accent(t,.63,.79,.956)
  p.aim=p.faceFront=.955*show
  p.advance=.61*ramp(t,.116,.327)+.105*ramp(t,.341,.641)+.285*ramp(t,.65,.789)
  p.side=s*(.146*check-.024*shake)
  p.lift=.073*arc(t,.13,.327)+.123*arc(t,.656,.789)
  p.headYaw=s*(.826*check-.184*pour)
  p.headPitch+=.253*pour+.139*slump-.096*recover
  p.headRoll+=s*(.085*shake+.142*slump)
  p.pitch+=.122*pour+.109*slump
  p.roll-=s*(.173*check+.048*shake+.141*land)
  p.stretch+=.034*shake-.126*slump
  p.lookX=s*(.889*check-.284*pour)
  p.lookY=-.788*pour-.759*slump+.482*recover
  hand(p,s,show,.114-.109*pour,.065+.165*pour+.051*shake,.136+.122*pour,-.35+1.48*pour+.223*shake,'fist')
  hand(p,opposite(s),palm,-.108+.154*slump+.123*ramp(t,.742,.89),-.016+.087*slump,.257,-.114-.812*slump,'open')
  emote(p,'smile',show)
  emote(p,'oops',pour)
  emote(p,'sad',slump+recover)
  blink(p,accent(t,.481,.535,.594))
}]

// One for the road and one for the bird. The bird takes the whole roll.
// A late second tug sets the pawn down on its destination.
export const steal=(t:number)=>beat(t,.358,.496,.749,.862)
export const tug=(t:number)=>arc(t,.465,.789)
export const followCrumbs:Routine=['Follow the pigeon',877,({p,s,t,land,recover})=>{
  const show=beat(t,.01,.169,.88,.989)
  const offer=beat(t,.093,.253,.362,.523)
  const grab=accent(t,.332,.446,.547)
  const taken=steal(t),air=tug(t)
  const reach=accent(t,.631,.763,.876)
  p.aim=p.faceFront=.946*show
  p.advance=.33*ramp(t,.118,.287)+.18*ramp(t,.283,.423)+.49*ramp(t,.507,.788)
  p.lift=.143*arc(t,.116,.277)+.08*arc(t,.281,.405)+.253*air
  p.side=s*(.142*air-.106*grab)
  p.roll-=s*(.242*air-.183*grab-.098*land)
  p.pitch+=.104*offer+.187*grab-.286*air
  p.stretch+=.162*air-.11*grab
  p.headPitch+=.154*offer-.382*taken
  p.headYaw=s*(.437*offer+.512*taken+.227*recover)
  p.headRoll+=s*.214*recover
  p.lookX=s*(.684*show+.186*air)
  p.lookY=-.583*offer+.963*taken
  hand(p,s,show,.117+.039*grab,.062+.238*taken-.049*land,.175+.063*offer,-.725-.412*taken,t>.661?'open':'fist')
  hand(p,opposite(s),offer,.036,.018,.214,-.707,'open')
  hand(p,opposite(s),air,.083,.119,.143,-.64,'point')
  both(p,reach,.041,.063,.046,-.213,'open')
  emote(p,'smile',offer)
  emote(p,'shock',grab+air)
  emote(p,'angry',reach)
  emote(p,'sad',recover)
  blink(p,accent(t,.364,.416,.47))
}]
