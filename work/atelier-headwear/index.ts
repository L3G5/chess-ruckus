import { type Clay, halfPi, type Paint, type Point, tau } from '../../src/art/sculpt'
import { cord, type Fit, panel, polar, shape, sides, stud } from '../wardrobe/cut'

// A turned and beveled band with room for the hair behind the ear.
function band(m:Clay, color:Paint, r:number, y:number, h:number, back=0) {
  const depth=.014+back
  shape(m,color,[
    [y,r-.013,r+depth-.013,-back],[y+.001,r,r+depth,-back],[y+.004,r+.002,r+depth+.002,-back],
    [y+h-.004,r+.002,r+depth+.002,-back],[y+h,r-.01,r+depth-.01,-back],
  ],24)
}

// Turn the seat right back into the hair. When a head tips up, the observer
// sees the velvet lining. The back of the circlet is finished on both sides.
function circlet(m:Clay,f:Fit) {
  const { c,modern,role }=f
  const y=role==='q'?.125:.137
  // Allow for the wave at the nape under the tilted photo setting.
  const back=role==='q'?.005:0
  const fit=([x,y,z]:Point,a:number):Point=>[x,y,z+back*(Math.cos(a)-1)]
  shape(m,c.velvet,[[.09,.107,.118],[.079,.147,.158],[.081,.16,.175],
    [.102,.159,.174],[y-.003,.154,.169],[y-.011,.105,.12]],24,fit,(_,i)=>[.32,.54,.78,.58,.51,.29][i])
  shape(m,c.gold,[[.083,.153,.168],[.089,.165,.18],[.098,.164,.179],
    [y-.008,.164,.179],[y,.165,.18],[y+.001,.149,.164],[y-.011,.132,.147],
    [.087,.132,.147],[.082,.153,.168]],24,fit,(_,i)=>[.56,.81,1,.9,1,.94,.39,.39,.56][i])
  if(!modern)band(m,c.shine,.165,y-.006,.011,back)
  band(m,c.shine,.165,.082,.011,back)
}

// A piece of folded plate with a ridge along the outside. Section widths
// are chord distances, even where the folds approach the axis of a crown.
type Fold = [y:number,radius:number,width:number,depth:number]
function leaf(m:Clay,metal:Paint,angle:number,rows:Fold[]) {
  const sn=Math.sin(angle), cs=Math.cos(angle)
  panel(m,metal,rows.length,4,(i,j)=>{
    const [y,r,w,h]=rows[i], d=r+[0,h,0,-.64*h][j]
    const u=[-w,0,w,0][j]
    return [sn*d+cs*u,y,cs*d-sn*u]
  },true,false,(_,j)=>[.76,1.28,.88,.58][j])
}

function crown(m:Clay,f:Fit) {
  const { c,modern }=f
  const trim=modern?c.shine:c.gold
  circlet(m,f)
  // Gather the velvet beneath four rising arches. Keep the modern dome
  // smoother with a brighter metal finish.
  shape(m,modern?c.armor:c.velvet,[[.109,.145,.16],[.138,.161,.174],[.163,.172,.182],[.187,.173,.183],
    [.216,.158,.166],[.241,.126,.132],[.257,.082,.086],[.264,.038,.04],[.266,0,0]],32,
    ([x,y,z],a,i)=>{
      const fold=(1-Math.cos(4*a))*.5*Math.sin(Math.PI*i/8)
      const arc=1+fold*(modern?.013:.052)
      return [x*arc,y+.009*fold,z*arc]
    },(a,i)=>.87-.18*Math.cos(4*a)-.39*Number(i<2))
  for(let j=0;j<8;j++) {
    const a=tau*j/8, z=.014*Math.cos(a)**2
    if(j%2===0) {
      leaf(m,trim,a,[
        [.122,.157+z,.031,.016],[.146,.169+z,.033,.016],[.17,.178+z,.021,.015],
        [.198,.177+z,.019,.014],[.228,.16+z,.018,.014],[.25,.126+.7*z,.016,.013],
        [.266,.08+.4*z,.017,.012],[.273,.025,.021,.009],[.278,.008,.011,.009],
      ])
      stud(m,c,polar(a,.114,.165,.18),.024,c.gem,a)
    } else {
      leaf(m,trim,a,[
        [.123,.16+z,.033,.011],[.15,.18+z,.013,.014],[.173,.187+z,modern?.026:.031,.016],
        [.203,.188+z,.01,.009],[.211,.19+z,0,0],
      ])
      stud(m,c,polar(a,.173,.196,.211),.014,c.pearl,a)
    }
  }
  m.lathe(c.gold,[[.03,.251],[.058,.268],[.052,.277],[.031,.284],[.027,.314]],undefined,undefined,16)
  m.ball(c.shine,[0,.297,0],[.039,.029,.039])
  // The palms in The royal shield track the outer faces at y=.387.
  m.block(trim,[0,.374,0],[.043,.163,.038],.006)
  m.block(trim,[0,.387,0],[.174,.042,.04],.006)
  if(!modern) {
    for(const j of sides) m.block(c.gold,[.083*j,.387,0],[.017,.056,.048],.004)
    m.block(c.gold,[0,.454,0],[.058,.017,.048],.004)
  }
  stud(m,c,[0,.388,.019],.027,c.gem)
}

function tiara(m:Clay,f:Fit) {
  const { c,modern }=f
  circlet(m,f)
  if(modern) {
    // A fan of solid folded rays with alternating polished faces.
    for(let j=-6;j<=6;j++) {
      const a=j*.266
      const h=.201+.145*Math.max(0,Math.cos(a))**2-(j%2?.061:0)
      const z=.015*Math.cos(a)**2
      const r=.16+z
      const at=(t:number)=>.116+t*(h-.116)
      leaf(m,j%2?c.gold:c.shine,a,[
        [.109,r-.008,.017,.01],[at(.19),r+.007,.021,.013],[at(.39),r+.022,.026,.021],
        [at(.76),r+.043,.014,.008],[h,r+.051,0,0],
      ])
      if(j%2===0) {
        const size=j===0?.024:.017
        stud(m,c,polar(a,at(.39),.198,.213),size,j===0?c.gem:c.pearl,a)
      }
    }
    // Both fittings sit on posts that reach inside the smallest ear. Keep
    // them close to the lobe as the hat pivots back for the cameo.
    m.ball(c.gold,[.133,-.019,.002],[.022,.023,.014])
    m.tube(c.dark,[[.149,-.018,.003],[.151,-.062,.068],[.113,-.098,.141],
      [.061,-.109,.163]],.005,6,9,false)
    m.ball(c.dark,[.058,-.109,.165],[.026,.014,.016],[0,-.3,0])
    m.ball(c.gold,[-.122,-.042,.002],[.02,.009,.01])
    m.ball(c.shine,[-.136,-.042,.004],.009)
    m.drum(c.gold,[-.136,-.059,.004],.003,.004,.028,undefined,6)
    m.lathe(c.shine,[[0,-.021],[.012,-.009],[.011,.001],[.004,.019],[0,.02]],
      [-.136,-.079,.004],undefined,8)
    return
  }
  // Arched tracery gathers around a flared setting at every point.
  for(let j=0;j<9;j++) {
    const a=tau*j/9
    const h=.219+.111*((1+Math.cos(a))/2)**3
    const at=(t:number)=>.116+(h-.116)*t
    const r=.159+.015*Math.cos(a)**2
    for(const side of sides) {
      const arc=(u:number,t:number,d:number,w:number):[number,number,number,number]=>
        [...polar(a+side*u,at(t),.159+d,.174+d),w]
      cord(m,c.gold,[arc(.349,0,0,.015),arc(.255,.065,.011,.011),arc(.166,.19,.018,.008),
        arc(.117,.37,.026,.008),arc(.093,.51,.032,.009),arc(.052,.62,.035,.01)])
    }
    leaf(m,c.shine,a,[
      [.108,r-.004,.024,.011],[at(.28),r+.02,.009,.009],[at(.51),r+.034,.032,.015],
      [at(.78),r+.042,.014,.011],[h,r+.047,.007,.007],
    ])
    stud(m,c,polar(a,at(.51),.204,.219),j===0?.029:.019,j%3===0?c.gem:c.pearl,a)
    m.ball(c.shine,polar(a,h,.206,.221),j===0?.017:.013)
  }
}

function footman(m:Clay,f:Fit) {
  const { c }=f
  // Raise the front of the kettle over the eyebrows, bell the skirt down
  // behind the ears. The lip rolls back onto the dark lining underneath.
  const skirt=(color:Paint,rows:number[][])=>shape(m,color,rows.map(([y,r])=>[y,r,r===0?0:r+.013]),28,
    ([x,y,z],a,i)=>{
      const k=rows[i][2], t=Math.cos(a), front=Math.max(0,t)
      const flute=1+(rows[i][4]??0)*Math.cos(7*a)**2
      return [x*flute,y+k*(.029*t+.025*front**3),z*flute-.009*k]
    },(_,i)=>rows[i][3]??1)
  skirt(c.dark,[[.074,.119,.19,.64],[.073,.158,.28,.31],[.028,.197,1,.52]])
  skirt(c.steel,[[.028,.197,1,.28],[.026,.205,1,.62],[.03,.211,1],[.037,.211,1],[.043,.205,1],[.042,.201,1,.6]])
  skirt(c.armor,[[.041,.203,1,.45],[.045,.201,.98],[.059,.183,.7],[.088,.16,.22,.77]])
  skirt(c.steel,[[.078,.166,.33,.38],[.088,.165,.22],[.106,.159,.17,.87],[.108,.153,.17,.43]])
  skirt(c.armor,[[.102,.156,.17,.63],[.126,.153,.1,.97,.014],[.162,.143,.06,1,.024],
    [.193,.11,0,1,.035],[.215,.066,0,1,.022],[.221,.032,0],[.222,0,0]])
  for(let j=0;j<8;j++) {
    const a=tau*(j+.5)/8, t=Math.cos(a)
    m.ball(c.gold,polar(a,.095+.0058*t+.005*Math.max(0,t)**3,.161,.174),[.009,.009,.006],[0,a,0])
  }
  // The folded ridge runs over the helmet from brow to nape.
  const comb=[
    [.11,.165,.007,.012],[.142,.16,.004,.011],[.171,.143,.012,.016],[.203,.104,.017,.015],
    [.218,.062,.021,.009],[.222,.005,.027,0],[.218,-.06,.02,-.01],[.203,-.103,.014,-.014],
    [.171,-.143,.01,-.016],[.142,-.16,.003,-.011],[.096,-.167,.001,-.011],
  ]
  panel(m,c.steel,comb.length,5,(i,j)=>{
    const [y,z,h,d]=comb[i]
    const width=[-.027,-.019,-.006,.006,.019,.027][j]
    const k=[-.83,.1,1,1,.1,-.83][j]
    return [width,y+k*h,z+k*d]
  },false,false,(_,j)=>[.3,.63,1.24,1.24,.63,.3][j])
}

function visor(m:Clay,f:Fit) {
  const { c,modern,role }=f
  const racing=modern && role==='n'
  const r=racing?.181:modern?.171:.16
  const edge=(i:number,j:number):Point=>{
    const a=.099*(j-11), k=Math.max(0,Math.cos(a*1.42))
    const [reach,rise]=[[0,0],[1,0],[1.04,.005],[1,.012],[.01,.011]][i]
    const y=.072+(racing?.043:.035)*k+.011*k*reach+rise
    const seat=reach===0||reach===.01?.011:0
    return polar(a,y,r+.008*reach*k-seat,r+.017+(.214-r)*k*reach-seat)
  }
  panel(m,c.dark,5,22,edge,false,false,(i)=>[.26,.39,.73,1,.7][i])
  if(!racing)m.tube(c.gold,Array.from({length:23},(_,j)=>edge(3,j)),.003,5,22,false)
}

// The parapet shares a continuous lower edge with the hat. Set the top
// inside the teeth to leave a dark line visible even from high above.
function battlements(m:Clay,f:Fit) {
  const { c,modern }=f
  const y=modern?.209:.211, r=modern?.211:.191, h=modern?.061:.077
  const top:Paint=modern?c.coat:c.armor
  const rim:Paint=modern?c.seam:c.steel
  const ring=(color:Paint,rows:number[][])=>shape(m,color,rows.map(([a,d])=>[y+a,r+d,r+d===0?0:r+d+.012]),32,
    undefined,(_,i)=>rows[i][2]??1)
  ring(rim,[[-.03,-.027],[-.018,.001],[-.005,.004],[0,.002],[.001,-.039,.57]])
  ring(c.gold,[[-.021,0],[-.018,.004],[-.012,.004],[-.01,.002]])
  ring(top,[[.001,-.037,.5],[-.004,-.056,.57],[.001,-r,.8]])
  for(let i=0;i<8;i++) {
    const a=tau*i/8
    const outline=(j:number,dy:number,d:number)=>{
      const inner=r-.056+d, outer=r-d
      const radius=[outer,outer,outer-.009,inner+.009,inner,inner,inner+.009,outer-.009][j]
      const angle=[-.178,.178,.226,.226,.178,-.178,-.226,-.226][j]
      return polar(a+angle*(1-16*d),y+dy,radius,radius+.012)
    }
    const rows=[[-.003,0],[.01,.003],[h-.012,.003],[h-.009,0]]
    panel(m,top,4,8,(k,j)=>outline(j,rows[k][0],rows[k][1]),true,false,i=>[.57,.84,1,1][i])
    panel(m,c.trim,3,8,(k,j)=>outline(j,[h-.009,h-.004,h][k],k===2?.004:0),true)
    panel(m,c.trim,2,8,(k,j)=>k?polar(a,y+h,r-.028,r-.016):outline(j,h,.004),true)
  }
}

function guard(m:Clay,f:Fit) {
  const { modern,c }=f
  if(modern) {
    // A peaked cap with a steep cloth rise and a braided chin strap.
    shape(m,c.dark,[[.088,.115,.128],[.082,.167,.18],[.087,.175,.189],[.126,.178,.192]])
    shape(m,c.coat,[[.12,.178,.191],[.138,.186,.2],[.166,.204,.216],[.193,.207,.219]],32,
      undefined,(_,i)=>[.66,.88,1,.72][i])
    visor(m,f)
    for(const side of sides) {
      m.tube(c.gold,[[0,.131,.2],[side*.09,.119,.169],[side*.153,.108,.092],
        [side*.177,.109,.016]],.006,6,10,false)
      m.ball(c.gold,[side*.177,.11,.017],[.009,.014,.014])
    }
    stud(m,c,[0,.163,.212],.038,c.steel)
  } else {
    shape(m,c.steel,[[.082,.114,.126],[.073,.164,.178],[.078,.172,.186],[.1,.172,.186]])
    shape(m,c.armor,[[.095,.17,.184],[.13,.173,.187],[.174,.18,.194],[.196,.186,.198]],32,
      ([x,y,z],a,i)=>{
        const fold=1+.017*Math.cos(a*8)*Math.sin(Math.PI*i/3)
        return [x*fold,y,z*fold]
      },(_,i)=>[.65,1,.84,.5][i])
    band(m,c.gold,.173,.091,.013)
    stud(m,c,[0,.141,.188],.028,c.gem)
    // Articulated cheek pieces. The folded edge tapers in toward the jaw.
    for(const s of sides) {
      const rows=[
        [-.14,.132,.148,.65],[-.133,.142,.155,.73],[-.106,.159,.174,.86],
        [-.051,.17,.181,1],[.014,.174,.185,1],[.056,.17,.183,.96],[.085,.166,.181,.89],
      ]
      const plate=(i:number,j:number,depth=0):Point=>{
        const [y,x,z,w]=rows[i], t=j/6-1
        const a=s*(1.59+t*w*.672)
        const bend=.028*t*t*(1-i/6)+.011*t
        return polar(a,y+bend,x+depth,z+depth)
      }
      panel(m,c.armor,7,12,plate,false,s<0,(i,j)=>.68+.36*Math.sin(Math.PI*j/12)-.24*Number(i===6))
      panel(m,c.steel,7,6,(i,j)=>plate(i,2*j,-.008),false,s>0)
      const edge=[...rows.map((_,i)=>plate(6-i,0)),...Array.from({length:12},(_,j)=>plate(0,j+1)),
        ...rows.slice(1).map((_,i)=>plate(i+1,12))]
      m.tube(c.steel,edge,.008,5,21,false)
      m.tube(c.gold,rows.map((_,i)=>plate(i,0,.005)),.004,5,7,false)
      const pivot=1.31*s
      stud(m,c,polar(pivot,.032,.17,.183),.018,c.steel,pivot)
    }
  }
  battlements(m,f)
}

function mitre(m:Clay,f:Fit) {
  const { c }=f
  // Both leaves and the embroidery use the same elliptical sections.
  const section=[
    [.087,.149,.167,0],[.133,.161,.175,0],[.171,.171,.17,0],
    [.213,.177,.161,.004],[.241,.17,.152,.013],[.294,.128,.135,.039],
    [.352,.07,.117,.069],[.411,.004,.102,.101],
  ]
  const stitch=(y:number,a:number,offset:number,side:number):Point=>{
    let i=1
    while(i<section.length-1 && section[i][0]<y)i++
    const lo=section[i-1],hi=section[i],k=(y-lo[0])/(hi[0]-lo[0])
    const at=(n:number)=>lo[n]+k*(hi[n]-lo[n])
    return [(at(1)+offset)*Math.sin(a),y,side*(at(3)+(at(2)-at(3)+offset)*Math.cos(a))]
  }
  for(const side of sides) {
    const silk=(y:number,a:number,offset=0)=>stitch(y,a,offset,side)
    const at=(i:number,j:number)=>silk(section[i][0],(j-9)*Math.PI/18)
    panel(m,c.silk,8,18,at,false,side<0,(i,j)=>[.6,.68,.96,1,1,.99,.93,.91][i]*(1-.18*Math.abs(j/9-1)**3))
    panel(m,c.velvet,8,10,(i,j)=>silk(section[i][0],(j-5)*Math.PI/10,-.009),false,side>0,i=>.34+i*.075)
    for(const edge of [0,18]) m.tube(c.gold,section.map((_,i)=>at(i,edge)),.008,5,8,false)
    m.tube(c.gold,section.map(([y])=>silk(y,0,.002)),.008,6,9,false)
    for(const edge of [-.742,.742]) m.tube(c.seam,section.map(([y])=>silk(y,edge)),.003,4,8,false)
    m.ball(c.gold,[0,.409,.102*side],.013)
  }
  band(m,c.color,.17,.091,.048)
  band(m,c.gold,.173,.086,.013)
  band(m,c.gold,.173,.132,.012)
  const ribbon=[[-.019,-.002],[-.017,.006],[-.011,.009],[.011,.009],[.017,.006],[.019,-.002]]
  panel(m,c.color,6,18,(i,j)=>{
    const a=(j-9)*.17
    const [y,r]=ribbon[i]
    return stitch(.241+Math.sin(a)*.081+y,a,r,1)
  })
  stud(m,c,[0,.241,.161],.031,c.gem)
}

function reporter(m:Clay,f:Fit) {
  const { c }=f
  // The padded bridge presses against the hair. A diagonal break in the
  // white shell continues the cut on the earpieces over the head.
  const arc=(a:number,rise:number,z:number):Point=>[
    (.179+rise)*Math.sin(a),.001+(.224+rise)*Math.cos(a),z-.01,
  ]
  const pad=[[.003,-.046],[-.012,-.051],[-.02,-.035],[-.02,.035],[-.012,.051],[.003,.046]]
  panel(m,c.dark,pad.length,18,(i,j)=>arc((j-9)*.15,pad[i][0],pad[i][1]))
  const bow=[[0,-.047],[.013,-.052],[.021,-.044],[.023,.044],[.013,.052],[0,.047]]
  for(const s of sides) {
    panel(m,c.pearl,bow.length,10,(i,j)=>{
      const [depth,z]=bow[i], t=j/10
      return arc(s*(1.35*t+.106*(1-t))+z*4*(1-t),depth,z)
    },false,s>0)
    const center:Point=[s*.151,-.012,-.008]
    const swivel:Point=[0,0,-s*halfPi]
    m.lathe(c.dark,[[0,-.042],[.063,-.042],[.077,-.029],[.082,-.01],[.08,.014],[.068,.024]],
      center,swivel,16,[1.12,1,1])
    m.lathe(c.pearl,[[.067,.015],[.082,.021],[.082,.041],[.075,.052],[.055,.052]],
      center,swivel,18,[1.12,1,1])
    m.lathe(c.steel,[[.067,.05],[.065,.055],[.057,.058]],center,swivel,16,[1.12,1,1])
    m.lathe(c.color,[[.06,.055],[.056,.062],[.041,.065],[0,.065]],center,swivel,16,[1.12,1,1])
    m.block(c.shine,[s*.217,-.012,-.008],[.008,.102,.015],.003,[.59,0,0])
  }
  panel(m,c.color,bow.length,2,(i,j)=>{
    const [depth,z]=bow[i]
    return arc(z*4+(j-1)*.106,depth-(j===1?.004:0),z)
  },false,true)
  m.tube(c.dark,[[-.192,-.039,.022],[-.178,-.086,.063],[-.127,-.102,.13],
    [-.076,-.109,.163]],.007,7,9,false)
  m.ball(c.dark,[-.072,-.108,.165],[.033,.018,.02],[0,.31,.08])
  m.ball(c.color,[-.072,-.104,.175],[.017,.014,.012])
}

// A raised horse emblem identifies both riders.
function horseBadge(m:Clay,f:Fit,y:number,z:number) {
  const { c }=f
  const at:Point=[0,y,z]
  m.lathe(c.dark,[[0,-.028],[.055,-.012],[.061,-.005],[.061,.005],[.052,.013],[0,.014]],at,[halfPi,0,0],20)
  m.lathe(c.gold,[[.061,0],[.062,.006],[.056,.011],[.053,.009]],at,[halfPi,0,0],20)
  const profile=[
    [-.034,-.032,.033],[-.027,-.028,.034],[-.016,-.013,.029],[-.003,-.005,.027],
    [.005,-.021,.026],[.013,-.031,.023],[.021,-.026,.017],
    [.029,-.022,.009],[.032,-.021,-.005],[.045,-.025,-.02],
  ]
  panel(m,c.shine,profile.length,2,(i,j)=>{
    const [h,l,r]=profile[i]
    return [l+(r-l)*j*.5,y+h,z+(j===1?.025:.014)]
  })
  m.ball(c.shine,[-.027,y+.005,z+.016],[.012,.018,.008],[0,0,-.72])
  m.ball(c.dark,[-.015,y+.018,z+.022],.005)
  m.drum(c.gold,[0,y-.035,z+.017],.005,.005,.071,[0,0,halfPi],6)
}

function helmet(m:Clay,f:Fit) {
  const { c }=f
  // Continue the shell down over each ear and cut it back at the nape for
  // the bun. The rim on the eye port rises above the eyebrows at centre.
  const dome=[
    [.126,.18],[.166,.165],[.198,.139],[.222,.105],[.239,.061],[.245,0],
  ]
  const rim=(a:number)=>{
    const angle=Math.abs(a>Math.PI?a-tau:a)
    const drop=Math.min(1,Math.max(0,(angle-.83)*3.3))
    const nape=Math.min(1,Math.max(0,(angle-1.45)*.82))
    return .108-.226*drop+.135*nape-.014*Math.sin(2*a)**2*(1-drop)
  }
  const cuts=40
  const cheek=(a:number,k:number,d:number):Point=>{
    const y=rim(a), r=.18+Math.min(0,y)*(1-k)*.23
    return polar(a,y+(.126-y)*k,r+d,r+.012+d)
  }
  panel(m,c.armor,3+dome.length,cuts,(i,j)=>{
    const a=tau*j/cuts
    if(i<3)return cheek(a,[0,.14,.57][i],[0,.004,.006][i])
    const [y,r]=dome[i-3]
    return polar(a,y,r,r===0?0:r+.012)
  },true,false,i=>i===0?.64:i===1?.95:1)
  panel(m,c.dark,4,cuts,(i,j)=>{
    const x=tau*j/cuts
    const [px,y,pz]=cheek(x,0,[-.044,-.007,.003,.003][i])
    return [px,y+[.014,-.01,-.009,.008][i],pz]
  },true)
  for(const side of sides) {
    const pivot:Point=[side*.174,.038,.05],axis:Point=[0,0,-side*halfPi]
    m.lathe(c.dark,[[.03,-.017],[.044,-.01],[.045,.006],[.037,.016],[0,.016]],pivot,axis,16)
    m.lathe(c.trim,[[.027,.013],[.031,.018],[.025,.023],[0,.023]],pivot,axis,16)
    // Paint the racing stripes flush with the dome, continuing over the
    // peak. Both stripes end under the horse emblem on the forehead.
    const line=[...dome,...dome.slice(0,-1).reverse(),[.079,.186],[.032,.184],[.019,.18]]
    panel(m,c.color,line.length,2,(i,j)=>{
      const [y,r]=line[i], width=1-.42*Math.sin(i*.28)
      const x=(side*.041+(j-1)*.018)*width
      if(r===0)return [x,y+.002-.09*Math.abs(x),0]
      const z=(r+.014)*Math.sqrt(1-(x/r)**2)
      return [x,y+.002,i<dome.length?z:-z]
    })
  }
  visor(m,f)
  horseBadge(m,f,.169,.192)
}

function rider(m:Clay,f:Fit) {
  const { c,modern }=f
  if(modern)return helmet(m,f)
  shape(m,c.coat,[[.083,.127,.144],[.124,.163,.173],[.157,.17,.18],[.19,.18,.191],
    [.207,.177,.189],[.208,.155,.166],[.211,0,0]],32,undefined,(_,i)=>[.39,.78,1,.81,1,.78,.99][i])
  band(m,c.belt,.164,.079,.041)
  band(m,c.gold,.167,.113,.012)
  band(m,c.gold,.18,.188,.018)
  visor(m,f)
  for(const side of sides) {
    m.tube(c.gold,[[0,.183,.19],[side*.075,.134,.157],[side*.139,.127,.103],
      [side*.173,.158,.014]],.007,6,9,false)
    m.ball(c.shine,[side*.169,.158,.008],.014)
  }
  horseBadge(m,f,.17,.192)
  // Fan out the plume. Longer feathers bend farther toward the back.
  const path=[
    [.184,.127,.021],[.235,.133,.047],[.29,.113,.064],[.332,.067,.073],
    [.35,.014,.074],[.347,-.051,.065],[.325,-.116,.05],[.276,-.174,.035],
    [.212,-.221,.017],[.164,-.234,0],
  ]
  for(let j=-3;j<=3;j++) {
    const off=Math.abs(j)
    const pattern=j===0?c.light:off===1?c.color:off===2?c.velvet:c.color
    const tuft=path.map(([y,z,r],i):[number,number,number,number]=>[
      j*r*.304+.006*Math.sin(j+i),y-r*.184*off+.022*Math.sin(3*j+1.2)*i*i/81,
      z-r*.11*off+.018*Math.cos(2*j+.6)*i*i/81,r*(.74-.124*off)])
    cord(m,pattern,tuft,6)
  }
}

export function headwear(m:Clay,f:Fit) {
  switch(f.role) {
    case 'p': if(!f.modern) footman(m,f); break
    case 'r': guard(m,f); break
    case 'b': if(f.modern) reporter(m,f); else mitre(m,f); break
    case 'q': tiara(m,f); break
    case 'k': crown(m,f); break
    case 'n': rider(m,f); break
  }
}
