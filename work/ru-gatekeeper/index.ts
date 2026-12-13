import type {Act} from '../choreography/duet'
import {accent,arc,beat,blink,both,emote,hand,opposite,ramp,random} from '../choreography/motion'

export const upright=.144, across=.218, short=.288, tiptoe=.396, refusal=.451
export const thump=.515, rebound=.557, flat=.594, snap=.656, gone=.707, land=.795, tiny=.853

// The rook doesn't accept the first measurement. The second one sticks.
const tryAgain=(t:number)=>accent(t,.343,tiptoe,refusal)
const fullHeight=(t:number)=>beat(t,.46,thump,.648,.787)-.235*accent(t,thump,rebound,flat)
const lastInch=(t:number)=>beat(t,rebound,flat,.655,.759)

export const gatekeeper:Act=['You must be this tall',({p,s,spec,t,victim})=>{
  const near=spec.cameraSide?(victim?opposite(spec.cameraSide):spec.cameraSide):s
  const far=opposite(near)
  const soft=spec.style==='festival',carved=!spec.style||spec.style==='court'
  const human=!soft&&!carved
  const photo=!!spec.photo
  const crowded=!!spec.crowded
  const strength=random(spec.seed,4)
  const turn=ramp(t,.034,.163)
  const first=tryAgain(t)
  const up=fullHeight(t),extra=lastInch(t)
  const draw=accent(t,.123,across,short)
  const low=beat(t,across,short,.338,.408)
  const shake=accent(t,.417,refusal,.486)
  const jolt=accent(t,.475,thump,rebound)+.67*accent(t,.563,flat,.64)
  p.left.compact=p.right.compact=true
  p.aim=turn
  p.side=0
  p.pitch=0
  if(victim){
    // Point out the line. Recover as the first attempt fizzles.
    // On the second lift the roof comes down on our own head.
    const measure=beat(t,.061,.181,.352,.432)
    const protest=ramp(t,.452,.52)
    const fold=ramp(t,.613,gone)
    const shiver=accent(t,.506,.548,.58)-accent(t,.58,.613,.658)
    p.stretch=1+.096*low-.134*first+.128*shake-(soft?.364:.475)*up-.048*extra
    p.scale=1-.206*ramp(t,.507,flat)-.794*fold
    p.yaw=near*(1.07*turn-.152*shake+.396*protest)
    p.headYaw=near*(-.25*turn+.209*low+.336*protest)
    p.headPitch=(photo?.38:1)*(.248*low-.173*first+.109*shake-.327*protest+.186*jolt)
    p.headRoll=near*(.157*first-.21*shake+(.128+.061*strength)*shiver)
    p.lookX=-near*(.893*turn-.949*protest)
    p.lookY=-.687*low+.679*first+.762*protest
    hand(p,far,measure,soft?.124:.087,.275,soft?-.139:.008,-1.39,'open')
    hand(p,far,draw,.013,.134,-.021,.056)
    hand(p,near,measure,.043,.084,-.102,-.634)
    hand(p,far,beat(t,.334,.407,.471,.514),human?.091:.088,.005,-.099)
    hand(p,far,shake,.016,.186,.002,-.213,'point')
    const space=human?.103:soft?.104:.081
    const depth=human?-.127:soft?-.216:-.214
    hand(p,far,protest,space,.176,depth,-.34,'open',.089)
    hand(p,near,protest,space+.031,.186,depth,-.708,'open',.096)
    hand(p,near,shiver,.009,.183,.012,.404)
    hand(p,far,shiver,-.009,soft?-.113:-.183,-.012,-.404)
    blink(p,first+accent(t,.477,.504,.525))
    emote(p,'smug',turn)
    emote(p,'oops',first)
    emote(p,'angry',shake)
    emote(p,'shock',protest)
  }else{
    // Clench both fists and strain for an inch. For the second try the
    // little jack opens all the way. Sail off as the measuring post folds.
    const pump=beat(t,.261,.339,.47,.565)
    const jump=arc(t,.621,land)
    const stop=accent(t,.758,land,.857)
    const copy=beat(t,.733,.812,.898,.99)
    const small=accent(t,.785,tiny,.942)
    const takeoff=(soft?.317:photo&&carved?.273:.366)+.022*strength
    p.advance=ramp(t,snap,land)
    // The wide Festival portrait needs a little room between the spectators.
    if(photo&&soft&&crowded)p.side=-near*.058*beat(t,.658,.704,.75,.783)
    p.lift=.09*first+(takeoff*up+.085*extra)*(1-ramp(t,.628,.741))+(soft&&crowded?.419:.25)*jump
    p.stretch=1-.18*low+.175*first-.215*shake+(soft?.133:.242)*up-.159*stop-.163*small
    p.aim*=1-ramp(t,.666,.792)
    p.yaw=near*(1.189-.18*low+.301*extra)*p.aim
    p.headYaw=near*(-.286*p.aim+.189*low+.238*up+.293*small)
    p.headPitch=(photo?.42:1)*(-.291*draw+.235*low-.144*first+.291*shake+.329*up+.133*extra+.486*small)
    p.headRoll=near*(.173*low+.166*first-.182*shake-.158*jolt+(.161+.16*strength)*small)
    p.lookX=-near*(.723*turn-.624*copy)
    p.lookY=.899*draw+.183*low-.467*first-1.018*up-.677*small
    hand(p,far,draw,.084,.12,-.056,-.777,'open')
    both(p,pump,.085,.205,-.084,-.263)
    both(p,first+up,.014,-.19,.034,-.722)
    hand(p,near,shake,.023,.093,-.054,.342)
    hand(p,near,up,soft&&crowded?.097:.132,.406,-.034,-.331,'open')
    hand(p,far,up,.112,.241,carved?.053:-.072,.001)
    hand(p,far,extra,.025,.065,.059,-.623,'open')
    hand(p,near,extra,.014,.124,.051,-.543,'open')
    both(p,jump,soft?.005:-.028,-.131,-.102,-.247,'open')
    // Copy the guard’s measuring hand, but only a few inches off the tile.
    hand(p,near,copy,soft&&crowded?.043:.109,.216,-.047,-1.493,'open',.131)
    hand(p,near,small,.011,-.388,.076,.022)
    hand(p,far,copy,.078,.013,-.072,-.925)
    blink(p,low+shake+stop)
    emote(p,'smile',draw)
    emote(p,'sad',low)
    emote(p,'angry',pump)
    emote(p,'smug',up)
    emote(p,'oops',stop+copy)
  }
}]
