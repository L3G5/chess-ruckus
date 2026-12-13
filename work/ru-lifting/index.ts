import type {Act} from '../choreography/duet'
import type {MoveSpec,Pose,Side} from '../choreography/model'
import {accent,arc,beat,blink,both,clamp,emote,finish,glove,hand,opposite,ramp,random,TAU} from '../choreography/motion'
import {advance,back,carry,first,flex,hoist,land,mark,mop,second,slip,stoop,toss,wipe} from './marks'

// Invert the pose of the torso. One wrist lands under the rim of the
// tower. The other drives the sliding shaft in front of it.
function reach(p:Pose,spec:MoveSpec,side:Side,weight:number,x:number,y:number,z:number,hold:boolean){
  if(!weight)return
  const felt=spec.style==='festival',wood=!spec.style||spec.style==='court'
  const size=wood||felt?1:1.027
  const stretch=1+(p.stretch-1)*(felt?1:wood?.68:.73)
  const pitch=wood?p.pitch-.08*Math.sin(p.pitch):p.pitch
  const roll=wood?p.roll-.08*Math.sin(p.roll):p.roll
  const h=y-finish({...p},'q').lift
  const across=x*Math.cos(p.yaw)-z*Math.sin(p.yaw)
  const ahead=x*Math.sin(p.yaw)+z*Math.cos(p.yaw)
  const up=h*Math.cos(pitch)+ahead*Math.sin(pitch)
  const palm=(across*Math.cos(roll)+up*Math.sin(roll))*Math.sqrt(stretch)/size
  const rise=(up*Math.cos(roll)-across*Math.sin(roll))/stretch/size
  const depth=(ahead*Math.cos(pitch)-h*Math.sin(pitch))*Math.sqrt(stretch)/size
  hand(p,side,weight,side*palm-(felt?.3:wood?.325:.31),rise-(felt?.381:.37),depth-(felt?.097:.1),
    hold?-1.591:-.233,hold?'open':'fist')
  if(hold)glove(p,side).cup=weight*(wood||felt?-1.571:-1.411)
}

export const lifting:Act=['Heavy lifting',({p,s,t,victim,spec})=>{
  const near=spec.cameraSide?(victim?opposite(spec.cameraSide):spec.cameraSide):s
  const far=opposite(near)
  const felt=spec.style==='festival',wood=!spec.style||spec.style==='court'
  const pride=random(spec.seed,17),grace=random(spec.seed,6)
  // A queen travels whole squares on a rank or file. On a diagonal
  // bystanders sit only half a diagonal from the path. Step back,
  // tuck in the mop elbow and lead with the supporting hand.
  const diagonal=!Number.isInteger(spec.distance)
  const extra=diagonal?.143:0
  const turn=ramp(t,.019,.176)
  const show=beat(t,.079,.184,flex,.306)
  const dip=accent(t,.208,stoop,.422)
  const high=beat(t,.325,hoist,.617,.703)
  const stop=accent(t,.372,hoist,.458)
  const scrub=wipe(t)
  const wind=accent(t,second,.616,toss)
  const up=accent(t,.615,toss,.708)
  const stare=beat(t,.441,.489,.582,.627)
  const air=arc(t,toss,.776)
  p.side=0
  p.left.compact=p.right.compact=true

  if(victim){
    // A lesson in lifting. Chest out, bend the knees ... the knees
    // belong to the lecturer. Both eyes start tracking the mop.
    const point=accent(t,.04,.098,.15)
    const alarm=beat(t,.328,.407,.445,.509)
    const wobble=accent(t,.434,.463,first)-accent(t,first,back,second)
    const stagger=accent(t,.519,.551,.588)
    p.aim=turn
    p.yaw=near*(.522*turn+.197*show-.128*dip+.248*alarm+.146*wobble+.317*stare+.23*up+TAU*ramp(t,toss,.771))
    p.pitch=-.071*show-.084*dip+.032*alarm
    p.roll=near*(.062*point-.105*show+.081*dip+.031*wobble+.219*air)
    p.stretch=1+.152*show-.191*dip+.118*stop-.105*stagger-.118*wind+.136*air
    p.lift=carry(spec,t)
    p.scale=1-ramp(t,toss,.773)
    p.headYaw=near*(.364*point+.549*show+.277*dip+.37*alarm+.422*stare-.315*scrub+.17*air)
    p.headPitch=-.191*show+.237*dip-.249*stop+.499*stare+.128*wind-.212*air
    p.headRoll=near*(.194*point-.193*show+.186*dip+.157*alarm+.423*wobble+.354*wind-.301*air)
    p.lookX=near*(.382*show-.636*dip+.529*alarm+.761*stare-1.573*scrub)
    p.lookY=.814*show-.924*dip+.982*alarm-.926*stare-.737*wind+.955*air
    hand(p,near,point,.091,.079,-.053,-.788,'point')
    both(p,show,.132,.293+.036*pride,-.142,.148,'fist',.14)
    both(p,dip,.071,-.095,.018,-.76)
    both(p,alarm,.117,.215,-.11,-1.111,'open')
    hand(p,far,stare,.114,.163,-.067,-.655,'open')
    hand(p,near,stare,.108,-.043,.049,-1.311,'point')
    hand(p,near,stare*scrub,-.047,-.051,.073,.641)
    both(p,wind,.057,-.054,.034,-1.09)
    both(p,up+air*.57,.083,.208,-.084,-.719,'open')
    if(felt){
      hand(p,near,accent(t,.094,.138,.176),.046,-.017,-.039)
      hand(p,far,accent(t,.422,.457,.486),.056,-.063,-.025)
    }
    blink(p,Math.max(dip,stagger,wind))
    emote(p,'smug',point+show)
    emote(p,'angry',dip)
    emote(p,'shock',alarm)
    emote(p,'scared',stare+wind+air)
  }else{
    // The queen hardly notices the weight. Watch the floor first,
    // glance up at the tower and step straight onto the wet patch.
    const arrive=ramp(t,.029,.202)
    const advanceTo=clamp(1-(mark+extra)/Math.max(spec.distance,.01))
    const keen=accent(t,.032,.157,.242)
    const bend=beat(t,.162,.281,.317,.41)
    const inspect=beat(t,.388,.458,.617,.676)
    const flick=accent(t,.617,.672,.754)
    const slide=advance(t)
    const skid=accent(t,.729,slip,.853)
    const thud=accent(t,.809,land,.924)
    const dignity=beat(t,.853,.9,.928,.993)
    const strut=beat(t,.698,.751,.901,.988)
    const brace=beat(t,.107,.241,toss,.746)
    const wash=beat(t,.259,.398,.697,.784)
    const brow=accent(t,.847,.895,.986)
    p.aim=turn*(1-ramp(t,.914,.995))
    p.advance=advanceTo*arrive*(1-slide)+slide
    p.lift=(.079+.139*advanceTo)*arc(t,.025,.205)+(.166+.087*grace)*arc(t,.738,land)
    if(diagonal)p.lift+=(felt?.086:.114)*arc(t,.713,.805)
    p.yaw=near*(.541*p.aim+.074*keen+.224*brace-.175*scrub-(diagonal?.331:0)*wash+.336*strut+.153*skid)
    p.pitch=.067*keen+.185*bend-.066*stop+.063*scrub+.073*wind-.167*flick-.204*skid
    p.roll=near*(-.057*keen+.086*show-.074*bend+.061*stop-.055*scrub+.071*flick-.369*skid)
    p.stretch=1+.058*keen-.206*bend+.086*stop-.048*scrub-.073*wind+.109*flick+.109*skid-.224*thud+.071*dignity
    p.headPitch=.129*keen-.138*show+.267*bend-.321*stop+.338*inspect-.488*flick-.127*skid+.218*thud-.272*dignity
    p.headRoll=near*((.299+.136*pride)*keen-.14*show-.17*dip+.227*stop-.215*scrub+.197*wind-.207*skid+.121*dignity)
    p.headYaw=near*(.271*keen+.373*show-.123*bend+.297*stop+.36*inspect+.013*scrub+.103*flick+.469*skid+.595*dignity)
    p.lookX=near*(.513*keen-.612*show-.296*bend+.54*inspect-1.337*scrub-.765*flick+.846*skid-.71*dignity)
    p.lookY=.244*show-.8*bend+.93*stop-.821*inspect+.914*flick-.917*skid+.83*dignity
    if(diagonal&&felt){
      p.pitch-=.096*bend
      p.headPitch-=.114*bend
      p.roll+=near*(.137*skid+.157*accent(t,.715,.751,.779))
      p.headRoll+=near*.175*skid
      p.headPitch+=.116*skid
    }
    // The plain glove, mitten and fingers have different depths.
    // Seat the uppermost knuckle against the pad under the plinth.
    const h=carry(spec,Math.min(t,toss))-(felt?.084:wood?.068:.046)+.028*dip+.011*accent(t,first,back,second)
    const underneath=ramp(t,wood||felt?.298:.271,.352)
    reach(p,spec,far,brace,.069*near,Math.max(felt?.107:wood?.087:.108,h),mark+extra-.593+.391*underneath,true)
    hand(p,near,show*(1-wash),.065,-.027,-.133,-.521,'fist')
    const clean=mop(t)
    if(diagonal)reach(p,spec,near,wash,near*(.181-.035*scrub),.486-.084*scrub,.449+.157*scrub,false)
    else reach(p,spec,near,wash,near*clean.wristX,clean.wristY,clean.wristZ,false)
    // The frantic grab for balance turns into the same proud bicep
    // the rook showed off before the lift.
    both(p,skid,.139,.273,-.121,-.796,'open')
    hand(p,near,thud,.095,.042,-.103,-.733)
    hand(p,far,thud,.081,-.078,.057,-.678)
    hand(p,far,dignity,.131,.264,-.125,.229,'fist',.175)
    hand(p,near,brow,.053,-.037,-.109,-.866)
    if(diagonal){
      hand(p,near,accent(t,.703,.736,.771),.033,-.092,-.041)
      if(felt)hand(p,far,accent(t,.689,.738,.781),-.028,-.279,.162)
    }
    if(spec.photo||felt){
      hand(p,near,accent(t,.235,.338,.417),diagonal?.013:.106,-.158,.019)
      if(felt){
        hand(p,near,wash,.017,-.039,.036)
        hand(p,far,beat(t,.019,.049,.09,.151),.093,-.085,-.077)
        hand(p,far,accent(t,.208,.271,.312),0,0,-.059)
        hand(p,far,accent(t,.682,.708,.752),diagonal?.027:.085,-.085,-.029)
        hand(p,near,accent(t,.722,.754,.79),.133,-.135,-.11)
        hand(p,near,accent(t,.79,.82,.852),.056,-.067,-.044)
        // Lower the oversize felt crown as the queen looks up at the load.
        p.headPitch+=.484*flick+.26*stop
        p.headRoll-=near*(.134*stop+.083*flick)
        hand(p,far,accent(t,.878,.919,.954),.021,-.031,-.026)
        hand(p,far,accent(t,.916,.962,.998),.063,-.095,-.04)
        if(!diagonal)hand(p,far,accent(t,.721,.752,.781),.057,-.087,-.041)
        const end=beat(t,.676,.739,.854,.942)
        hand(p,near,end,.01,-.081,-.143)
        hand(p,far,end,.013,-.064,-.121)
      }
    }
    blink(p,Math.max(keen,stop,thud,dignity*.42))
    emote(p,'smug',show+high)
    emote(p,'angry',bend+inspect)
    emote(p,'smile',flick)
    emote(p,'shock',skid)
    emote(p,'oops',thud)
    emote(p,'smug',dignity)
  }
  p.lookY=clamp(p.lookY,-1)
  p.lookX=clamp(p.lookX,-1)
  if(spec.photo){
    p.headPitch*=felt?.29:.38
    p.headRoll*=.34
    p.headYaw*=victim?.38:.51
  }
}]
