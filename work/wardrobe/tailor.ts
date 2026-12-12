import { type Clay, type Paint, type Point } from '../../src/art/sculpt'
import { type Fit, panel, polar, type Row, shape, sides, strip, stud, tint } from './cut'

type Band = [y:number, inner:number, outer:number]
type Trims = ReturnType<typeof cut>

// The chest and the overlays share an elliptical dress form. Draft the y
// coordinates from the shoulder seam so the collar always meets the neck.
function cut(m:Clay, f:Fit, skin:string) {
  const { c, role, shoulder:s, eye, feminine, chest:d, reach:w, guard }=f
  const queen=role==='q'
  const waist=queen?.144:feminine?.159:.178
  const rows:Row[]=[
    [.142,.166,.123],[.154,.177,.13],[.186,waist,.125],
    [s-.166,w*.956,d*.95],[s-.09,w*1.063,d*1.075],[s-.035,w*1.075,d*1.034],
    [s+.018,w*1.047,d*.92],[s+.045,w*.972,d*.79],[s+.07,w*.722,d*.666],
    [s+.084,w*.504,d*.604],[s+.087,.063,.053],
  ]
  const r=feminine?.077:.091
  shape(m,tint(skin,.88),[
    [s+.017,r*1.5,r*1.16],[s+.075,r*1.05,r],[s+.111,r*.948,r*.91,.001],
    [s+.145,r*.95,r*.96,.005],[eye-.084,r*1.2,r*1.17,.009],[eye-.071,0,0,.016],
  ])
  shape(m,guard?c.armor:c.coat,rows,24,([x,y,z],a)=>{
    const crease=Math.max(0,1-(y-.175)*3.8)
    const back=Math.max(0,-Math.cos(a))
    return [x,y,z-crease*back*(.006*Math.cos(12*a)+.004*Math.cos(7*a))]
  })
  // Appliqué on front of dress form. Raise it slightly from the seam and
  // compensate for the curvature where a panel leaves the chest center.
  function front(x:number, y:number, gap=.006):Point {
    const height=y+s
    const i=height>=rows.at(-1)![0]?rows.length-1:Math.max(1,rows.findIndex(row=>row[0]>=height))
    const [aY,ax,az=ax]=rows[i-1]
    const [bY,bx,bz=bx]=rows[i]
    const u=Math.min(1,Math.max(0,(height-aY)/(bY-aY)))
    const rx=ax+u*(bx-ax), rz=az+u*(bz-az)
    return [x,height,rz*Math.sqrt(Math.max(.01,1-(x/rx)**2))+gap]
  }
  function stripe(color:Paint, side:number, bands:Band[], gap=.007, cuts=8) {
    panel(m,color,bands.length,cuts,(i,j)=>{
      const [y,x0,x1]=bands[i]
      const t=j/cuts
      return front(side*(x0+t*(x1-x0)),y,gap+.0015*Math.sin(t*Math.PI))
    },false,side<0)
  }
  function hem(color:Paint, side:number, bands:Band[], edge:1|2,gap=.011,r=.004) {
    m.tube(color,bands.map(row=>front(side*row[edge],row[0],gap)),r,5,bands.length*2,false)
  }
  function facing(color:Paint,tip:number, width=.091) {
    stripe(color,1,[[tip,-.002,.002],
      ...(tip<-.166?[[-.166,-width*.49,width*.49] as Band]:[]),
      [-.09,-width*.774,width*.774],[-.035,-width*.87,width*.87],[.018,-width,width],[.045,-width,width],[.066,-width*.83,width*.83]])
  }
  return { front, stripe, hem, facing, s, bottom:.155-s }
}

function shirt(m:Clay,f:Fit, t:Trims) {
  const { c, role, suit }=f, { s, front, stripe, facing, bottom }=t
  const hasTie=role==='p'||role==='k', end=role==='k'?-.239:bottom
  if(suit) facing(c.linen,-.248)
  if(hasTie) {
    stripe(c.color,1,[[end,role==='k'?-.006:-.032,role==='k'?.006:.032],[-.164,-.028,.028],[-.09,-.024,.024],
      [-.035,-.015,.015],[.01,-.015,.015]],.017)
    m.ball(c.color,front(0,.001,.017),[.027,.04,.018],[-.52,0,0])
    m.block(c.gold,front(0,-.118,.021),[.065,.009,.005],.002)
  } else {
    for(const y of [-.055,-.101,-.147,-.193]) m.ball(c.seam,front(0,y,.012),.005)
  }
  const color=role==='p'?c.silk:c.linen
  shape(m,color,[[s+.036,.11,.104],[s+.066,.116,.111],[s+.117,.098,.098],[s+.117,.08,.08]])
  for(const side of sides) {
    const collar:Band[]=[[-.027,.055,.056],[.013,.022,.088],[.036,.008,.104],[.067,.046,.106]]
    stripe(color,side,collar,.024)
    t.hem(tint(color,.7),side,collar,1,.024,.002)
    if(!suit) continue
    const coat:Band[]=[
      [bottom,.0,.004],[end-.015,.0,.038],[-.166,.027,.086],
      [-.09,.063,.14],[-.036,.087,.164],[.004,.095,.129],
    ]
    stripe(c.silk,side,coat,.022)
    t.hem(c.seam,side,coat,1,.025,.003)
    stripe(c.silk,side,[[-.012,.098,.132],[.011,.091,.159],[.045,.083,.147],[.064,.071,.093]],.023)
  }
  if(role==='k') {
    m.ball(c.gold,front(.008,-.272,.011),.014)
    // Pocket square sits between two lips of the welt.
    const edge:Band[]=[[-.112,.102,.165],[-.103,.101,.165],[-.073,.128,.132]]
    stripe(c.color,1,edge,.017)
    stripe(c.silk,1,[[-.121,.097,.169],[-.109,.097,.169]],.02)
  }
  if(role==='p'||role==='b') {
    // Two-tone photo pass with a clip, inset portrait and name strips.
    const side=role==='p'?1:-1
    const [x,y,z]=front(.118*side,-.135,role==='b'?.031:.011)
    const a=.476*side
    function card(color:Paint,x0:number,y0:number,z0:number,width:number,height:number,depth=.003) {
      strip(m,color,[x+x0*Math.cos(a)+z0*Math.sin(a),y+y0,z-x0*Math.sin(a)+z0*Math.cos(a)],
        [width,height,depth],[0,a,0])
    }
    card(c.dark,0,0,0,.086,.091,.008)
    card(c.linen,0,0,.005,.077,.081)
    card(c.color,0,.031,.007,.078,.021)
    card(c.gold,0,.048,.009,.016,.021)
    card(c.steel,-.017,-.006,.008,.027,.034)
    for(let j=0;j<3;j++) card(c.seam,.016,.001-.01*j,.008,.023,.004)
    if(role==='b') {
      m.tube(c.dark,[front(-.1,.03,.041),front(-.078,-.024,.042),[x,y+.043,z+.007]],.007,6,6,false)
    }
  }
}

function armor(m:Clay,f:Fit,t:Trims) {
  const { c, role }=f, { s, front, bottom, stripe, hem }=t
  const heavy=role==='r'
  shape(m,c.belt,[[.154,.182,.133],[.169,.184,.135],[.196,.185,.136],[.202,.177,.13]])
  m.block(c.gold,[0,.179,.138],[.081,.042,.015],.005)
  m.block(c.belt,[0,.179,.146],[.062,.029,.013],.003)
  if(!heavy) {
    const tabard:Band[]=[[bottom+.046,-.07,.07],[-.167,-.072,.072],
      [-.09,-.079,.079],[-.035,-.084,.084],[.02,-.086,.086]]
    stripe(c.silk,1,tabard)
    for(const side of sides) {
      hem(c.color,side,tabard,2,.012,.006)
      const seam:Band[]=[[bottom+.046,.104,.127],[-.166,.107,.135],[-.09,.123,.153],
        [-.035,.136,.165],[.018,.128,.158],[.045,.113,.132]]
      stripe(c.belt,side,seam,.011)
      m.ball(c.gold,front(.137*side,-.083,.012),.009)
    }
  } else {
    for(const side of sides) {
      const raised:Band[]=[[bottom+.045,.0,.026],[-.166,0,.106],[-.09,0,.173],
        [-.035,0,.173],[.018,0,.167],[.037,0,.129]]
      stripe(c.armor,side,raised,.009)
      hem(c.gold,side,raised,2,.015,.006)
      for(const [y,,x] of raised.slice(1,5)) {
        m.ball(c.trim,front(side*(x-.022),y,.015),.0075)
      }
    }
    m.tube(c.trim,[front(0,bottom+.057,.013),front(0,-.166,.017),
      front(0,-.09,.021),front(0,.011,.019)],.008,6,7,false)
  }
  // Concentric plates of the gorget overlap down the sternum.
  shape(m,c.color,[[s+.032,.112,.11],[s+.086,.112,.105],[s+.126,.101,.099],[s+.128,.08,.08]])
  const collar=(a:number,dy:number,rx:number,rz:number):Point=>
    polar(a,s+dy-.062*Math.max(0,Math.cos(a))**3,rx,rz)
  panel(m,c.armor,4,28,(i,j)=>{
    const [h,x,z]=[[.002,.172,.177],[.021,.17,.173],[.061,.13,.141],[.078,.112,.12]][i]
    return collar(j*Math.PI/14,h,x,z)
  },true)
  panel(m,c.gold,2,28,(i,j)=>collar(j*Math.PI/14,.012*i,.174,.179),true)
  stud(m,c,[0,s-.054,.184],.022,c.gem)
}

function hussar(m:Clay, f:Fit,t:Trims) {
  const { c }=f, { s, front, bottom }=t
  shape(m,c.velvet,[[s+.029,.117,.113],[s+.08,.11,.11],[s+.126,.101,.099],[s+.128,.078,.085]])
  shape(m,c.gold,[[s+.11,.106,.104],[s+.122,.105,.103]])
  shape(m,c.color,[[.154,.182,.133],[.163,.19,.138],[.21,.193,.14],[.215,.171,.121]])
  for(const side of sides) {
    for(let k=0;k<5;k++) {
      const y=.012-k*.057, out=.147-.005*k
      m.tube(c.gold,[front(.01*side,y,.013),front(.065*side,y-.024,.014),
        front((out-.02)*side,y-.018,.014),front(out*side,y,.011)],.007,5,8,false)
      m.ball(c.gold,front(out*side,y,.011),.012)
      m.ball(c.shine,front(.012*side,y,.013),.011)
    }
    m.tube(c.gold,[front(side*.009,bottom+.056,.01),front(side*.01,-.167,.01),
      front(side*.011,-.09,.01),front(side*.011,.018,.01)],.005,5,7,false)
  }
}

function stole(m:Clay,f:Fit,t:Trims) {
  const { c }=f, { s, stripe, front, bottom, hem }=t
  shape(m,c.linen,[[s+.034,.105,.114],[s+.097,.105,.102],[s+.115,.096,.094],[s+.115,.086,.081]])
  for(const side of sides) {
    const ribbon:Band[]=[[bottom,.063,.122],[-.166,.068,.128],[-.09,.072,.137],
      [-.035,.075,.147],[.018,.071,.147],[.045,.061,.136],[.068,.062,.116]]
    stripe(c.color,side,ribbon,.01)
    hem(c.gold,side,ribbon,1,.014,.006)
    hem(c.gold,side,ribbon,2,.014,.006)
    m.tube(c.gold,[front(.091*side,.047,.021),front(.074*side,-.038,.023),
      front(.053*side,-.092,.022),front(0,-.145,.022)],.004,5,7,false)
  }
  m.block(c.gold,front(0,-.191,.021),[.019,.111,.016],.005,[-.16,0,0])
  m.block(c.gold,front(0,-.175,.028),[.075,.019,.016],.005)
  stud(m,c,front(0,-.177,.034),.016,c.gem)
}

function gown(m:Clay,f:Fit,t:Trims) {
  const { c, modern }=f, { s, stripe, front, bottom, hem }=t
  const color=modern ? c.silk : c.color
  const trim=modern ? c.trim : c.gold
  shape(m,trim,[[s+.072,.097,.093],[s+.096,.093,.091],[s+.104,.085,.08]])
  t.facing(modern?c.color:c.silk,-.104,.124)
  for(const side of sides) {
    const yoke:Band[]=[[bottom,.019,.057],[-.169,.023,.067],[-.092,.006,.107],
      [-.074,.028,.114],[-.032,.092,.143],[.02,.119,.148],[.04,.119,.134]]
    stripe(color,side,yoke,.012)
    hem(trim,side,yoke,1,.017,.006)
    hem(trim,side,yoke,2,.017,.005)
    const path:Point[]=[]
    for(let j=0;j<=9;j++) {
      const v=j/9
      const a=front(side*(.102-.098*v),.045-.102*Math.sin(v*1.43),.021)
      path.push(a)
      if(!modern) m.ball(c.pearl,a,.008)
    }
    m.tube(c.gold,path,modern?.007:.003,5,9,false)
    if(modern) for(let i=0;i<5;i++) {
      const bottom=-.133+.013*i
      m.tube(c.shine,[front(side*.091,.024,.027),front(side*(.111+.008*i),-.044,.026),
        front(side*(.094+.01*i),bottom,.03)],.0038,5,6,false)
    }
  }
  stud(m,c,front(0,-.067,.026),.022,c.gem)
  for(let i=0;i<4;i++) m.ball(c.gold,front(0,-.137-.048*i,.008),.009)
}

function mantle(m:Clay,f:Fit,t:Trims) {
  const { c }=f, { front, bottom, stripe, hem, s }=t
  shape(m,c.velvet,[[s+.032,.117,.117],[s+.082,.114,.107],[s+.113,.095,.095],[s+.116,.086,.086]])
  const stole:Band[]=[[bottom,.113,.169],[-.167,.081,.164],[-.09,.063,.183],
    [-.035,.055,.189],[.018,.064,.191],[.045,.08,.184],[.068,.073,.126]]
  const ermine=c.coat==='#eadbc0'?c.silk:c.trim
  t.facing(c.color,bottom,.12)
  for(const side of sides) {
    stripe(ermine,side,stole,.021)
    hem(c.gold,side,stole,1,.026,.007)
    hem(c.velvet,side,stole,2,.025,.017)
    for(let i=1;i<=5;i++) {
      const [y,x0,x1]=stole[i]
      m.ball(c.dark,front((x0+(x1-x0)*(i%2?.36:.63))*side,y,.023),
        [.007,.014,.005],[.19,.35*side,.3*side])
    }
    const chain:Point[]=[]
    for(let i=0;i<=6;i++) {
      const u=i/6
      const point=front(side*.146*(1-u),.021-.165*Math.sin(u*Math.PI*.5),.04)
      chain.push(point)
      if(i<6) m.ball(i%2?c.shine:c.gold,point,[.02,.017,.012])
    }
    m.tube(c.gold,chain,.007,5,7,false)
  }
  stud(m,c,front(0,-.165,.037),.041,c.gem)
}

function uniform(m:Clay,f:Fit,t:Trims) {
  const { c }=f, { s, front, stripe, hem, bottom }=t
  if(f.role==='n') {
    // Racing jacket, contrast shoulder piping and an asymmetric zip.
    shape(m,c.color,[[s+.039,.125,.117],[s+.069,.117,.11],[s+.119,.103,.099],[s+.12,.08,.08]])
    const zip:Band[]=[[bottom,.045,.063],[-.166,.026,.046],[-.09,.007,.027],
      [-.035,-.017,.003],[.018,-.047,-.027],[.054,-.064,-.044]]
    stripe(c.dark,1,zip,.012)
    hem(c.gold,1,zip,1,.017,.005)
    m.block(c.gold,front(-.02,-.013,.021),[.015,.052,.01],.004,[0,0,-.34])
    for(const side of sides) {
      const seam:Band[]=[[bottom,.081,.111],[-.166,.101,.128],[-.09,.108,.142],
        [-.035,.125,.157],[.018,.112,.147],[.045,.085,.114]]
      stripe(c.color,side,seam)
      hem(c.seam,side,seam,1)
    }
  } else {
    shape(m,c.dark,[[s+.043,.12,.111],[s+.075,.113,.104],[s+.113,.102,.098],[s+.12,.082,.08]])
    for(const side of sides) {
      const strap:Band[]=[[bottom,.114,.144],[-.166,.125,.152],[-.09,.136,.168],
        [-.035,.142,.171],[.018,.126,.158],[.045,.111,.153],[.067,.107,.113]]
      stripe(c.steel,side,strap,.008)
      hem(c.seam,side,strap,1)
      m.block(c.armor,front(side*.088,-.162,.012),[.103,.086,.018],.004,[0,.26*side,0])
      m.block(c.steel,front(side*.088,-.133,.024),[.111,.03,.018],.003,[0,.26*side,0])
    }
    stud(m,c,front(.089,-.057,.012),.043,c.dark,.26)
    m.block(c.dark,front(-.097,-.061,.012),[.087,.064,.027],.007,[0,-.31,0])
    for(let j=0;j<3;j++) m.block(c.trim,front(-.097,-.048-.013*j,.026),[.061,.004,.006],.002,[0,-.31,0])
    m.tube(c.dark,[front(-.115,-.044,.016),front(-.124,.016,.028),[-.102,s+.069,.038]],.009,6,8)
  }
}

export function tailor(m:Clay,f:Fit,skin:string) {
  const t=cut(m,f,skin)
  if(f.role==='q') gown(m,f,t)
  else if(f.modern) {
    if(f.role==='r'||f.role==='n') uniform(m,f,t)
    else shirt(m,f,t)
  } else if(f.guard) armor(m,f,t)
  else if(f.role==='b') stole(m,f,t)
  else if(f.role==='n') hussar(m,f,t)
  else mantle(m,f,t)
}
