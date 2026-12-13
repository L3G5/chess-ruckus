import type { Clay, Point } from '../../src/art/sculpt'
import { type Fit, shape, tint } from '../wardrobe/cut'

// Taper the nape inside the skull. Leave the throat forward under the jaw
// and grade the light from the collar into the shadow of the chin.
export function neckline(m:Clay,{feminine,shoulder:s,eye}:Fit,skin:string) {
  const r=feminine?.071:.082
  const light=[1,1,1.28,1.23,.76,.44]
  shape(m,tint(skin,.84),[
    [s+.017,r*1.5,r*1.16],[s+.075,r*1.05,r],[s+.111,r*.948,r*.91,.001],
    [s+.149,r*.97,r*.915,.009],[eye-.088,r*.816,r*.79,.019],[eye-.046,0,0,.028],
  ],24,undefined,(_a,i)=>light[i])
}

export function collarSlope([x,y,z]:Point,a:number,i:number):Point {
  return [x,y-(i>1?.008:.002)*(1+Math.cos(a)),z]
}

// Profiles follow the sleeve rows from shoulder to elbow, then elbow to cuff.
// The two tucks fade at different points around the arm.
const elbow={
  fold:[0,0,0,.06,.04,.26,.07,.93,.03,.54,.13,.09],
  tilt:[0,0,0,0,0,.004,.01,.013,.016,.014,.01,.006],
}
const cuff={
  fold:[0,0,0,.03,.07,.18,.14,.9,-.06,.68,.17],
  tilt:[0,0,0,-.003,-.007,-.014,-.016,-.014,-.012,-.007,-.002],
}

export function crease({modern,role}:Fit,lower:boolean) {
  const depth=modern?(role==='p'?.135:.109):.078
  const {fold,tilt}=lower?cuff:elbow
  const pinch=(a:number,i:number)=>depth*(.64+.36*Math.cos(2*a+(i===9?1.4:-.8)))*(fold[i]??0)
  const dart=([x,y,z]:Point,a:number,i:number):Point=>{
    const r=1-pinch(a,i)
    return [x*r,y+Math.sin(a-.77)*(tilt[i]??0),z*r*(lower?1:1+.04*Math.max(0,1-i/10))]
  }
  const shade=(a:number,i:number)=>1-2.2*pinch(a,i)
  return [dart,shade] as const
}
