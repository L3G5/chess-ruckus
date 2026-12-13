import type { Clay, Point } from '../../src/art/sculpt'
import { type Fit, shape, tint } from '../wardrobe/cut'

// Taper the nape inside the skull. Leave the throat forward under the jaw
// and grade the light from the collar into the shadow of the chin.
export function neckline(m:Clay,{feminine,shoulder:s,eye}:Fit,skin:string) {
  const r=feminine?.077:.091
  const light=[1,1,.94,.73,.46,.4]
  shape(m,tint(skin,.84),[
    [s+.017,r*1.5,r*1.16],[s+.075,r*1.05,r],[s+.111,r*.948,r*.91,.001],
    [s+.149,r*.917,r*.917,.007],[eye-.088,r*.816,r*.79,.019],[eye-.046,0,0,.028],
  ],24,undefined,(_a,i)=>light[i])
}

export function collarSlope([x,y,z]:Point,a:number,i:number):Point {
  return [x,y-(i>1?.008:.002)*(1+Math.cos(a)),z]
}

// Profiles follow the sleeve rows from shoulder to elbow, then elbow to cuff.
// The two tucks fade at different points around the arm.
const elbow={
  fold:[0,0,0,0,0,.36,0,1,-.46,.74,.07],
  tilt:[0,0,0,0,0,.007,.018,.021,.019,.014,.007],
}
const cuff={
  fold:[0,0,0,0,0,.14,.12,1,-.12,.78,.17],
  tilt:[0,0,0,0,-.009,-.019,-.023,-.019,-.014,-.009,-.003],
}
const cap=[.8,.8,.84,.93]
const upperLight=[.94,.84,.79,.77], lowerLight=[1.32,1.26,1.14,1.045]

export function crease({modern,role}:Fit,lower:boolean) {
  const depth=modern?(role==='p'?.135:.109):.078
  const {fold,tilt}=lower?cuff:elbow
  const pinch=(a:number,i:number)=>depth*(.64+.36*Math.cos(2*a+(i===9?1.4:-.8)))*(fold[i]??0)
  const dart=([x,y,z]:Point,a:number,i:number):Point=>{
    // Tuck the forearm cap inside the elbow.
    if(lower&&i<4)return [x*cap[i],y*.76,z*cap[i]]
    const r=1-pinch(a,i)
    return [x*r,y+Math.sin(a-.77)*(tilt[i]??0),z*r*(lower?1:1.05)]
  }
  const shade=(a:number,i:number)=>{
    // Balance the baked light on the two opposing ends of the elbow.
    if(lower&&i<4)return lowerLight[i]
    if(!lower&&i>10)return upperLight[i-11]??1
    return 1-2.6*pinch(a,i)
  }
  return [dart,shade] as const
}
