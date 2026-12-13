import { type Clay, type Paint, type Point, tau } from '../../src/art/sculpt'
import { neckline } from '../ru-tailoring/fit'
import { type Fit, panel, shape, sides, strip, stud, tint } from '../wardrobe/cut'

type Band = [height:number, from:number, to:number, lift?:number]
type Cut = ReturnType<typeof dressForm>
const fade=(u:number)=>Math.exp(-u*u)
const mix=(a:number,b:number,t:number)=>a+(b-a)*t

// The widths below describe the rib cage, not the arm span. The top of the
// sleeve rotates around the last inch of shoulder. The shoulder seam slopes
// down into that cap, while the nape and the upper back stay relatively high.
function dressForm(m:Clay,f:Fit) {
  const { role, feminine, reach:w, chest:d, shoulder:s, c }=f
  const clerk=role==='p', stage=role==='q'
  const waist=stage?.143:role==='r'?.19:feminine?.152:.171
  const ease=clerk?1:role==='r'?.44:.6
  const bottom=.142-s
  // Height from shoulder, width, depth in front and behind, pressure fold.
  const rows=[
    [bottom,.17,.121,.122,0],
    [.194-s,waist+.005,.127,.123,.3],
    [-.209,waist,.127,.117,-.58],
    [-.184,mix(waist,w,.22),mix(.128,d,.26),.124,.84],
    [-.164,mix(waist,w,.44),d*.964,.13,-1],
    [-.137,mix(waist,w,.68),d*1.016,.137,.86],
    [-.091,w*1.024,d*1.068,.144,0],
    [-.06,w*1.051,d*1.057,.146,-.58],
    [-.022,w*1.07,d*.971,.141,.48],
    [.019,w*1.058,d*.881,.132,-.06],
    [.041,w*1.007,d*.782,.121,0],
    [.06,w*.845,d*.691,.109,0],
    [.077,w*.625,d*.521,.093,0],
    [.09,.051,.042,.051,0],
  ]
  const cuts=24
  // Press a pair of diagonal folds towards the hem of the clerk's shirt.
  // Tension is strongest immediately below the armhole, away from the tie.
  const pressure=(a:number)=>clerk&&Math.cos(a)>0?fade((Math.abs(Math.sin(a))-.57)/.29):0
  const profile=rows.map(([y,width,z,back,fold],i)=>Array.from({length:cuts},(_,j):Point=>{
    const a=tau*j/cuts, sn=Math.sin(a), cs=Math.cos(a), side=Math.abs(sn)
    const diagonal=sn*sn*(1+.16*sn)
    const tuck=fold*ease*diagonal
    // Flatten the sternum. Tuck the cloth diagonally into the armpit.
    const x=sn*(width+.003*tuck)
    const up=(.041*diagonal+.076*pressure(a)*side*side)*fade((y+.147)/.113)
    const loft=1+sn*sn*(cs<0?.19:clerk?.27:.027)*fade((y+.046)/.18)
    const relief=tuck*.015+.01*pressure(a)*fold+(feminine&&cs>0?.006*fade((y+.104)/.061)*fade((side-.36)/.38):0)
    const gathering=.005*Math.cos(12*a+.4)*side*fade((y+.199)/.092)*ease
    const scye=!clerk&&cs>0?.016*fade((side-.71)/.37)*fade((y+.064)/.129):0
    const spine=cs<0?-.013*fade(sn/.21)*fade((y+.087)/.171):0
    return [x,s+y+(i<2?0:up),cs*((cs>0?z:back)*loft+relief+spine+gathering-scye)]
  }))
  panel(m,c.coat,rows.length,cuts,(i,j)=>profile[i][j],true,false,(i,j)=>{
    const [y,,,,fold]=rows[i],a=tau*j/cuts,side=Math.abs(Math.sin(a))
    const furrow=(.32*ease*side+.44*pressure(a))*Math.min(0,fold)
    const shadow=clerk&&Math.cos(a)>0?.42*fade(side/.21):0
    return 1+furrow-shadow-.17*fade((y-.028)/.05)*fade((side-.39)/.42)
  })

  // Follow the back yoke from armhole to armhole. In play this line is
  // often the clearest view of a rider's colours.
  const backYoke=role==='n'?c.color:role==='r'?c.steel:stage?c.gold:c.coat
  const band=role==='n'?.022:role==='r'?.016:.004
  if(!f.suit)panel(m,backYoke,4,10,(i,j)=>{
    const [x,y,z]=profile[8][j+7]
    const a=(j-5)*tau/cuts
    const depth=[-.005,.003,.003,-.004][i]*Math.cos(a)
    return [x-depth*Math.sin(a),y+(i<2?0:band),z-depth]
  },false,false,i=>[.44,.68,1.14,1][i])

  // Project fittings onto the actual triangles, including the two different
  // slopes either side of a crease. A smooth ellipse misses both of them.
  const faces: { x:number,y:number,z:number,minY:number,maxY:number,
    a:number,b:number,c:number,d:number,r:number,t:number }[]=[]
  function triangle([x,y,z]:Point,b:Point,e:Point) {
    const dx=b[0]-x,dy=b[1]-y,h=e[0]-x,k=e[1]-y,det=dx*k-dy*h
    if(det<=0)return
    faces.push({x,y,z,minY:Math.min(y,b[1],e[1]),maxY:Math.max(y,b[1],e[1]),
      a:k/det,b:-h/det,c:-dy/det,d:dx/det,r:b[2]-z,t:e[2]-z})
  }
  for(let i=1;i<rows.length;i++)for(let j=0;j<cuts;j++){
    const k=(j+1)%cuts,lo=profile[i-1],hi=profile[i]
    triangle(lo[j],lo[k],hi[j])
    triangle(lo[k],hi[k],hi[j])
  }
  function front(x:number,y:number,gap=0):Point {
    const h=s+y
    for(const t of faces){
      if(h<t.minY-1e-7||h>t.maxY+1e-7)continue
      const p=x-t.x,q=h-t.y,u=t.a*p+t.b*q,v=t.c*p+t.d*q
      if(u>=-1e-6&&v>=-1e-6&&u+v<=1.000001)return [x,h,t.z+u*t.r+v*t.t+gap]
    }
    throw Error('Outside dress form '+role+' '+x+' '+y)
  }

  // A turn-under on all four edges closes the profile at glancing angles.
  // Shade it independently, preserving the pressed crease along the face.
  function fold(color:Paint, side:number, bands:Band[], lift=.009, roll=.003, n=4, depth=lift+.004) {
    const grid=bands.map(([y,a,b,z=lift])=>Array.from({length:n+1},(_,j)=>{
      const t=j/n
      return front(side*mix(a,b,t),y,z+Math.sin(Math.PI*t)*roll)
    }))
    const last=bands.length-1
    panel(m,color,bands.length,n,(i,j)=>grid[i][j],false,side<0,(_,j)=>.84+.19*Math.sin(Math.PI*j/n))
    if(depth<=0)return
    const middle=grid.slice(1,-1)
    const edge=[...grid[0],...middle.map(row=>row[n]),...grid[last].slice().reverse(),...middle.reverse().map(row=>row[0])]
    panel(m,tint(color,.68),2,edge.length,(i,j)=>{
      const [x,y,z]=edge[j]
      return [x,y,z-(1-i)*depth]
    },true,side<0,(i)=>i?1:.43)
  }
  return {front,fold,bottom}
}

function collar(m:Clay,f:Fit,color:Paint) {
  const { feminine, shoulder:s }=f
  const r=feminine?.081:.091, stage=f.role==='q'
  // Roll the outside layer around the nape and let it open at the throat.
  shape(m,color,[
    [s+.068,r+.021,.097],[s+.071,r+.03,.113],[s+.079,r+.026,.111],
    [s+.114,r+.003,.092],[s+.116,r-.003,.086],[s+.108,r-.016,.076],
  ],20,([x,y,z],a,i)=>{
    const front=Math.max(0,Math.cos(a))
    const drop=i<=2?(stage?.017:.057):.034
    const rim=i<=2?(stage?.007:.026):.014
    return [x,y-drop*front*front,z+front*rim]
  },(_a,i)=>[.46,.75,1,1.14,.94,.57][i])
}

function necktie(m:Clay,f:Fit,t:Cut) {
  const { c, role }=f, {front,fold,bottom}=t
  const king=role==='k'
  // The broad blade dips into the jacket, the narrow end pinches into
  // the knot. A clip holds down the cloth just below the rib cage.
  const blade:Band[]=king?[[-.215,-.004,.004,.009],[-.168,-.023,.023,.012]]:
    [[bottom,-.033,.032,.017],[-.209,-.031,.03,.018],[-.164,-.029,.028,.017]]
  blade.push([-.137,-.027,.026,.013],[-.091,-.023,.024,.018],[-.06,-.021,.022,.02],
    [-.022,-.017,.017,.026],[.008,-.012,.013,.025])
  fold(tint(c.color,1.12),1,blade,.017,.006,4,.024)
  const knot:Band[]=[[-.013,-.014,.013,.032],[-.007,-.019,.018,.035],
    [.026,-.027,.029,.036],[.043,-.027,.026,.033],[.058,-.021,.021,.022]]
  fold(c.color,1,knot,.036,.014,5,.034)
  strip(m,c.gold,front(-.002,-.12,.024),[.061,.009,.008],[.145,0,.025])
}

function pass(m:Clay,f:Fit,t:Cut) {
  const { c, role }=f,{front}=t
  const side=role==='p'?1:-1
  const broadcast=role==='b'
  const [x,y,z]=front((broadcast?.11:.103)*side,broadcast?-.096:-.078,broadcast?.028:.01)
  const a=.4*side,pitch=.2
  function local(u:number,v:number,h:number):Point {
    const depth=h*Math.cos(pitch)+v*Math.sin(pitch)
    return [x+u*Math.cos(a)+depth*Math.sin(a),y+v*Math.cos(pitch)-h*Math.sin(pitch),
      z-u*Math.sin(a)+depth*Math.cos(a)]
  }
  // Print the portrait and name bars on the insert. Only the clip and
  // holder need a back and sides when seen edge on.
  function ink(color:Paint,u:number,v:number,h:number,width:number,height:number) {
    panel(m,color,2,1,(i,j)=>local(u+width*(j-.5),v+height*(i-.5)-.048,h))
  }
  strip(m,c.dark,local(0,-.048,0),[.086,.091,.008],[pitch,a,0])
  strip(m,c.gold,local(0,0,.002),[.016,.021,.018],[pitch,a,0])
  ink(c.linen,0,0,.005,.077,.081)
  ink(c.color,0,.031,.007,.078,.021)
  ink(c.steel,-.017,-.006,.008,.027,.034)
  for(let j=0;j<3;j++)ink(c.seam,.016,.001-.01*j,.008,.023,.004)
  if(broadcast)m.tube(c.dark,[front(-.097,.058,.005),front(-.101,.016,.032),
    front(-.104,-.034,.031),[x,y+.008,z]],.0045,5,6,false)
}

function formal(m:Clay,f:Fit,t:Cut) {
  const { c,role,suit }=f, {front,fold,bottom}=t
  const king=role==='k'
  const color=suit?c.linen:c.silk
  collar(m,f,color)
  const placket:Band[]=[[-.213,-.017,.017],[-.164,-.017,.017],[-.137,-.018,.018],
    [-.091,-.018,.018],[-.06,-.018,.018],[-.022,-.018,.018],[.019,-.018,.018],[.046,-.017,.017]]
  if(suit)fold(c.linen,1,[[-.229,-.004,.004],[-.164,-.036,.036],[-.137,-.05,.05],
    [-.091,-.073,.073],[-.06,-.088,.088],[-.022,-.093,.093],[.019,-.1,.1],[.048,-.092,.092]],.005,.001,6,0)
  if(role==='b')fold(tint(color,.88),1,placket,.01,.001,2)
  if(role==='b')for(const y of [-.027,-.077,-.127,-.177])m.ball(c.seam,front(0,y,.013),[.006,.006,.003])
  else necktie(m,f,t)

  for(const side of sides){
    // Collar leaf turns down onto the shirt and nests inside the lapel.
    fold(color,side,[[-.031,.064,.067,.009],[-.008,.05,.078,.014],[.02,.034,.094,.021],
      [.045,.021,.095,.026],[.063,.034,.08,.023],[.078,.049,.055,.012]],.02,.003,3,.026)
    if(!suit)continue
    const lapel:Band[]=[
      [-.235,-.001,.016,.014],[-.202,.01,.044,.016],[-.164,.03,.072,.018],
      [-.137,.043,.092,.02],[-.091,.063,.128,.022],[-.06,.076,.146,.021],
      [-.022,.082,.16,.02],[-.009,.085,.123,.02],[.007,.087,.151,.02],
      [.025,.088,.144,.02],[.047,.081,.127,.016],[.063,.074,.097,.013],
    ]
    fold(c.silk,side,lapel,.02,.007,4,.026)
    fold(c.seam,side,lapel.slice(1,7).map(([y,x,,gap])=>[y,x-.002,x+.002,gap!+.002]),.022,.001,1,.009)
  }
  if(suit) {
    fold(c.coat,1,[[bottom,-.014,.012],[-.251,-.014,.015],[-.229,-.003,.016]],.01,.003,2)
    m.ball(c.gold,front(.002,-.252,.013),[.011,.011,.006])
  }
  if(king) {
    fold(c.color,1,[[-.132,.093,.145],[-.11,.101,.148],[-.092,.132,.139]],.011,.003,3)
    fold(c.silk,1,[[-.143,.088,.144],[-.127,.088,.148]],.014,.002,3)
  } else pass(m,f,t)
}

function racing(m:Clay,f:Fit,t:Cut) {
  const { c }=f, {fold,front,bottom}=t
  collar(m,f,c.color)
  const speed:Band[]=[[bottom,.078,.118],[-.205,.083,.114],[-.164,.095,.125],[-.137,.103,.134],
    [-.091,.116,.15],[-.06,.12,.163],[-.022,.121,.17],[.019,.102,.164],[.041,.087,.149],[.057,.075,.118],[.068,.067,.09]]
  for(const side of sides){
    fold(c.color,side,speed,.009,.003,3)
    fold(c.silk,side,speed.map(([h,x])=>[h,x+.004,x+.011]),.015,.001,1,.009)
  }
  // A diagonal zip curls around the chest into the snap collar.
  const zip:Band[]=[[bottom,.04,.061],[-.21,.035,.056],[-.164,.027,.048],
    [-.137,.021,.042],[-.091,.005,.026],[-.06,-.008,.013],[-.022,-.028,-.007],
    [.019,-.056,-.035],[.046,-.068,-.047]]
  fold(c.dark,1,zip,.009,.003,3)
  fold(c.gold,1,zip.map(([y,x])=>[y,x+.005,x+.012]),.014,.001,1,.007)
  strip(m,c.gold,front(-.027,-.009,.021),[.015,.042,.012],[.28,0,.37])
  m.ball(c.shine,front(-.047,.022,.018),[.011,.012,.006])
}

function security(m:Clay,f:Fit,t:Cut) {
  const { c }=f, {fold,front,bottom}=t
  collar(m,f,c.dark)
  const strap:Band[]=[[bottom,.108,.138],[.193-f.shoulder,.118,.148],[-.209,.124,.157],[-.164,.129,.164],
    [-.137,.133,.17],[-.091,.145,.184],[-.06,.148,.188],[-.022,.144,.191],
    [.019,.126,.179],[.041,.113,.163],[.061,.097,.138],[.069,.092,.105]]
  for(const side of sides){
    fold(c.steel,side,strap,.01,.004,3)
    fold(c.silk,side,strap.map(([y,x])=>[y,x+.004,x+.011]),.015,.001,1,.009)
    // Bellows pocket, pressed flap and snap button.
    fold(c.coat,side,[[-.22,.059,.118,.008],[-.208,.045,.127,.013],
      [-.164,.045,.129,.017],[-.132,.045,.129,.015]],.017,.004,4,.019)
    fold(c.silk,side,[[-.17,.069,.109,.024],[-.158,.043,.131,.023],[-.127,.043,.131,.02]],.027,.003,4,.017)
    m.ball(c.gold,front(.089*side,-.155,.028),[.008,.008,.005])
  }
  fold(c.dark,1,[[bottom,-.008,.008],[-.209,-.008,.008],[-.164,-.008,.008],
    [-.137,-.008,.008],[-.091,-.008,.008],[-.06,-.008,.008],[-.022,-.008,.008],[.028,-.008,.008],[.059,-.008,.008]],.004,.001,2)
  stud(m,c,front(.088,-.062,.012),.039,c.dark,.25)
  fold(c.dark,1,[[-.099,-.129,-.06],[-.089,-.14,-.051],[-.048,-.14,-.051],[-.036,-.13,-.06]],.024,.004,4,.03)
  for(let j=0;j<3;j++) {
    const y=-.052-.014*j
    fold(c.trim,1,[[y-.005,-.127,-.066],[y,-.127,-.066]],.029,.002,3,.007)
  }
  m.tube(c.dark,[front(-.108,-.042,.022),front(-.118,-.006,.023),front(-.118,.024,.026),
    front(-.099,.056,.019),[-.103,f.shoulder+.077,.021]],.007,6,9,false)
}

function gown(m:Clay,f:Fit,t:Cut) {
  const { c }=f,{fold,front,bottom}=t
  collar(m,f,c.color)
  // A silk wrap crosses under a fan of gold. The folds below the brooch
  // taper into the same line as the waist. Leave space for the raised palm.
  fold(c.color,1,[[-.1,-.009,.009],[-.06,-.056,.056],[-.022,-.094,.094],
    [.019,-.112,.112],[.041,-.107,.107],[.065,-.091,.091],[.076,-.066,.066]],.008,.004,7)
  for(const side of sides){
    const border:Band[]=[[-.114,.014,.044,.016],[-.092,.006,.083,.02],[-.06,.045,.118,.021],
      [-.022,.087,.146,.019],[.019,.108,.151,.019],[.041,.102,.138,.017],[.066,.083,.107,.013]]
    fold(c.silk,side,border,.018,.009,5,.024)
    fold(c.gold,side,border.slice(1).map(([y,x])=>[y,x-.004,x+.004]),.026,.002,2,.011)
    const waist:Band[]=[[bottom,.023,.063],[-.223,.026,.068],[-.184,.023,.072],
      [-.164,.016,.078],[-.137,.005,.084],[-.111,.002,.086],[-.092,.003,.074],[-.083,.008,.025]]
    fold(c.silk,side,waist,.012,.008,4,.016)
    fold(c.trim,side,waist.map(([y,x])=>[y,x-.002,x+.003]),.017,.002,2,.009)
    for(let i=0;i<3;i++) {
      const ray:Band[]=[[-.122+i*.009,.042+i*.004,.044+i*.004,.016],
        [-.091+i*.005,.076+i*.011,.083+i*.011,.028],[-.06,.105+i*.012,.113+i*.013,.03],
        [-.022,.125+i*.01,.13+i*.01,.031],[.012+i*.007,.13+i*.006,.132+i*.006,.024]]
      fold(i===1?c.gold:c.shine,side,ray,.029,.002,2,.014)
    }
  }
  stud(m,c,front(0,-.093,.024),.025,c.gem)
  for(const y of [-.143,-.189,-.235,-.281])m.ball(c.gold,front(0,y,.008),[.009,.009,.006])
}

export function modernTailor(m:Clay,f:Fit,skin:string):void {
  neckline(m,f,skin)
  const t=dressForm(m,f)
  if(f.suit||f.role==='p')formal(m,f,t)
  else if(f.role==='n')racing(m,f,t)
  else if(f.role==='r')security(m,f,t)
  else gown(m,f,t)
}
