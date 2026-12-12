import { BufferGeometry, Color, Float32BufferAttribute, Sphere, Vector3 } from 'three'

/** All portrait pattern measurements use thousandths of a board square. */
export type Sample = [x:number, y:number, z:number, paint:Color, intensity?:number]
export type Side = -1 | 1
export const sides = [-1, 1] as const
export const { sin, cos, exp, abs, sqrt, max, min, PI, pow } = Math
export const clamp = (x:number) => max(0,min(1,x))
export const mix = (a:number,b:number,t:number) => a+(b-a)*t
export function ease(x:number) { x=clamp(x); return x*x*(3-2*x) }
export const bell = (t:number) => exp(-t*t)
export const spot = (x:number,y:number) => exp(-x*x-y*y)

/** Interpolate a series of profile sections with soft tangent transitions. */
export function section(profile:number[][], y:number) {
  let i=0
  while(i+2<profile.length && y>profile[i+1][0]) i++
  const a=profile[max(i-1,0)], b=profile[i], c=profile[i+1], d=profile[min(i+2,profile.length-1)]
  const h=c[0]-b[0], t=clamp((y-b[0])/h), v=1-t
  const result:number[]=[]
  for(let n=1;n<b.length;n++) {
    const m0=(c[n]-a[n])/(c[0]-a[0]), m1=(d[n]-b[n])/(d[0]-b[0])
    result.push(mix(b[n],c[n],t*t*(3-2*t))+t*v*h*(v*m0-t*m1))
  }
  return result
}

/** Batch parametric patches in a single indexed, vertex-painted mesh.
 * Fixed tessellation allows eyelids and lips to reuse their original buffers. */
export class Surface {
  readonly geometry = new BufferGeometry()
  private indices:number[]=[]
  private positions:number[]=[]
  private colors:number[]=[]
  private count=0
  private made=false

  patch(columns:number, rows:number, sample:(u:number,v:number,i:number,j:number)=>Sample,
        reverse=false, wrap=false) {
    const stride=columns+Number(!wrap)
    const start=this.count
    for(let j=0;j<=rows;j++) for(let i=0;i<stride;i++) {
      const [x,y,z,c,m=1] = sample(i/columns,j/rows,i,j)
      if(this.made) {
        this.geometry.attributes.position.setXYZ(this.count,x*.001,y*.001,z*.001)
        this.geometry.attributes.color.setXYZ(this.count,c.r*m,c.g*m,c.b*m)
      } else {
        this.positions.push(x*.001,y*.001,z*.001)
        this.colors.push(c.r*m,c.g*m,c.b*m)
        if(j<rows && i<columns) {
          const a=start+j*stride+i, b=start+j*stride+(i+1)%stride, d=a+stride, e=b+stride
          if(reverse) this.indices.push(a,d,b,b,d,e)
          else this.indices.push(a,b,d,b,e,d)
        }
      }
      this.count++
    }
  }

  bake() {
    const g=this.geometry
    if(!this.made) {
      g.setIndex(this.indices)
      g.setAttribute('position',new Float32BufferAttribute(this.positions,3))
      g.setAttribute('color',new Float32BufferAttribute(this.colors,3))
      g.boundingSphere=new Sphere(new Vector3(),.34)
      this.positions=[]
      this.colors=[]
      this.indices=[]
      this.made=true
    } else {
      if(this.count!==g.attributes.position.count) throw new Error('Portrait topology changed')
      g.attributes.position.needsUpdate=g.attributes.color.needsUpdate=true
    }
    this.count=0
    g.computeVertexNormals()
    return g
  }
}
