import { BufferGeometry, Float32BufferAttribute, Vector3 } from 'three'
import type { Clay } from '../../src/art/sculpt'
import type { Gesture, Side } from '../choreography/model'

export type HandPose=Gesture|'relaxed'|'handle'
type Joint=[x:number,y:number,z:number,radius:number]

// +Y runs from wrist to knuckles. +Z faces out of the palm. All measurements
// here use thousandths of a square, before the actor's hand scale and pose.
export function fingers(m:Clay, skin:string, side:Side, pose:HandPose) {
  const open=pose==='open', relaxed=pose==='relaxed'
  const curling=pose==='fist'||pose==='point'||pose==='rude'
  const xyz:number[]=[], light:number[]=[], faces:number[]=[]
  function vertex(x:number,y:number,z:number,value=1) {
    xyz.push(x*.001*side,y*.001,z*.001)
    return light.push(value)-1
  }
  function tri(a:number,b:number,c:number) {
    if(side===1)faces.push(a,b,c)
    else faces.push(a,c,b)
  }
  function join(a:number[],b:number[],leaveThumbOpening=false) {
    for(let i=0;i<a.length;i++){
      if(leaveThumbOpening&&(i===17||i===0))continue
      const j=(i+1)%a.length
      tri(a[i],a[j],b[i])
      tri(a[j],b[j],b[i])
    }
  }
  function cap(ring:number[],tip:number,reverse=false) {
    ring.forEach((v,i)=>{
      const next=ring[(i+1)%ring.length]
      if(reverse)tri(next,v,tip)
      else tri(v,next,tip)
    })
  }

  // Walk from thumb side to little finger across the palm and back along
  // the tendons. Each finger shares the two vertices in the web beside it.
  const rows:number[][]=[]
  function palm(y:number|number[],x:number[],front:number[],back:number[]) {
    const i=rows.length, ring:number[]=[]
    for(let k=0;k<18;k++) {
      const j=k<9?k:17-k
      const z=k<9?front[j]:back[j]
      const h=typeof y==='number'?y:y[j]
      let shade=1
      if(i<2)shade=.79+i*.1
      if(k>=9&&i>=2&&i<=4) {
        if(j===4)shade=1.06
        if(j===3||j===5)shade=.94
      }
      if(i===5&&j%2)shade=1.07
      if(i===6&&j%2===0&&j>0&&j<8)shade=.62
      // The thumb replaces the four quads around this unused center.
      ring.push(i===3&&k===0?-1:vertex(x[j],h,z,shade))
    }
    if(i)join(rows[i-1],ring,i===3||i===4)
    rows.push(ring)
  }
  palm(-72,[-29,-24,-17,-9,0,9,17,24,29],[6,14,19,22,23,22,19,14,6],[-6,-14,-19,-22,-23,-22,-19,-14,-6])
  palm(-51,[-36,-32,-23,-11,-2,9,21,31,36],[7,18,24,27,28,27,24,18,7],[-7,-16,-22,-25,-28,-25,-23,-17,-7])
  palm(-32,[-39,-27,-19,-10,-3,11,23,34,41],[9,24,28,29,26,25,26,19,9],[-10,-21,-25,-26,-30,-26,-23,-17,-5])
  palm(-9,[-46,-21,-14,-8,1,14,27,38,46],[10,36,35,31,26,24,28,23,12],[-11,-21,-26,-27,-30,-27,-24,-16,-4])
  palm(12,[-52,-32,-24,-11,1,15,29,42,51],[10,31,30,25,21,22,27,25,14],[-11,-23,-22,-28,-25,-26,-21,-14,-3])
  // Spread the load across the palm when gripping a horizontal bar.
  palm([29,31,33,36,35,31,27,22,20],[-55,-41,-27,-14,0,14,27,41,54],
       [10,24,21,25,20,24,20,23,15],
       pose==='handle'?[-15,-25,-24,-27,-24,-25,-20,-18,-6]:[-10,-27,-21,-31,-21,-27,-15,-19,-4])
  palm(curling?[38,39,41,43,41,38,33,29,27]:[43,44,48,49,47,45,40,35,32],[-55,-41,-27,-14,0,14,27,41,53],
       pose==='handle'?[9,21,14,25,15,24,14,23,14]:[7,18,9,17,9,20,12,23,14],
       pose==='handle'?[-12,-19,-16,-22,-15,-18,-10,-10,-2]:[-10,-17,-10,-21,-9,-16,-6,-9,0])
  cap(rows[0],vertex(0,-73,0,.72),true)

  // Bend the cross sections together along the finger. Transport the local
  // frame through the bend so the nail side stays on the outside of a fist.
  function digit(start:number[],path:Joint[],thumb=false,fold=false) {
    const centers=path.map(([x,y,z])=>new Vector3(x,y,z))
    const lateral=thumb?new Vector3(0,1,0):new Vector3(1,0,0)
    const normal=new Vector3()
    let prev=start
    for(let i=1;i<path.length-1;i++) {
      const axis=new Vector3().subVectors(centers[i+1],centers[i-1]).normalize()
      lateral.addScaledVector(axis,-axis.dot(lateral)).normalize()
      normal.crossVectors(lateral,axis)
      const ring:number[]=[],r=path[i][3]
      const width=thumb?1:i===1?.885:1.045
      const nail=thumb?(open?7:0):4
      const atTip=i>=path.length-3
      for(let j=0;j<start.length;j++) {
        const angle=thumb?(j-3)*Math.PI/4:(j-1)*Math.PI/3
        const a=Math.cos(angle)*(thumb||j%3===1?1:1.31), b=Math.sin(angle)
        const pressure=fold&&a>0?.72:1
        const v=centers[i].clone().addScaledVector(normal,a*r*pressure)
          .addScaledVector(lateral,b*r*width)
        // Keep the upper thumb web outside the palm as the thumb folds over.
        if(thumb&&i===1) {
          if(j===4)v.x=Math.min(-38,v.x)
          if(j===5||j===6) {
            v.x=Math.min(j===5?-57:-61,v.x)
            v.y=Math.min(j===5?11:8,v.y)
          }
        }
        const shade=atTip&&j===nail?1.32:i===1?.92:Math.abs(b)>.8?.93:1.02
        ring.push(vertex(v.x,v.y,v.z,shade))
      }
      join(prev,ring)
      prev=ring
    }
    const [x,y,z]=path[path.length-1]
    cap(prev,vertex(x,y,z))
  }
  const top=rows[6]
  for(let j=0;j<4;j++) {
    const i=j*2, start=[top[i],top[i+1],top[i+2],top[15-i],top[16-i],top[17-i]]
    const x=(j-1.5)*27, y=[42,47,43,31][j], r=[14,15,13.7,12.5][j]
    const z=[0,-2,1,6][j]
    if(relaxed) {
      const l=[88,96,84,60][j]
      digit(start,[
        [x,y,z,r],[x,y+l*.19,z+2,r*.97],[x,y+l*.39,z+7,r],
        [x,y+l*.64,22,r*.88],[x,y+l*.79,40,r*.83],[x,y+l*.83,53,r*.64],[x,y+l*.84,59,0],
      ])
    } else if(pose==='handle') {
      digit(start,[
        [x,y,z,r],[x,y+12,-5,r*1.09],[x,68,4,r*1.04],[x,79,15,r*1.05],
        [x,84,27,r],[x,85,48,r],[x*.98,78,68,r*.96],[x*.94,60,81,r*.91],
        [x*.88,37,83,r*.79],[x*.86,26,77,r*.58],[x*.86,21,74,0],
      ])
    } else if(open || (pose==='point'&&j===0) || (pose==='rude'&&j===1)) {
      const l=[99,112,102,77][j]*(open?1:1.18)
      const d=open?x*.78:0
      const end=open?23:12
      digit(start,[
        [x,y,z,r],[x+d*.17,y+l*.17,z+1,r*.94],[x+d*.32,y+l*.34,4,r*.89],
        [x+d*.46,y+l*.46,5,r*.97],[x+d*.72,y+l*.71,end*.54,r*.8],
        [x+d*.82,y+l*.8,end*.64,r*.83],[x+d*.93,y+l*.91,end*.86,r*.75],
        [x+d*.98,y+l*.975,end*.95,r*.5],[x+d,y+l,end,0],
      ])
    } else {
      digit(start,[
        [x,y-5,z,r],[x,y+10,1,r*1.1],[x,y+17,12,r*1.07],[x,y+21,26,r*1.03],
        [x*.98,y+21,36,r],[x*.96,y+19,43,r],[x*.92,y+9,50,r],[x*.89,y-12,49,r*.954],
        [x*.86,y-21,42,r*.71],[x*.86,y-25,36,0],
      ],false,true)
    }
  }

  const [,,lo,mid,hi]=rows
  const base=[lo[17],lo[0],lo[1],mid[1],hi[1],hi[0],hi[17],mid[17]]
  const root:Joint=[-34,-11,12,22]
  if(relaxed)digit(base,[
    root,[-45,-4,27,21],[-61,17,44,19],[-63,37,58,15],[-59,53,67,12],[-57,57,70,8],[-56,60,72,0],
  ],true)
  else if(pose==='handle')digit(base,[
    root,[-44,-11,35,23],[-54,-2,54,20],[-45,3,73,16],
    [-22,9,84,15],[-11,11,84,10],[-4,12,84,0],
  ],true)
  else if(open)digit(base,[
    root,[-54,1,21,20],[-70,14,26,17],[-84,30,24,16],[-92,48,23,13],[-94,53,23,8],[-94,56,23,0],
  ],true)
  else digit(base,[
    root,[-45,0,35,22],[-57,16,46,18],[-48,30,60,17],
    [-28,38,68,16],[-11,41,67,10],[-5,40,65,0],
  ],true)
  const geometry=new BufferGeometry()
  geometry.setIndex(faces)
  geometry.setAttribute('position',new Float32BufferAttribute(xyz,3))
  geometry.setAttribute('occlusion',new Float32BufferAttribute(light,1))
  geometry.computeVertexNormals()
  m.stamp(geometry,skin,undefined,undefined,undefined,.32)
}
