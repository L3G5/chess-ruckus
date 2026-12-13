import { accent, beat, ramp } from '../choreography/motion'

// In squares from the pawn's base. Z runs towards the bishop and X
// towards the front row. Each pleat uses two leaves of equal length.
export const gap = 1.348
export const width = .478
export const leaf = .245
const folded = .014

// Keep the duet in time until he is inside. On promotion the pawn
// tucks the packet and reaches the back rank in double time.
export function speechPromotionTime(t:number) {
  return t<=.617?t:Math.min(1,.617+2*(t-.617))
}

export function speech(t:number) {
  const show=beat(t,.104,.174,.69,.753)
  const open=beat(t,.152,.302,.349,.414)
  const extra=beat(t,.444,.503,.6,.617)
  const pivot=beat(t,.41,.495,.64,.739)
  const snatch=beat(t,.545,.589,.628,.702)
  const tuck=ramp(t,.692,.746)
  const thump=accent(t,.391,.419,.441)+accent(t,.6,.623,.657)
  const turn=.685+.52*pivot
  const sin=Math.sin(turn), cos=Math.cos(turn)
  const z=.618+.021*open-.067*pivot+.087*snatch
  const x=-.129+.036*open+.076*pivot
  const top=.644+.372*open-.048*ramp(t,.316,.412)-.071*thump+.028*snatch
  const half=show*width/2
  // Initially the bishop draws the packet out of his far fist. At
  // the end the pawn draws it back into her near fist.
  const start=1-ramp(t,.104,.174)
  const centerX=x-(start-tuck)*sin*width/2+tuck*(cos*leaf-.187)
  const centerZ=z+(start-tuck)*cos*width/2+tuck*(sin*leaf-.177)
  const height=top-.142*tuck
  // First release all three pleats. After the first clap, pull up
  // only the top pair. The last four leaves form the lower jaw.
  const corners=[{u:0,y:0}]
  for(let i=0;i<6;i++){
    const j=Math.floor(i/2)
    const loose=beat(t,.157+.043*j,.218+.043*j,.367-.013*j,.414-.011*j)
    const dy=folded+.107*loose+.177*extra*(i===0||i===3||i===5?-1:1)
    const du=Math.sqrt(leaf*leaf-dy*dy)*(i%2?-1:1)
    const {u,y}=corners[i]
    corners.push({u:u+du,y:y-dy})
  }
  function mark(i:number,f:number,side:number) {
    const a=corners[i],b=corners[i+1]
    const u=(a.u+f*(b.u-a.u))*show
    return {
      x:centerX+u*cos-side*sin*half,
      z:centerZ+u*sin+side*cos*half,
      y:height+(a.y+f*(b.y-a.y))*show,
    }
  }
  return {
    show,open,extra,snatch,thump,pivot,turn,
    corners,x:centerX,z:centerZ,top:height,
    bishop:mark(0,ramp(t,.418,.467),1),
    upper:mark(0,.097*extra,-1+1.31*pivot),
    lower:mark(4,1-.73*pivot,-1),
    lip:mark(2,1,-.43),
  }
}

// Actual tilt of the chest around the rim of the actor's base.
export const tilt=(angle:number,wood:boolean)=>wood?angle-.08*Math.sin(angle):angle
export const palm=(human:boolean,plush:boolean)=>human?.049:plush?.067:.056
