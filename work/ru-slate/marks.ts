import {accent,beat,ramp} from '../choreography/motion'

export const first=.247,faint=.332,peek=.365,revive=.411,second=.487,again=.532
export const catchAt=.578,third=.623,swoon=.688,check=.73,gone=.778,land=.864
export const stopAt=(diagonal:boolean)=>diagonal?1.564:1.171
export const apart=(diagonal:boolean)=>stopAt(diagonal)+(diagonal?.168:.064)
export const director:[number,number,number]=[-.097,-.082,-.056]
export const player:[number,number,number]=[.743,.047,-.049]
export const tilt=.166
export const size=(t:number)=>1-ramp(t,.721,gone)
export const show=(t:number)=>ramp(t,.082,.162)*size(t)

// Lateral, vertical and lengthwise motion of the hinge. Both actors
// can grip the board independently while ownership changes hands.
export function hinge(t:number){
  const one=accent(t,.191,first,.312)
  const two=accent(t,.446,second,.527)
  const three=accent(t,.591,third,.666)
  const prep=accent(t,.356,.442,.478)
  const pull=ramp(t,third,.676)
  const bow=ramp(t,.691,.727)
  const angle=.763*beat(t,.096,.19,.203,first)
    +.94*beat(t,.339,.417,.449,second)
    +.64*beat(t,.523,catchAt,.594,third)
  return {
    x:.501+.009*prep+.039*pull,
    y:.554-.087*one-.108*two-.097*three+.049*prep+.038*pull-.228*bow,
    z:.288+.058*one+.059*two+.016*three-.015*prep+.149*pull,
    angle,
    bank:-.135*one+.082*prep-.14*two-.1*three+.218*pull-.263*bow,
  }
}

export function grip(t:number,guest:boolean,diagonal:boolean){
  const q=hinge(t)
  const a=q.bank+(guest?q.angle:0)
  const [out,up,depth]=guest?player:director
  const y=out*Math.sin(a)+up*Math.cos(a)
  // On a packed diagonal the neighbours close to either side of the
  // path leave a narrow corridor. Put the slate between the actors.
  const room=diagonal?.217-.028*accent(t,.573,.607,third):0
  const z=q.z+room+out*Math.cos(a)-up*Math.sin(a)
  return {
    x:q.x-(diagonal?.354:0)+depth*Math.cos(tilt)-y*Math.sin(tilt),
    y:q.y+(diagonal?.018:0)+y*Math.cos(tilt)+depth*Math.sin(tilt),
    z:guest?apart(diagonal)-z:z,
    turn:a,
  }
}
