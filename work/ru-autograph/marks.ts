import { accent, beat, clamp, phase, ramp } from '../choreography/motion'

/** The book opens along its long edge. The palms stay on the spine while
 * the cover snaps up. Distances in squares, measured from the king's feet.
 * The near edge is on the camera side of the line joining the pair. */
export const spine = .31
export const nib = .223
export const paper = .023
export const setback = (plush:boolean) => plush ? .099 : .051

export function book(t:number,plush:boolean) {
  const ask = accent(t,.173,.242,.34)
  const spring = accent(t,.531,.566,.626)
  const exhibit = beat(t,.503,.562,.697,.762)
  const blow = beat(t,.681,.719,.752,.808)
  const close = ramp(t,.753,.829)
  const flutter = accent(t,.705,.731,.757)-.56*accent(t,.757,.773,.796)
  const tilt = .987-.311*exhibit-.126*spring+.156*blow+.122*flutter
  return {
    tilt,
    cos: Math.cos(tilt), sin: Math.sin(tilt),
    height: .448+.059*ask-.066*exhibit+.024*spring+.097*blow-.158*close,
    depth: .079+.022*exhibit-.065*blow,
    reach: .535+setback(plush)-.009*exhibit-.027*blow-.018*close,
    size: beat(t,.128,.211,.733,.806),
    open: beat(t,.515,.564,.67,.719)+.052*spring,
  }
}

// One unbroken stroke. A high loop, two smaller humps, then a long
// backwards underline. Both the ink mesh and wrist use these same samples.
const stroke = [{x:-.214,y:-.041}]
function curl(count:number,x1:number,y1:number,x2:number,y2:number,x3:number,y3:number) {
  const {x,y}=stroke[stroke.length-1]
  count*=4
  for(let i=1;i<=count;i++){
    const u=i/count,v=1-u
    stroke.push({
      x:v*v*v*x+3*v*v*u*x1+3*v*u*u*x2+u*u*u*x3,
      y:v*v*v*y+3*v*v*u*y1+3*v*u*u*y2+u*u*u*y3,
    })
  }
}
curl(17,-.135,-.04,-.062,.132,-.127,.106)
curl(13,-.176,.088,-.181,-.115,-.123,-.056)
curl(13,-.052,.016,-.006,.138,-.044,-.007)
curl(10,-.075,-.114,.007,.084,.044,.05)
curl(9,.075,.021,-.005,-.113,.096,-.026)
curl(11,.143,.021,.246,.101,.199,.009)
const returnStroke=stroke.length-1
curl(23,.164,-.054,-.073,-.077,-.219,-.101)
export const loops=stroke

export function signature(t:number) {
  const length=loops.length-1
  const u=returnStroke*phase(t,.373,.468)+(length-returnStroke)*ramp(t,.468,.498)
  const i=Math.min(length-1,Math.floor(u)), f=u-i
  const a=loops[i],b=loops[i+1]
  return { x:a.x+(b.x-a.x)*f, y:a.y+(b.y-a.y)*f, count:Math.round(u) }
}

/** Shaft direction in the queen's space. Pivot the wrist over the page
 * while the nib makes the large loops. She keeps her pinky off the ink. */
export function pen(t:number,plush:boolean) {
  const {x,y}=signature(t)
  const poised=beat(t,.212,.283,.305,.373)
  const write=beat(t,.298,.373,.498,.54)
  const preen=beat(t,.498,.542,.576,.625)
  const recoil=beat(t,.573,.633,.655,.723)
  const sweep=clamp(.27-1.9*x,-.4,.68)
  const ahead=.13+.311*poised-sweep*write-.714*preen-.644*recoil
  const near=.06+.189*write+.176*preen+.18*recoil
  const up=Math.sqrt(1-ahead*ahead-near*near)
  const sheet=book(.4,plush)
  // Nib on the paper, grip a fixed distance up the barrel.
  return {
    ahead, near, up, write, poised, preen, recoil,
    depth: sheet.depth-y*sheet.sin+paper*sheet.cos+near*nib,
    height: sheet.height+y*sheet.cos+paper*sheet.sin+up*nib,
    reach: 1+2*setback(plush)-sheet.reach-x+ahead*nib,
  }
}
