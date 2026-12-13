import { BoxGeometry, BufferGeometry, Color, Float32BufferAttribute, Vector3 } from 'three'
import { type Clay, type Paint, type Point, tau } from '../../src/art/sculpt'
import { type Casting, humanEyeY } from '../../src/art/humans'

const cube=new BoxGeometry()
export function strip(m:Clay,c:Paint,at:Point,size:Point,angle?:Point) {
  m.stamp(cube,c,at,size,angle,.24)
}

const ivory = {
  coat:'#eadbc0', silk:'#fff6e7', seam:'#bb9367', dark:'#523629', belt:'#643824',
  armor:'#dacdb9', trim:'#fff0c7', steel:'#988570', linen:'#fffaf3',
  color:'#ab2231', light:'#ee4d42', velvet:'#72172a', gem:'#db1531',
  gold:'#ebb24f', shadow:'#9b5626', shine:'#ffe391', pearl:'#fff4df',
}
const carbon = {
  coat:'#232c40', silk:'#3d4f68', seam:'#141926', dark:'#0e121d', belt:'#382d32',
  armor:'#34455d', trim:'#64758e', steel:'#171f31', linen:'#b7c8d5',
  color:'#125985', light:'#2195be', velvet:'#112d54', gem:'#23c9e3',
  gold:'#b98648', shadow:'#69402a', shine:'#f5cb7b', pearl:'#e5ecff',
}
export type Swatch = typeof ivory
export function fitting(person:Casting) {
  const { piece:{role,color}, feminine, era } = person
  const modern = era==='modern', eye = humanEyeY[role]
  const c = color==='w'? ivory : carbon
  const shoulder = eye-.282
  const reach = role==='r'?.224 : feminine?.18 : role==='p'?.19 : .204
  const chest = role==='r'? .165 : role==='k'? .154 : feminine?.135 : .144
  const guard = !modern && (role==='p'||role==='r')
  const suit = modern && (role==='b'||role==='k')
  return { c, modern, feminine, eye, shoulder, reach, chest, guard, suit, role }
}
export type Fit = ReturnType<typeof fitting>
export const sides = [-1,1] as const

export function tint(base:Paint, factor:number) {
  return new Color(base).multiplyScalar(factor)
}

export function polar(angle:number, y:number, x:number, z=x):Point {
  return [Math.sin(angle)*x,y,Math.cos(angle)*z]
}

// Build a panel of arbitrary topology, stitching the seam for circular cloth.
// Winding depends on whether the tailor drafted from the left or the right.
export function panel(m:Clay, color:Paint, rows:number, cuts:number,
                      at:(i:number,j:number)=>Point, loop=false, reverse=false, light?:(i:number,j:number)=>number) {
  const xyz:number[]=[], triangles:number[]=[], shades:number[]=[]
  const stride = loop ? cuts : cuts+1
  for(let i=0;i<rows;i++) for(let j=0;j<stride;j++) {
    xyz.push(...at(i,j))
    if(light) shades.push(light(i,j))
    if(i && (loop || j<cuts)) {
      const a=(i-1)*stride+j
      const b=(i-1)*stride+(j+1)%stride
      if(reverse) triangles.push(a,a+stride,b,b,a+stride,b+stride)
      else triangles.push(a,b,a+stride,b,b+stride,a+stride)
    }
  }
  const g = new BufferGeometry()
  g.setIndex(triangles)
  g.setAttribute('position',new Float32BufferAttribute(xyz,3))
  if(light) g.setAttribute('occlusion',new Float32BufferAttribute(shades,1))
  g.computeVertexNormals()
  m.stamp(g,color,undefined,undefined,undefined,.36)
}

export type Row = [y:number, x:number, z?:number, shift?:number]
type Dart = (point:Point, angle:number, row:number)=>Point
export function shape(m:Clay, color:Paint, rows:Row[], cuts=24, dart?:Dart, light?:(a:number,i:number)=>number) {
  panel(m,color,rows.length,cuts,(i,j)=>{
    const [y,x,z=x,shift=0]=rows[i]
    const a=tau*j/cuts
    const pt=polar(a,y,x,z)
    pt[2]+=shift
    return dart? dart(pt,a,i) : pt
  },true,false,light?(i,j)=>light(tau*j/cuts,i):undefined)
}

// Tapered wire, piping and bone contours. The frame travels along the path
// without the twists introduced by independently rotating each cross section.
export function cord(m:Clay, color:Paint, nodes:[number,number,number,number][], cuts=6) {
  const path=nodes.map(([x,y,z])=>new Vector3(x,y,z))
  const length=path.length
  const tangent=new Vector3()
  const normal=new Vector3(0,0,1)
  const binormal=new Vector3()
  panel(m,color,length,cuts,(i,j)=>{
    if(j===0) {
      tangent.subVectors(path[Math.min(length-1,i+1)],path[Math.max(i-1,0)]).normalize()
      if(Math.abs(tangent.dot(normal))>.995) {
        if(Math.abs(tangent.x)<.5) normal.set(1,0,0)
        else normal.set(0,1,0)
      }
      binormal.crossVectors(tangent,normal).normalize()
      normal.crossVectors(binormal,tangent)
    }
    const a=tau*j/cuts, r=nodes[i][3]
    return path[i].clone().addScaledVector(normal,r*Math.cos(a))
      .addScaledVector(binormal,r*Math.sin(a)).toArray()
  },true)
}

export function stud(m:Clay, c:Swatch, center:Point, size:number, jewel?:Paint, angle=0) {
  const [x,y,z]=center, sn=Math.sin(angle), cs=Math.cos(angle)
  const disk=(color:Paint, rows:[number,number][])=>panel(m,color,rows.length,9,(i,j)=>{
    const [r,h]=rows[i], a=tau*j/9
    const l=r*Math.cos(a)
    return [x+size*(l*cs+h*sn),y+size*r*Math.sin(a),z+size*(h*cs-l*sn)]
  },true)
  disk(c.shadow,[[1,-.16],[1.08,.22]])
  disk(c.gold,[[1.08,.18],[.91,.54],[0,.7]])
  if(jewel) disk(jewel,[[.71,.51],[.62,.83],[.2,1.04],[0,1.04]])
}
