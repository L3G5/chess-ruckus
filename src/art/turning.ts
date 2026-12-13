import { BufferGeometry, Float32BufferAttribute, Vector3 } from 'three'
import type { Color, Role } from '../../work/chess/types'
import { type Clay, type Point, tau } from './sculpt'

// Rows describe an elliptical cross section at a particular height.
// The knight shifts sections along its spine. The crown shades recessed rows.
type Section = [y:number,halfWidth:number,halfDepth:number,offsetZ:number,light?:number]
function surface(rows:Section[],cuts=28,crown=false) {
  const xyz:number[]=[],indices:number[]=[]
  for(let i=0;i<rows.length;i++) {
    const [y,rx,rz,shift]=rows[i]
    for(let j=0;j<cuts;j++) {
      const a=tau*j/cuts
      const wave=crown && i>=2 && i<=5 ? Math.pow((Math.cos(9*a)+1)/2,1.45):0
      xyz.push((rx+wave*.017)*Math.sin(a),y+.117*wave,(rz+.017*wave)*Math.cos(a)+shift)
      if(!i) continue
      const lo=(i-1)*cuts,first=lo+j,next=lo+(j+1)%cuts
      indices.push(first,next,first+cuts,next,next+cuts,first+cuts)
    }
  }
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(xyz,3))
  if(rows.some(row=>row[4]!==undefined)) {
    const light=rows.flatMap(row=>Array(cuts).fill(row[4]??1))
    g.setAttribute('occlusion',new Float32BufferAttribute(light,1))
  }
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}

export const ivory = {
  w:{ body:'#f6e6c9',raised:'#fff1d9',cove:'#9d7039',inset:'#6d4525',groove:'#402418',edge:'#d3ac74' },
  b:{ body:'#26212a',raised:'#342b30',cove:'#17131a',inset:'#100c10',groove:'#080609',edge:'#3a3031' },
}
export const brass='#ecc06c'
export const worn='#b58548'
const profile:Record<Role,[number,number]>={
  // Base radius and local center of the animated finial.
  p:[.287,.586], n:[.332,.681], b:[.323,.831], r:[.335,.685],
  q:[.353,.943], k:[.377,1.018],
}
export const neckOf=(role:Role)=>profile[role][1]
export const radiusOf=(role:Role)=>profile[role][0]
export const heights:Record<Role,number>={p:.773,n:1.124,b:1.167,r:.899,q:1.254,k:1.373}

export function pedestal(m:Clay, role:Role, color:Color) {
  const [r,h]=profile[role], c=ivory[color], s:Point=[r/.32,role==='p'?.83:1,r/.32]
  const lay=(tint:string,curve:[number,number][])=>m.lathe(tint,curve,undefined,undefined,36,s)
  lay(c.groove,[[0,0],[.275,.002],[.287,.007],[.29,.025],[.279,.04],[0,.045]])
  lay(c.body,[[.276,.017],[.291,.019],[.3,.026],[.305,.035],[.305,.043],[.302,.05],[.297,.055],
    [.292,.059],[.293,.063],[.299,.065],[.316,.079],[.32,.093],[.319,.11],[.315,.122],
    [.305,.136],[.288,.147],[.266,.156],[.252,.166],[.236,.179],[.227,.193],[.225,.201],
    [.228,.209],[.236,.214],[.24,.222],[.239,.232],[.232,.241],[.215,.25],[0,.25]])
  lay(c.inset,[[.298,.052],[.298,.06],[.297,.064]])
  lay(c.cove,[[.227,.197],[.227,.207],[.229,.21]])
  if (role==='n') {
    m.lathe(c.body,[[.19,.225],[.216,.247],[.22,.266],[.217,.277],[.205,.289],[0,.293]])
    return
  }
  if (role==='r') {
    m.lathe(c.body,[[.223,.227],[.213,.256],[.204,.273],[.196,.34],[.185,.51],
      [.187,.549],[.193,.56],[.218,.578],[.241,.597],[.246,.613],[0,.62]])
    m.ring(c.cove,[0,.566,0],.202,.006)
    return
  }
  const pivot=role==='p'?.428:h-(role==='b'?.19:.174)
  const x0=role==='p'?.208:.246, min=role==='p'?.092:role==='k'?.132:.108
  const L=pivot-x0
  m.lathe(c.body,[[r*.675,x0-.018],[r*.64,x0],[r*.55,x0+L*.088],
    [r*.487,x0+L*.18],[min+.021,x0+L*.3],[min+.005,x0+L*.47],
    [min,x0+L*.649],[min+.003,x0+L*.811],[min+.011,x0+L*.932],
    [min+.02,pivot],[.155,pivot+.028],[0,pivot+.034]],undefined,undefined,32)
  const w=role==='p'?.879:role==='k'?1.11:1
  m.lathe(c.raised,[[.107,-.012],[.135,-.008],[.153,-.004],[.167,.003],[.17,.011],
    [.163,.019],[.142,.026],[.141,.035],[.204,.05],[.216,.055],[.224,.068],
    [.224,.075],[.218,.084],[.197,.098],[.172,.103],[.14,.118],[0,.122]],
    [0,pivot-.035,0],undefined,32,[w,1,w])
  m.ring(c.inset,[0,pivot-.008,0],.146*w,.006)
}

export function goldwork(m:Clay,role:Role) {
  const [r,h]=profile[role]
  m.ring(brass,[0,.059*(role==='p'?.83:1),0],r*.934,.0055)
  if(role==='r') m.ring(brass,[0,.592,0],.232,.009)
  if(role==='q'||role==='k') {
    m.ring(worn,[0,h-.124,0],role==='k'?.228:.208,.009)
    m.ring(brass,[0,.197,0],r*.709,.006)
  }
}

/** Carve the mitre from circular slices. Each slice is split about the
 * inclined kerf and has a flat cut wall. No decal or painted line. */
function mitre(m:Clay,color:Color) {
  const c=ivory[color], floor=-.023
  const rows: [number,number][]=[
    [-.06,.163],[-.043,.178],[floor,.188],[0,.19],[.018,.189],[.04,.184],[.07,.174],
    [.095,.159],[.112,.147],[.133,.13],[.151,.112],[.173,.093],[.193,.075],[.22,.053],[.244,.036],[.25,.027],
  ]
  m.lathe(c.body,[[.147,-.135],[.116,-.129],[.122,-.111],[.142,-.086],[.163,-.06],[.176,-.044]])
  for (const side of [-1,1]) {
    const xyz:number[]=[],idx:number[]=[],wall:number[]=[],caps:number[]=[],light:number[]=[]
    const n=24
    const cut=(y:number)=>y*.94-.03+side*(y<=floor?0:.022)
    // Each wall ends at a different point on the turned profile. Intersect
    // the two straight segments, sampling once more near the rounded tip.
    const beyond=rows.findIndex(([y,r])=>cut(y)>=r)
    const [y0,r0]=rows[beyond-1],[y1,r1]=rows[beyond]
    const t=(r0-cut(y0))/(r0-cut(y0)+cut(y1)-r1)
    const at=(u:number):[number,number]=>[y0+(y1-y0)*u,r0+(r1-r0)*u]
    const slices=rows.slice(), stop=beyond+1
    slices.splice(beyond,0,at(.8*t),at(t))
    for(let s=0;s<slices.length;s++) {
      const [y,r]=slices[s]
      const x=s<stop?cut(y):r
      const half=Math.sqrt(r*r-x*x)
      if(y>=floor&&s<=stop) {
        const k=wall.length/3
        const shade=.14+.6*((y-floor)/.2)**2
        wall.push(x,y,-half*side)
        light.push(shade)
        if(k) caps.push(k-2,k-1,k)
        if(s<stop) {
          wall.push(x,y,half*side)
          light.push(shade)
          if(k) caps.push(k-1,k+1,k)
        }
      }
      const row=xyz.length/3
      // The short side closes in a fan. The long side continues as full rings.
      if(s===stop&&side>0) {
        xyz.push(r,y,0)
        for(let i=row-n-1;i<row-1;i++)idx.push(i,i+1,row)
        break
      }
      const cap=Math.acos(side*x/r)
      for(let i=0;i<=n;i++){
        const angle=side*Math.PI/2-cap+2*cap*i/n
        if(!i||i===n) xyz.push(x,y,(i?-side:side)*half)
        else xyz.push(r*Math.sin(angle),y,r*Math.cos(angle))
        if(row>0&&i>0) {
          const j=row+i
          // The two arcs sweep in opposite directions as the cut closes.
          // Mirror the diagonal to avoid folding the narrow faces at the lip.
          if((i<=n/2)===(side<0))idx.push(j-n-2,j-n-1,j,j-n-2,j,j-1)
          else idx.push(j-n-2,j-n-1,j-1,j-1,j-n-1,j)
        }
      }
    }
    for(const [data,index] of [[xyz,idx],[wall,caps]]) {
      const g=new BufferGeometry()
      g.setAttribute('position',new Float32BufferAttribute(data,3))
      g.setIndex(index)
      g.computeVertexNormals()
      if(data===wall&&color==='w') g.setAttribute('occlusion',new Float32BufferAttribute(light,1))
      m.stamp(g,data===xyz?c.body:c.cove)
    }
  }
  m.ball(c.body,[0,.269,0],.049)
}

function horse(m:Clay,color:Color) {
  const c=ivory[color]
  // Arched neck and shoulder in profile, tapering toward the poll.
  m.stamp(surface([
    [-.411,.185,.191,0],[-.383,.203,.217,-.015],[-.346,.181,.245,-.019],
    [-.277,.158,.23,-.044],[-.18,.139,.193,-.073],[-.088,.127,.169,-.07],
    [.041,.119,.153,-.059],[.121,.116,.142,-.028],[.194,.117,.133,.014],
    [.26,.103,.102,.042],[.309,.061,.065,.059],[.319,.0,0,.056],
  ],24),c.body)
  m.stamp(surface([
    [-.173,.0,.0,.318],[-.16,.068,.062,.319],[-.133,.094,.092,.317],
    [-.099,.106,.097,.314],[-.065,.095,.123,.287],[-.04,.086,.148,.24],
    [-.012,.087,.146,.2],[.038,.087,.164,.146],[.085,.111,.169,.116],
    [.135,.132,.158,.096],[.188,.122,.147,.081],[.231,.102,.123,.074],
    [.279,.068,.095,.062],[.3,0,0,.051],
  ]),c.body)
  for (const i of [-1,1]) {
    // Jaw, nostrils, carved lips, ears, eye sockets and brow ridge.
    m.ball(c.body,[i*.069,.078,.085],[.074,.103,.102],[.14,0,i*.05])
    m.ball(c.cove,[i*.067,-.076,.387],[.027,.036,.014],[-.23,.55*i,.34*i])
    m.ball(c.inset,[i*.068,-.073,.392],[.014,.025,.012],[-.23,.55*i,.34*i])
    m.tube(c.cove,[[i*.01,-.141,.399],[i*.083,-.129,.366],[i*.089,-.112,.29],[i*.081,-.088,.226]],.006,5,8)
    m.stamp(surface([[.211,.053,.065,.046],[.258,.046,.057,.024],
      [.321,.042,.039,.012],[.391,.027,.021,.009],[.437,0,0,.028]],12),
      c.body,[.032*i,0,0],undefined,[-.05,0,-.132*i])
    m.ball(c.cove,[i*.077,.344,.041],[.016,.063,.009],[-.16,0,-.13*i])
    m.ball(c.cove,[i*.116,.127,.185],[.016,.041,.048],[.12,i*.21,.22*i])
    m.ball(c.inset,[i*.13,.129,.186],[.016,.026,.027])
    m.ball(c.raised,[i*.113,.167,.179],[.023,.028,.066],[.2,.34*i,.04])
    // Swept tendons, and the carved folds of the mane.
    m.tube(c.raised,[[i*.156,-.356,.062],[i*.123,-.23,-.016],[i*.123,-.123,-.042],[i*.111,.019,.015]],.017)
    for(let j=0;j<8;j++) {
      const y=.295-j*.079
      const z=.012-Math.sqrt(j)*.095
      m.ball(j%2?c.body:c.edge,[i*(.044+j*.007),y-.036,z],[.037,.054,.11],[-.21,-.14*i,.18*i])
    }
  }
  m.ball(c.body,[0,.241,.157],[.077,.094,.061],[.72,0,.28])
  m.tube(c.edge,[[0,.285,.024],[0,.181,-.106],[0,-.16,-.246],[0,-.334,-.25]],.057,8,14)
}

export function finial(m:Clay,role:Role,color:Color) {
  const c=ivory[color]
  if(role==='p') {
    m.ball(c.body,[0,0,0],.184)
  } else if(role==='n') horse(m,color)
  else if(role==='b') mitre(m,color)
  else if(role==='r') {
    m.lathe(c.body,[[.219,-.086],[.253,-.081],[.269,-.062],[.268,-.042],[.251,-.026],
      [.251,.041],[.27,.062],[.27,.09],[.26,.102],[.185,.102],[.178,.096],[.177,.061],[0,.062]],undefined,undefined,36)
    m.drum(c.cove,[0,.068,0],.176,.176,.018)
    m.ring(c.groove,[0,-.017,0],.249,.006)
    for (let i=0;i<6;i++) {
      const a=i*tau/6
      m.block(c.body,[.219*Math.sin(a),.137,.219*Math.cos(a)],[.151,.12,.097],.009,[0,a,0])
    }
  } else if (role==='k') {
    m.lathe(c.body,[[.142,-.126],[.155,-.109],[.192,-.088],[.203,-.07],[.204,-.044],
      [.211,-.034],[.224,-.013],[.222,.017],[.21,.04],[.18,.061],[.137,.077],[.08,.091],[.05,.113],[0,.115]],undefined,undefined,36)
    m.ring(c.cove,[0,-.034,0],.21,.008)
    m.ring(c.raised,[0,.012,0],.223,.009)
  } else {
    // Keep the backing below the hollow. The lip stays bright while the
    // inside of the crown and the foot of the central dome fall into shade.
    m.lathe(c.body,[[.146,-.106],[.144,-.073],[.173,-.021],[.199,.014],[.137,.012]])
    m.stamp(surface([
      [-.044,.163,.163,0],[.022,.205,.205,0],[.058,.218,.218,0],[.075,.225,.225,0],
      [.081,.217,.217,0],[.076,.201,.201,0,.47],[.044,.184,.184,0,.135],[.044,.134,.134,0,.06],
    ],72,true),c.raised)
    m.stamp(surface([
      [.008,.144,.144,0,.12],[.052,.151,.151,0,.48],[.087,.146,.146,0,.83],[.12,.131,.131,0,.96],
      [.146,.109,.109,0],[.163,.081,.081,0],[.18,.041,.041,0],
    ],18),c.body)
    m.ball(c.body,[0,.2,0],.055)
  }
}

export function coronet(m:Clay,role:Role) {
  if(role==='q') {
    for(let i=0;i<9;i++) {
      const a=i*tau/9
      m.ball(brass,[.235*Math.sin(a),.19,.235*Math.cos(a)],.025)
    }
    m.ring(brass,[0,.003,0],.201,.01)
    m.ring(brass,[0,.202,0],.054,.005)
  }
  if(role==='k') {
    m.lathe(worn,[[.038,.085],[.06,.104],[.075,.118],[.073,.137],[.043,.146],[0,.15]])
    m.block(brass,[0,.223,0],[.059,.226,.063],.01)
    m.block(brass,[0,.246,0],[.209,.061,.068],.01)
    for(const i of [-1,1]) m.block(brass,[i*.096,.246,0],[.026,.081,.074],.008)
    m.block(brass,[0,.331,0],[.081,.028,.073],.008)
    m.ring(brass,[0,-.037,0],.211,.007)
    m.ball(worn,[0,.246,.032],[.031,.032,.011])
  }
  if(role==='b') m.ring(worn,[0,.245,0],.04,.008)
}

export function carveHand(m:Clay,color:Color,side:number,gesture:string) {
  const c=ivory[color]
  m.ball(c.body,[0,.004,0],[.073,.081,.05])
  m.ball(c.edge,[-side*.061,.034,.022],[.031,.068,.031],[.25,0,-side*.36])
  for(let i=0;i<4;i++) {
    const x=side*(i-1.5)*.038
    const up=gesture==='open'||(gesture==='rude'&&i===1)||(gesture==='point'&&!i)
    const y=1-Math.abs(i-1)*.12
    if(up) {
      const middle=new Vector3(x*.97,.046,0)
      const tip:Point=[x*1.59,.062+.176*y,.018]
      m.tube(c.body,[middle.toArray(),[x*1.29,.133*y,0],tip],.019,8,6)
    } else {
      m.tube(c.body,[[x,.031,-.014],[x,.076,.027],[x,.038,.052]],.023,8,6)
    }
  }
  m.ring(worn,[0,-.065,0],.056,.012)
}
