import { Color } from 'three'
import type { Casting } from '../../src/art/humans'
import { abs, bell, clamp, ease, max, min, mix, pow, section, spot, sqrt } from './surface'

const complexions = [
  ['#e4ab86','#793923','#507578'], ['#bf815d','#37221e','#71422e'],
  ['#f3bc96','#c38643','#598292'], ['#9a6248','#282028','#653e2e'],
  ['#d89a70','#432425','#6f5940'], ['#804b36','#20181b','#543224'],
  ['#e9b38a','#302630','#675339'], ['#c88b67','#242025','#443628'],
  ['#da9875','#965731','#547669'], ['#ac7054','#302123','#805943'],
  ['#e6aa87','#4c3326','#537e8f'], ['#f4bf9f','#722e1f','#639883'],
]
const hairGrey=new Color('#b2a396')

export function likeness(person:Casting) {
  const { piece:{ role }, era, feminine:f } = person
  // The new role fits the hair to the hat. Keep the pawn's original
  // facial proportions and random draw order, including complexion.
  const origin=person.piece.promoted?'p':role
  let state=person.seed>>>0
  function roll() {
    state=(Math.imul(1664525,state)+1013904223)>>>0
    return state/4294967296
  }
  const variation = (range:number) => (roll()*2-1)*range
  const crown=role==='q'
  const king=role==='k'
  const period=era==='medieval'
  const hat=period || !('bpq'.includes(role))
  const age=king?.95:origin==='b'?.73:origin==='r'?.56:origin==='p'?.16+roll()*.43:.28+roll()*.19
  const type=Math.floor(roll()*complexions.length)
  const [skin,hairTint,irisTint] = complexions[type]
  const flesh=new Color(skin)
  const baseHair=new Color(type===2 && person.seed%5===3?'#733723':hairTint)
  const brow=baseHair.clone().lerp(new Color(0x241919),f?.66:.42)
  const grey=clamp(age*1.85-1.11+variation(.14))
  const hair=baseHair.lerp(hairGrey,grey*.8)
  const lip=f?
    flesh.clone().multiply(new Color('#d25c74')).lerp(new Color('#a12044'),.31):
    flesh.clone().multiply(new Color('#e5baba'))
  const lash=brow.clone().multiplyScalar(.31)
  const iris=new Color(irisTint)
  const growth=king || (period && origin==='b')?1:f?0:roll()
  const beard=!f && (growth>.74 || (period && origin==='r') || (period && growth>.68))
  const moustache=!f && (beard || growth>.635 || (period && growth>.55 && origin==='n'))
  const beardLength=king&&period?53+person.seed%22:period&&origin==='b'?43:period?22:5
  const stubble=!f && !beard && roll()>.38
  const width=1+variation(.069)+(f?-.025:.006)
  const square=origin==='r'?1:origin==='n'?-.72:king?.62:variation(1)
  const jaw=max(width*.827,min(width*1.107,(f?.938:1.045)+square*.119))
  const nose=(f?.91:1.03)+variation(.146)
  const bridge=variation(5.6)+(f?-1:2.5)
  const length=variation(5)+age*4
  const eyeX=52*width+variation(3.1)
  const eyeW=(f?25.9:24.7)+variation(1.66)
  const eyeH=(f?9.8:8.66)+variation(1.37)-age*.68
  const tilt=(f?.62:.07)+variation(1.8)
  const cheek=(f?5.4:3.7)+variation(2.4)-2.1*square
  const mouthW=(f?40.8:42.7)+variation(4.2)
  const lipH=(f?1.03:.79)+variation(.16)
  const chin=(f?-.7:2.6)+variation(3)+1.1*square
  const part=roll()>.5?1:-1
  const swept=roll()
  const curls=type===5 || type===3 || swept>.73
  const bun=f && (role==='b' || (period && role==='r') || (!period && role==='n') ||
    (!period && (role==='q'||swept<.54)) || (role!=='q' && swept<.3))
  const eyeFold=flesh.clone().multiply(new Color(f?'#95595c':'#8a5851'))
  const ruddy=flesh.clone().multiply(new Color('#ff9388'))
  const beardShade=brow.clone().multiplyScalar(.6)
  const baseline=variation(2.4)-length*.42
  // Axial contours from underneath the chin to the crown.
  // Height, half breadth, foremost and rearmost points.
  const contours=[
    [-170,.2,89,88],[-166,(34+5*square)*jaw,122,50],[-157,(55+7*square)*jaw,136+chin,23],
    [-144,(76+4*square)*jaw,138+chin,-9],[-125,95*jaw,132,-44],
    [-108,mix(104*jaw,105*width,.1),136,-76],[-94,mix(110*jaw,111*width,.27),137,-99],
    [-75,mix(114*jaw,116*width,.5),134,-117],[-53,mix(119*jaw,119*width,.81),135,-132],[-28,125*width,138,-145],
    [0,124*width,137,-156],[21,125*width,141,-158],
    [46,128*width,140,-158],[75,129*width,137,-154],
    [101,124*width,128,-146],[128,112*width,109,-129],
    [150,94*width,85,-108],[169,72*width,58,-89],
    [184,42*width,27,-53],[190,.1,-12,-12.5],
  ]
  function cross(y:number) { return section(contours,y) }
  function faceZ(rawX:number,y:number,ring=cross(y)) {
    const x=abs(rawX), [rx,front,back]=ring
    const c=sqrt(max(0,1-(x/rx)**2))
    const base=mix((front+back)/2,front,pow(c,1-.22*spot(y/122,0)))
    // Eye orbits, glabella, malar eminence, buccal hollow, muzzle and chin pad.
    const rim=(f?5:7+age*3)*spot((x-eyeX+5)/40,(y-26)/16)
    const socket=-10*spot((x-eyeX)/33,(y-2)/18)
    const malar=cheek*spot((x-70)/35,(y+36)/25)
    const hollow=-(4+age*6-2*square)*spot((x-83)/23,(y+73)/32)
    const muzzle=5*spot(x/48,(y+92)/31)
    const crease=-(1.5+4*age)*spot((x-46+.45*(y+89))/11,(y+86)/29)
    const philtrum=1.4*spot((x-8)/5,(y+83)/9)
    const mentalis=2*spot(x/26,(y+145)/17)
    return base+ease(c*2)*(rim+socket+malar+hollow+muzzle+crease+philtrum+mentalis)
  }
  function tint(rawX:number,y:number,back=false) {
    const x=abs(rawX)
    if(back) return flesh.clone().multiplyScalar(.67+.27*ease((y+100)/130))
    const orbit=spot((x-eyeX+1)/35,(y-4)/24)
    const cheekTint=spot((x-70)/34,(y+41)/28)
    const rouge=cheekTint*(f?.29:.2)+spot(x/25,(y+49)/28)*.28
    const beardTint=ease((-y-74+30*bell((x-100)/27))/49)*ease((x-9-y*.27)/34)
    const nasolabial=spot((x-46+.45*(y+89))/10,(y+86)/26)
    const jawOcclusion=.47*ease((-y-135)/34)
    const browShade=(hat || crown ? .62 : .39)*ease((y-8)/(hat || crown ? 70 : 103))
    const tearTrough=.13*spot((x-eyeX+6)/32,(y+17)/13)
    const temple=ease((x-90)/39)
    return flesh.clone().lerp(ruddy,rouge).lerp(eyeFold,orbit*.59)
      .lerp(beardShade,beardTint*(beard?.73:stubble?.29:0))
      .multiplyScalar((1-browShade)*(1-jawOcclusion-.23*temple-tearTrough-(.07+age*.13)*nasolabial-
        .31*spot(x/29,(y+71)/12)-.21*spot(x/32,(y+122)/11)))
  }
  return { f,crown,king,period,role,hat,age,type,skin,flesh,brow,hair,lip,lash,iris,beard,moustache,
    beardLength,stubble,width,jaw,nose,bridge,length,eyeX,eyeW,eyeH,tilt,cheek,mouthW,lipH,
    part,swept,curls,bun,eyeFold,ruddy,baseline,cross,faceZ,tint }
}

export type Likeness = ReturnType<typeof likeness>
