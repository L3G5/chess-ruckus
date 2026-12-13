import { type Clay, halfPi, type Paint, type Point, tau } from '../../src/art/sculpt'
import { cord, type Fit, panel, polar, shape, sides, strip, stud } from './cut'

// A turned and beveled band with room for the hair behind the ear.
function band(m:Clay, color:Paint, r:number, y:number, h:number, depth=.014) {
  shape(m,color,[
    [y,r-.013,r+depth-.013],[y+.001,r,r+depth],[y+.004,r+.002,r+depth+.002],
    [y+h-.004,r+.002,r+depth+.002],[y+h,r-.01,r+depth-.01],
  ],24)
}

function crown(m:Clay, f:Fit) {
  const { c,modern }=f
  const rim=modern?.165:.17
  const trim=modern?c.shine:c.gold
  shape(m,modern?c.armor:c.velvet,[[.096,.152,.17],[.142,.178,.183],
    [.187,.175,.18],[.224,.153,.16],[.247,.114,.125],[.26,.06,.07],[.265,.002,.002]],32)
  band(m,c.shadow,rim,.076,.062)
  band(m,trim,rim+.004,.084,.047)
  band(m,c.shine,rim+.007,.082,.012)
  band(m,c.shine,rim+.007,.131,.011)
  for(let j=0;j<8;j++) {
    const a=tau*j/8
    stud(m,c,polar(a,.111,rim+.008,rim+.023),.018,j%2===0?c.gem:c.pearl,a)
    const node=(y:number,r:number,t:number):[number,number,number,number]=>[
      ...polar(a,y,r,r+.01),t]
    if(j%2===0) {
      cord(m,trim,[node(.133,.169,.019),node(.169,.184,.018),node(.2,.18,.016),
        node(.249,.139,.014),node(.272,.067,.013),node(.277,.008,.014)],8)
    } else {
      cord(m,trim,[node(.134,.169,.018),node(.176,.185,.012),node(.196,.191,.015)])
      m.ball(c.shine,polar(a,.201,.19,.199),.019)
    }
  }
  m.drum(c.gold,[0,.274,0],.036,.055,.026,undefined,16)
  m.ball(c.shine,[0,.296,0],[.038,.03,.038])
  // Broad arms of the cross read even when viewed from above.
  m.block(trim,[0,.374,0],[.043,.163,.038],.006)
  m.block(trim,[0,.387,0],[.174,.042,.04],.006)
  if(!modern) {
    for(const j of sides) m.block(c.gold,[.083*j,.387,0],[.017,.056,.048],.004)
    m.block(c.gold,[0,.454,0],[.058,.017,.048],.004)
  }
  stud(m,c,[0,.388,.02],.024,c.gem)
}

function tiara(m:Clay,f:Fit) {
  const { c,modern }=f
  band(m,c.shadow,.176,.08,.036)
  band(m,c.gold,.177,.087,.029)
  band(m,c.shine,.181,.079,.011)
  band(m,c.shine,.181,.117,.011)
  if(modern) {
    // A fan of alternating faceted stones and rays, with an in-ear monitor
    // and stage microphone tucked under the hair on the opposite side.
    for(let j=-6;j<=6;j++) {
      const a=j*.263
      const h=.201+.14*Math.cos(a)**3-(j%2?.048:0)
      const ray=(delta:number,y:number,r:number):Point=>polar(a+delta,y,r,r+.015)
      const rows=[
        [ray(-.109,.111,.176),ray(0,.111,.192),ray(.109,.111,.176)],
        [ray(-.121,.17,.192),ray(0,.176,.211),ray(.121,.17,.192)],
        [ray(0,h,.233),ray(0,h+.005,.235),ray(0,h,.233)],
      ]
      panel(m,j%2?c.shine:c.trim,3,2,(i,k)=>rows[i][k])
      panel(m,c.gold,3,2,(i,k)=>rows[i][k],false,true)
      if(j%2===0) {
        cord(m,c.gold,[[...rows[0][1],.005],[...rows[1][1],.009],[...rows[2][1],.003]])
        stud(m,c,ray(0,.17,.207),.019,j===0?c.gem:c.pearl,a)
      }
    }
    m.ball(c.gold,[.154,-.009,0],[.018,.033,.024])
    m.tube(c.dark,[[.162,-.009,0],[.158,-.062,.068],[.113,-.098,.141],
      [.061,-.109,.163]],.005,6,9,false)
    m.ball(c.dark,[.058,-.109,.165],[.026,.014,.016],[0,-.3,0])
    m.ball(c.gold,[-.145,-.054,.006],[.012,.031,.012])
    return
  }
  for(let j=0;j<9;j++) {
    const a=tau*j/9
    const height=.215+.116*((1+Math.cos(a))/2)**3
    const tip=polar(a,height,.211,.223)
    for(const side of sides) {
      const node=(delta:number,y:number,radius:number):Point=>
        polar(a+side*delta,y,radius,radius+.014)
      m.tube(c.gold,[node(.345,.122,.18),node(.138,.162,.193),
        node(.051,height*.78+.024,.205),tip],.011,5,6,false)
    }
    m.ball(c.shine,tip,.016)
    const y=(height+.11)/2
    stud(m,c,polar(a,y,.195,.209),j===0?.032:.021,j%3===0?c.gem:c.pearl,a)
    m.ball(c.pearl,polar(a+.32,.116,.184,.199),.011)
  }
}

function footman(m:Clay,f:Fit) {
  const { c }=f
  // An open kettle helm with a rolled lip and a comb over its crown.
  shape(m,c.armor,[[.083,.149,.16],[.126,.156,.166],[.159,.141,.159],
    [.19,.111,.13],[.209,.076,.081],[.225,.01,.01],[.226,0,0]],28)
  shape(m,c.armor,[[.091,.146,.16],[.064,.193,.21],[.067,.202,.216],
    [.076,.202,.216],[.087,.188,.202],[.114,.155,.168]],32)
  band(m,c.belt,.161,.101,.026)
  band(m,c.gold,.162,.124,.009)
  band(m,c.steel,.201,.065,.011)
  for(let j=0;j<10;j++) {
    const a=tau*j/10
    m.ball(c.gold,polar(a,.114,.165,.179),.008)
  }
  cord(m,c.trim,[[0,.128,.171,.009],[0,.166,.153,.01],[0,.2,.112,.011],
    [0,.219,.067,.011],[0,.226,0,.012],[0,.219,-.067,.011],[0,.2,-.112,.011],
    [0,.166,-.153,.01],[0,.128,-.171,.009]])
  m.ball(c.gold,[0,.228,0],[.021,.014,.021])
}

function visor(m:Clay,f:Fit) {
  // A shallow curved bill with a contrasting bound edge.
  const { c }=f
  const edge=(i:number,j:number):Point=>{
    const a=.099*(j-11), taper=Math.cos(a*1.4)
    return polar(a,.09+(.006+.011*i)*taper,.167+i*.008*taper,.182+i*.024*taper)
  }
  panel(m,c.dark,3,22,edge,false,true)
  panel(m,c.dark,3,22,edge)
  m.tube(c.gold,Array.from({length:23},(_,j)=>edge(2,j)),.004,5,22,false)
}

function guard(m:Clay,f:Fit) {
  const { modern, c }=f
  if(modern) {
    shape(m,c.coat,[[.083,.15,.167],[.121,.179,.186],[.16,.204,.213],
      [.201,.216,.223],[.21,.212,.218],[.222,.182,.194],[.228,.002,.002]],32,
      ([x,y,z],a,i)=>[x,y+(i>1?.022*Math.cos(a):0),z])
    band(m,c.dark,.178,.087,.042)
    band(m,c.gold,.182,.117,.014)
    visor(m,f)
    stud(m,c,[0,.171,.214],.042,c.steel)
  } else {
    shape(m,c.armor,[[.077,.151,.17],[.095,.163,.178],[.16,.17,.183],
      [.198,.181,.193],[.214,.177,.189],[.221,.145,.16],[.223,.001,.001]],32)
    band(m,c.steel,.166,.075,.026)
    band(m,c.gold,.168,.091,.016)
    band(m,c.gold,.179,.17,.014)
    stud(m,c,[0,.135,.181],.024,c.gem)
    // Suspended cheek plates leave eyes and mouth clear at high camera angles.
    for(const side of sides) {
      const rows=[[.047,-.143,.154,.162],[.057,-.126,.162,.172],[.065,-.054,.172,.18],
        [.069,.012,.175,.185],[.069,.069,.165,.181],[.067,.091,.166,.18]]
      const cheek=(i:number,j:number):Point=>{
        const [s,y,x,z]=rows[i]
        const a=side*(.985+j*s)
        return polar(a,y+.043*Math.pow(Math.abs(j-10)/10,2)*(1-i/5),x,z)
      }
      panel(m,c.armor,rows.length,20,cheek,false,side===-1)
      m.tube(c.gold,rows.map((_,i)=>cheek(i,0)),.006,5,8,false)
      m.ball(c.gold,polar(side*1.205,.04,.174,.191),.014)
    }
  }
  const r=modern?.188:.17
  const y=modern?.22:.209
  const color=modern? c.coat : c.armor
  // Cut a row of merlons around the cap. A contrasting lining shows through
  // the crenels and separates the blocks in an overhead view.
  band(m,c.steel,r+.019,y-.019,.028)
  band(m,c.gold,r+.021,y-.021,.011)
  for(let i=0;i<8;i++) {
    const a=tau*i/8
    const h=modern?.048:.078
    m.block(color,polar(a,y+h*.47,r,r+.012),[.084,h,.046],.005,[0,a,0])
    strip(m,c.trim,polar(a,y+h*.94,r,r+.012),[.09,.012,.051],[0,a,0])
  }
}

function mitre(m:Clay,f:Fit) {
  const { c }=f
  // Paired mitre leaves. The deep V cut along the sides exposes a contrasting
  // inner lining in profile. Raised piping traces the edges on both leaves.
  const section=[
    [.089,.151,.167],[.134,.163,.176],[.174,.174,.174],
    [.209,.179,.16],[.237,.168,.151],[.294,.123,.137],
    [.352,.069,.117],[.411,.006,.102],
  ]
  for(const side of sides) {
    const at=(i:number,j:number):Point=>{
      const [y,r,z]=section[i]
      const a=(j-10)*Math.PI/20
      return [r*Math.sin(a),y,side*(z*Math.cos(a)+.092*(i/7)**2*(1-Math.cos(a)))]
    }
    panel(m,c.silk,8,20,at,false,side===-1)
    panel(m,c.velvet,8,10,(i,j)=>at(i,j*2),false,side===1)
    for(const edge of [0,20]) m.tube(c.gold,section.map((_,i)=>at(i,edge)),.008,5,9,false)
    m.tube(c.gold,section.map((_,i)=>at(i,10)),.013,6,10,false)
    for(const edge of [5,15]) m.tube(c.seam,section.map((_,i)=>at(i,edge)),.004,4,8,false)
  }
  band(m,c.color,.172,.095,.043)
  band(m,c.gold,.175,.086,.013)
  band(m,c.gold,.176,.132,.011)
  m.tube(c.color,[[-.105,.17,.144],[-.029,.235,.158],[.03,.288,.141],
    [.085,.331,.089]],.018,7,11)
  stud(m,c,[0,.24,.163],.028,c.gem)
  m.ball(c.gold,[0,.409,.102],.014)
}

function reporter(m:Clay,f:Fit) {
  const { c }=f
  // A sprung metal bridge sits above the leather pad. In play the top of
  // the arc is the best clue to the broadcaster's role, from either seat.
  const steps=20
  const arc=(j:number,rise:number,z:number):Point=>{
    const a=(j/steps-.5)*2.88
    return [(.174+rise)*Math.sin(a),.009+(.217+rise)*Math.cos(a),z-.028]
  }
  const pad=[[0,-.034],[-.011,-.03],[-.011,.03],[0,.034]]
  panel(m,c.dark,pad.length,steps,(i,j)=>arc(j,pad[i][0],pad[i][1]))
  const bow=[[.006,-.028],[.009,0],[.006,.028]]
  const trim=[[0,.034],[.003,.035],[.006,.028]]
  panel(m,c.pearl,bow.length,steps,(i,j)=>arc(j,bow[i][0],bow[i][1]),false,true)
  for(const side of sides) {
    panel(m,c.gold,trim.length,steps,(i,j)=>arc(j,trim[i][0],side*trim[i][1]),false,side<0)
    const center:Point=[.16*side,.001,-.007]
    const swivel:Point=[0,0,-side*halfPi]
    m.lathe(c.dark,[[0,-.021],[.068,-.021],[.079,-.008],[.079,.008],[.07,.018]],center,swivel,18)
    m.lathe(c.pearl,[[.072,.014],[.078,.017],[.076,.037],[.071,.043],[.055,.044]],center,swivel,20)
    m.lathe(c.color,[[.061,.042],[.059,.049],[.042,.052],[0,.052]],center,swivel,20)
    m.block(c.shine,[side*.213,.001,-.007],[.008,.089,.014],.003,[.59,0,0])
  }
  m.tube(c.dark,[[-.185,-.034,.012],[-.178,-.085,.055],[-.127,-.102,.13],
    [-.072,-.109,.165]],.007,7,9)
  m.ball(c.dark,[-.068,-.108,.167],[.033,.018,.02],[0,.31,.08])
  m.ball(c.color,[-.069,-.102,.172],[.017,.016,.016])
}

// Small relief of a horse in profile. The smooth outline and the cut-out
// below the jaw remain visible on both the shako and the racing helmet.
function horseBadge(m:Clay,f:Fit,y:number,z:number) {
  const { c }=f
  const offset:Point=[0,y,z]
  m.ball(c.dark,offset,[.066,.068,.019])
  const line:Point[]=[[-.029,.046,.012],[-.022,.029,.014],[-.039,.008,.016],
    [-.032,-.009,.017],[-.012,-.001,.018],[-.02,-.027,.018],[-.032,-.035,.018],
    [.034,-.035,.018],[.034,.003,.016],[.018,.029,.014],[.003,.046,.013],[.0,.036,.016]]
  panel(m,c.shine,2,line.length,(i,j)=>{
    const [x,h,d]=line[j]
    return i===0?[x,y+h,z+d]:[0,y,z+.027]
  },true)
  m.ball(c.dark,[-.014,y+.019,z+.023],.005)
  m.block(c.gold,[0,y-.037,z+.021],[.075,.011,.009],.003)
}

function rider(m:Clay,f:Fit) {
  const { c, modern }=f
  if(modern) {
    shape(m,c.armor,[[.064,.156,.183],[.082,.181,.194],[.141,.175,.188],
      [.187,.144,.165],[.216,.106,.128],[.233,.057,.081],[.24,.002,.002]],32)
    band(m,c.dark,.182,.069,.021)
    for(const side of sides) {
      m.ball(c.armor,[.156*side,-.006,-.012],[.043,.137,.137],[.38,0,-side*.06])
      m.drum(c.dark,[.185*side,.047,.028],.054,.054,.025,[0,0,halfPi],20)
      m.drum(c.trim,[.202*side,.047,.028],.032,.032,.01,[0,0,halfPi],20)
      m.ball(c.belt,[.137*side,-.091,.051],[.03,.052,.056],[-.1,0,-side*.4])
      m.tube(c.color,[[side*.048,.075,.191],[side*.046,.14,.188],[side*.04,.19,.166],
        [side*.036,.219,.116],[side*.031,.236,.056],[side*.023,.239,-.019],
        [side*.022,.216,-.133],[side*.023,.145,-.19]],.015,6,12,false)
    }
    visor(m,f)
    horseBadge(m,f,.156,.195)
  } else {
    shape(m,c.coat,[[.086,.151,.166],[.136,.163,.173],[.191,.179,.19],
      [.207,.175,.187],[.21,.001,.001]],32)
    band(m,c.belt,.164,.077,.041)
    band(m,c.gold,.167,.113,.012)
    band(m,c.gold,.181,.188,.021)
    visor(m,f)
    for(const side of sides) {
      m.tube(c.gold,[[0,.183,.19],[side*.075,.134,.157],[side*.139,.127,.103],
        [side*.173,.158,.014]],.007,6,9,false)
      m.ball(c.shine,[side*.169,.158,.008],.016)
    }
    horseBadge(m,f,.173,.194)
    // A ridged plume sweeps from the brow high over the crown.
    const path=[
      [.186,.126,.021],[.24,.133,.046],[.302,.104,.069],[.343,.046,.079],
      [.351,-.014,.072],[.34,-.094,.056],[.288,-.171,.041],[.217,-.229,.018],[.153,-.245,.002],
    ]
    for(let j=-2;j<=2;j++) {
      const pattern=j===0?c.light:Math.abs(j)===1?c.color:c.velvet
      const tuft=path.map(([y,z,r]):[number,number,number,number]=>
        [j*r*.378,y-r*.23*Math.abs(j),z-r*.17*Math.abs(j),r*(.76-.11*Math.abs(j))])
      cord(m,pattern,tuft,8)
    }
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
