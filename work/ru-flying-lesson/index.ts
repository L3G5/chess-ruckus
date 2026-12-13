import type {Act} from '../choreography/duet'
import type {Pose} from '../choreography/model'
import {accent,arc,beat,blink,both,emote,hand,opposite,phase,ramp,random} from '../choreography/motion'

export const start=.126, inverted=.257, level=.365, launch=.404, impact=.5
export const pin=.544, silk=.569, tug=.604, gone=.739, land=.749, palm=.843

// During a roll the fuselage rotates about its axle. The usual piece rig
// rolls around the base, then raises it to clear the board in finish().
// Subtract that automatic rise before asking for a height above the tile.
function axle(p:Pose,wood:boolean){
  const a=p.roll-(wood?.08*Math.sin(p.roll):0)
  const offset=.52*Math.sin(a)*p.scale
  p.side+=Math.cos(p.yaw)*offset
  p.forward=(p.forward??0)-Math.sin(p.yaw)*offset
  const c=Math.cos(p.roll)
  const edge=Math.max(0,.317*Math.abs(Math.sin(p.roll))/Math.sqrt(p.stretch)-.001*c*p.stretch)
  p.lift+=(.52*(1-Math.cos(a))-edge-1.04*Math.max(0,-c))*p.scale
}

export const flyingLesson:Act=['Flying lesson',({p,s,t,spec,victim})=>{
  const near=spec.cameraSide?(victim?opposite(spec.cameraSide):spec.cameraSide):s
  const far=opposite(near)
  const spin=(victim?far:near)*(random(spec.seed,3)<.5?1:-1)
  const wood=!spec.style||spec.style==='court', plush=spec.style==='festival'
  const human=!wood&&!plush, photo=spec.photo
  const gust=random(spec.seed,7), nerve=random(spec.seed,9)
  p.left.compact=p.right.compact=true
  if(victim){
    // Admire the inverted pass. Copy the pilot's open arms, wind up, then
    // do precisely half of the demonstration. Wait on the helmet.
    const watch=ramp(t,.033,.203)
    const copy=beat(t,.214,.306,.344,.405)
    const bend=accent(t,.317,.39,.436)
    const kick=ramp(t,launch-.008,.482)
    const tuck=beat(t,.362,.412,.525,.589)
    const bump=accent(t,.47,impact,.536)
    const caught=ramp(t,.553,tug)
    const fly=phase(t,.554,.73)
    const flail=accent(t,.555,.596,.645)+accent(t,.653,.679,.728)
    const hang=beat(t,.541,.582,.682,.746)
    const balance=accent(t,.572,.608,.669)-.69*accent(t,.612,.674,.712)
    const turn=ramp(t,.243,.382)
    p.aim=ramp(t,.04,.195)
    p.yaw=near*(.47*watch+.92*turn)
    p.pitch=0
    p.roll=spin*Math.PI*kick+near*(.24+.119*nerve)*balance
    p.headYaw=near*(-.319*watch+.759*kick+.163*hang)
    p.headPitch=-.32*watch+(plush?.77:.61)*kick+(photo?(wood?0:.266):.548)*hang
    p.headRoll=near*(.302*copy-.161*bend+.221*balance)
    p.lookX=-near*(.746*watch-1.37*kick)
    p.lookY=.757*watch-.92*kick+.417*hang
    const helmet=wood?.909:plush?.91:spec.style==='modern'?1.031:.861
    p.stretch=1+.069*copy-.118*bend+(helmet-1)*kick+.087*caught
    p.scale=1-ramp(t,.639,gone)
    const spring=arc(t,.389,impact)
    p.lift=(spec.crowded?.921:.262)*spring+.055*accent(t,impact,.511,.529)
      +(1.435+gust*.098)*(1-(1-fly)**2)+1.04*(1-p.scale)
    axle(p,wood)
    p.forward=(p.forward??0)-.192*ramp(t,.629,.728)
    if(plush&&photo){
      const room=.098*beat(t,.402,.455,.642,.694)
      p.side-=Math.sin(p.yaw)*room
      p.forward-=Math.cos(p.yaw)*room
    }
    if(wood)both(p,beat(t,.053,.149,.225,.301),.041,-.023,-.021)
    both(p,copy,spec.crowded?.063:.198,.143,.015,-1.293,'open')
    both(p,tuck,.029,-.073,.064,-.82)
    both(p,caught,.214,.231,-.079,-1.092,'open',.075)
    if(plush)both(p,accent(t,.529,.564,.598),.067,-.037,-.036)
    hand(p,near,flail,.037,.153,.131,-.691,'open')
    hand(p,far,flail,.016,-.163,.073,.244,'open')
    blink(p,bump)
    emote(p,'smile',watch)
    emote(p,'scared',tuck)
    emote(p,'shock',kick)
  }else{
    // Stay broadside to the audience through the two half turns, then
    // bank in towards the pupil and make room for the reply.
    const bow=accent(t,0,.078,.146)
    const rise=phase(t,.077,.196)
    const roll=ramp(t,.143,inverted)+ramp(t,inverted,level)
    const wings=beat(t,.071,.185,.317,.416)
    const lean=beat(t,.344,.431,.573,.673)
    const inspect=beat(t,.407,.503,.545,.617)
    const shock=beat(t,.551,.592,.644,.723)
    const lift=beat(t,.598,.674,.719,land)
    const lower=phase(t,.648,land)
    const bump=accent(t,.706,land,.803)
    const sigh=beat(t,land,palm,.887,.986)
    p.advance=.336*ramp(t,.113,.372)+.664*ramp(t,.648,land)
    p.lift=(1.547+.071*gust)*(1-(1-rise)**2)*(1-lower**2.8)
    p.aim=beat(t,.026,.138,.895,.985)
    p.yaw=near*(1.332*beat(t,.023,.13,.327,.448)+.604*beat(t,.328,.454,.666,.77)+1.264*beat(t,.663,.767,.895,.985))
    p.pitch=-.089*bow+.214*lean-.322*shock-.184*lift+(plush?-.044:.066)*sigh
    p.roll=spin*Math.PI*roll+near*(.295*inspect-.256*shock+.096*sigh)
    p.side=0
    p.stretch=1-.133*bow-.094*inspect+.081*shock-.15*bump+(plush?.037:-.068)*sigh
    if(t<level)axle(p,wood)
    p.headPitch=.086*wings+(plush?.556:.62)*beat(t,.179,.232,.286,.337)+.536*lean-.427*shock-.312*lift+(plush?-.071:.283)*sigh
    p.headRoll=near*(.156*wings+.829*inspect-.19*shock+.331*sigh)
    p.headYaw=-near*(.211*wings+.324*lean+.304*lift-.132*sigh)
    p.lookX=-near*(.653*lean+.217*lift)
    p.lookY=-.87*lean+.31*shock+.917*lift-.474*sigh
    both(p,wings,plush?.087:.031,plush?.062:.113,.193,-.68)
    hand(p,near,inspect,.104,.394,.183,-.517,'open')
    hand(p,far,inspect,.113,-.142,.282,-.143,'point')
    both(p,shock,.136,.191,.275,-.542,'open',.164)
    hand(p,near,lift,.076,.293,.054,-.479,'open')
    hand(p,far,lift,.157,.087,-.016,-1.43,'open')
    both(p,bump,.039,-.071,-.022,-.633)
    // A final verdict, delivered against the instructor's own forehead.
    const up=beat(t,.722,.791,.908,.979)
    const slap=beat(t,.786,palm,.867,.922)
    const reach=plush?.082:wood?.369:.356
    hand(p,near,up,plush?.122:wood?.019:.076,.432,reach,.237,'open',.121)
    const sweep=plush?-.016:photo?-.055:wood?-.231:-.274
    hand(p,near,slap,sweep,.032,human?(photo?-.161:-.183):-.008,plush?.281:.748,'open')
    hand(p,far,sigh,.064,-.059,.033,-.75)
    blink(p,Math.max(bump,sigh))
    emote(p,'smug',wings)
    emote(p,'oops',inspect)
    emote(p,'shock',shock)
    emote(p,'scared',lift)
    emote(p,'sad',sigh)
  }
  if(photo){
    p.headYaw*=.64
    p.headRoll*=.48
    if(!victim)p.headPitch*=.53
    if(wood){
      // The portrait mounts on the left or right cheek, depending on
      // the starting file. Keep both wrists behind it when they rise.
      const clear=victim?beat(t,.166,.241,.372,.414)+ramp(t,.5,.537):ramp(t,.397,.433)*(1-ramp(t,.928,.988))
      for(const h of [p.left,p.right]){
        h.x+=(h===p.left?-1:1)*Math.max(0,.232-Math.abs(h.x))*clear*(victim?1:ramp(h.y,.015,.075))
        h.z-=Math.max(0,h.z+.237)*clear
        if(victim)h.y-=.139*ramp(t,.556,.597)
        if(!victim){
          h.y-=.176*beat(t,.065,.154,.32,.415)
          h.x*=1-.44*beat(t,.713,.74,.774,.814)
        }
      }
    }
  }
}]
