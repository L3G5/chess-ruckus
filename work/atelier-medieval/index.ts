import { type Clay, type Paint, type Point } from '../../src/art/sculpt'
import { neckline } from '../ru-tailoring/fit'
import { type Fit, panel, polar, sides, strip, stud, tint } from '../wardrobe/cut'

const mix=(a:number,b:number,t:number)=>a+(b-a)*t
const front=(a:number)=>Math.max(0,Math.cos(a))

// A band follows the profile of the previous panel, including the sag at
// the front of the throat. Keep a crease where two materials meet.
type Edge=(a:number)=>Point
function round(m:Clay,angles:number[]) {
  const loop=[...angles,...angles.slice(1,-1).reverse().map(a=>-a)]
  return (paint:Paint,edges:Edge[],lights?:number[])=>{
    panel(m,paint,edges.length,loop.length,(i,j)=>edges[i](loop[j]),true,false,
      lights?(i)=>lights[i]:undefined)
  }
}

function collar(m:Clay,f:Fit,angles:number[],base:Edge) {
  const {c,role,shoulder:s,feminine}=f
  const sew=round(m,angles)
  const r=feminine?.071:.082
  const lip=(y:number,w:number,tilt:number):Edge=>a=>
    polar(a,s+y-tilt*front(a)**2,r+w,r+w+.004)
  const linen=role==='b', gilded=role==='n'||role==='q'
  const fabric=linen?c.linen:(f.guard||role==='q')?c.color:c.velvet
  const top=linen?.114:.123
  const crease=lip(top-.015,.017,.024)
  sew(fabric,[base,lip(top-.027,.02,.032),crease],[.65,.97,1.17])
  sew(gilded?c.gold:fabric,[crease,lip(top-.001,.012,.023),lip(top-.002,-.01,.024)],[1.14,1,.65])
}

// Use the same sample along each selvedge on both the front and back.
// Each piece of cloth or metal spans the entire distance between its two
// edges. No second chest behind the coloured insets.
type DressForm=(i:number,a:number,relief:number)=>Point
type Seam=(i:number)=>number
type Profile=(i:number,t:number)=>number
type Pattern=(paint:Paint,width:number,edge:Seam,fold?:Profile,shade?:Profile)=>void
function cut(m:Clay,count:number,at:DressForm) {
  const angles=[0], foot=[0]
  let previous:Seam=()=>0
  const pieces:{start:Seam,end:Seam,fold?:Profile}[]=[]
  // Place buttons and chains on the raised fabric, interpolating between
  // neighbouring rows at the angle measured from the breastbone.
  function point(i:number,a:number,h:number) {
    const angle=Math.abs(a)
    const piece=pieces.find(p=>angle<=p.end(i))!
    const t=(angle-piece.start(i))/(piece.end(i)-piece.start(i))
    return at(i,a,h+(piece.fold?.(i,t)??0))
  }
  function fit(a:number,row:number,rise=0):Point {
    const i=Math.floor(row),t=row-i
    const p=point(i,a,rise),q=point(Math.min(i+1,count-1),a,rise)
    return [mix(p[0],q[0],t),mix(p[1],q[1],t),mix(p[2],q[2],t)]
  }
  const sew:Pattern=(paint,width,edge,fold,shade)=>{
    const angle=(i:number,j:number)=>mix(previous(i),edge(i),j/width)
    const centre=angles.length===1, back=edge(0)===Math.PI
    if(centre||back){
      // Carry the centre normal through the spine and breastbone.
      const u=(j:number)=>back?width-Math.abs(j-width):Math.abs(j-width)
      panel(m,paint,count,2*width,(i,j)=>{
        const side=back===(j<=width)?1:-1
        return at(i,side*angle(i,u(j)),fold?.(i,u(j)/width)??0)
      },false,false,shade?(i,j)=>shade(i,u(j)/width):undefined)
    } else for(const side of sides) {
      panel(m,paint,count,width,(i,j)=>at(i,side*angle(i,j),fold?.(i,j/width)??0),false,side<0,
        shade?(i,j)=>shade(i,j/width):undefined)
    }
    for(let j=1;j<=width;j++){
      angles.push(angle(count-1,j))
      foot.push(angle(0,j))
    }
    pieces.push({start:previous,end:edge,fold})
    previous=edge
  }
  return {sew,angles,foot,fit}
}

// Low relief domes sit on the surface and need no hidden hemispheres.
function nail(m:Clay,paint:Paint,[x,y,z]:Point,size:number,angle:number) {
  const sn=Math.sin(angle),cs=Math.cos(angle)
  panel(m,paint,3,7,(i,j)=>{
    const t=Math.PI*2*j/7
    const h=size*[-.33,.47,.94][i]
    const r=size*[1,.91,0][i],u=r*Math.cos(t)
    return [x+u*cs+h*sn,y+r*Math.sin(t),z+h*cs-u*sn]
  },true)
}

function harness(m:Clay,f:Fit) {
  const {c,role,shoulder:s,reach:w,chest:d,feminine}=f
  const rook=role==='r', waist=rook?.179:feminine?.157:.167
  const bottom=.205
  // The lower plate rounds out towards the sternum and flattens towards
  // the armpits. The skirt of the gorget flares over its upper edge.
  const high=(a:number)=>s+(rook?.023:.035)-(rook?.091:.115)*front(a)**2.5-.048*front(a+Math.PI)**2
  const plate:DressForm=(i,a,h)=>{
    const cos=Math.cos(a), t=i/6
    const y=mix(bottom,high(a),t)
    const side=Math.sin(a)**2
    const keel=(rook?.009:.004)*front(a)**8
    const rx=mix(waist,w*1.036,t)+[0,-.001,.003,.008,.011,.009,0][i]
    const rz=mix(.121,d+(rook?-.003:.007),t)+[0,0,.004,.011,.015,.011,0][i]
    const dip=.007*side*Math.sin(t*Math.PI)
    const hollow=(rook?.012:.003)*Math.sin(2*a)**2*front(a)*t+(rook?.005+.004*side:0)*t
    return [(rx+h-hollow)*Math.sin(a),y-dip,(rz+h+keel-hollow)*cos+.006*t]
  }
  const {sew,angles,foot,fit}=cut(m,7,plate)
  const plain=()=>Math.PI
  const sweep:Seam=i=>rook?[.15,.39,.61,.78,.88,.91,.93][i]:.4
  const depth=(i:number)=>i===0||i===6?0:1
  const shoulder:Seam=i=>sweep(i)+.067
  const seam:Seam=i=>shoulder(i)+(rook?.088:.145)
  const strap:Seam=i=>seam(i)+.146
  if(rook) {
    sew(c.armor,6,sweep,(i,t)=>depth(i)*(.009*(1-t)**2+.005*Math.sin(2*Math.PI*t)**2))
    sew(c.gold,2,shoulder,(i,t)=>depth(i)*.004*Math.sin(Math.PI*t))
    sew(c.steel,1,seam,(i,t)=>depth(i)*-.005*t,(_,t)=>.82-.32*t)
    sew(c.armor,9,plain,(i,t)=>depth(i)*-.005*Math.max(0,1-t*10))
  } else {
    sew(c.silk,3,sweep,(i,t)=>[0,.004,.003,.002,0,0,0][i]*Math.sin(2*Math.PI*t)**2,
      (i,t)=>i===6?.46:.99-.18*t**4)
    sew(c.color,2,shoulder,(i,t)=>depth(i)*.006*Math.sin(Math.PI*t))
    sew(c.armor,1,seam)
    sew(c.belt,2,strap,(i,t)=>depth(i)*.006*Math.sin(Math.PI*t),i=>i===6?.48:1)
    sew(c.armor,10,plain)
  }
  const sewRound=round(m,angles)
  const belt=(y:number,x:number,z:number):Edge=>a=>polar(a,y,waist+x,z)
  round(m,foot)(c.belt,[belt(.143,0,.128),belt(.201,.01,.134),
    belt(.205,.006,.131),a=>plate(0,a,0)],[.62,1.04,.91,.39])
  strip(m,c.gold,[0,.194,.137],[.069,.034,.009])
  strip(m,c.belt,[0,.194,.143],[.052,.022,.006])
  for(const side of sides)for(const i of rook?[2,4,5]:[4]){
    const a=rook?sweep(i)-.084:seam(i)+.073
    nail(m,c.gold,fit(side*a,i,.002),.008,side*a)
  }
  // Hammered rim, fluted upper plate and a turned lip at the collar.
  const skirt:Edge=a=>plate(6,a,0)
  const ring=(h:number,lift:number):Edge=>a=>{
    const p=plate(6,a,h*(rook?.61:1))
    p[1]+=lift
    return p
  }
  const rim=ring(.011,.013)
  sewRound(c.steel,[skirt,ring(.011,.002)],[.39,.57])
  sewRound(c.gold,[ring(.011,.002),ring(.014,.007),rim],[.72,1.06,1])
  const throat:Edge=a=>polar(a,s+.082-.051*front(a)**2,.111,rook?.107:.114)
  const flare=(v:number,bow:number):Edge=>a=>{
    const [x,y,z]=rim(a), [x1,y1,z1]=throat(a)
    return [mix(x,x1,v)+bow*Math.sin(a),mix(y,y1,v)+.012*Math.sin(v*Math.PI),mix(z,z1,v)+bow*Math.cos(a)]
  }
  const step=flare(.51,.003)
  sewRound(c.armor,[rim,flare(.28,.006),step],[.94,1,.55])
  sewRound(rook?c.gold:c.armor,[step,flare(.56,.008),flare(.65,.009)],[.43,.92,1.08])
  sewRound(c.armor,[flare(.65,.009),flare(.92,.001),throat],[1.04,1,.58])
  collar(m,f,angles,throat)
  const [x,y,z]=rim(0)
  stud(m,c,[x,y+.003,z],rook?.024:.019,c.gem)
}

function doublet(m:Clay,f:Fit) {
  const {role,feminine,c,shoulder:s,chest:d,reach:w}=f
  const king=role==='k', queen=role==='q', bishop=role==='b', rider=role==='n'
  const waist=(queen?.146:feminine?.151:.164)+(king||bishop?.013:0)
  const r=feminine?.102:.112
  // The middle of the back stays hollow at the waist, then the two
  // shoulder blades pick up the weight of the cape. Draft from the plinth
  // through the lower ribs to a dropped seam below the collarbone.
  const rows=[
    [.141,waist+.015,.124,0],
    [.18,waist+.004,.12,0],
    [.211,waist,.119,.001],
    [.236,waist-.002,.116,.001],
    [s-.19,waist+.002,d*.884,0],
    [s-.151,Math.max(waist+.004,w*.9),d*.947,.002],
    [s-.117,Math.max(waist+.01,w*.963),d*1.011,.005],
    [s-.087,Math.max(waist+.015,w*1.016),d*1.053,.007],
    [s-.057,w*1.043,d*1.063,.006],
    [s-.022,w*1.065,d*1.014,.001],
    [s+.011,w*1.069,d*.937,-.001],
    [s+.044,w*.967,d*.848,-.003],
    [s+.066,w*.756,d*.761,-.003],
    [s+.081,r,r*.972,0],
  ]
  const last=rows.length-1
  const part=(i:number)=>Math.sin(i/last*Math.PI)
  const at:DressForm=(i,a,h)=>{
    const [y,x,z,shift]=rows[i]
    const side=Math.sin(a), cos=Math.cos(a)
    const chest=front(a), back=Math.max(0,-cos)
    const slip=side*side*part(i)
    const tilt=i===last?.045:i===last-1?.034:i===last-2?.021:i===last-3?.007:0
    // Lines under tension converge at the armhole. Ease into vertical
    // folds on the hanging back and pinch the silk above the waist.
    const tuck=[0,0,-.007,.004,-.006,.008,-.003,-.005,.002,.002,0,0,0,0][i]
    const bend=slip*(.91+.14*side)
    const crest=(bishop||king?.016:.008)*back*Math.cos(8*a+.1*i)*Math.min(1,(last-i)*.23)
    const pleat=crest+tuck*bend
    const lift=.033*part(i)*bend+(i===11||i===12?.008:0)*side**2
    const muscle=(feminine?.008:.004)*part(i)*chest*Math.sin(a*3)**2
    // Ease the cloth into the armhole to let the cuffs pass the ribs.
    const armhole=(queen?.022:bishop?.024:.021)*Math.sin(2*a)**2*Math.sqrt(chest)*
      [0,0,0,0,0,.1,.4,.72,.97,1,1,.91,.53,0][i]
    return [(x+pleat+h-armhole)*side,y-tilt*chest**2+lift,
      (z+pleat+h+muscle-armhole)*cos+shift]
  }
  // The braided jacket stops at the broad sash.
  const first=rider?2:0
  const {sew,angles,foot,fit}=cut(m,rows.length-first,(i,a,h)=>at(i+first,a,h))
  const neck:Edge=a=>at(last,a,0)
  const outer=(i:number)=>Math.min(1,(last-i)*.69)
  const roll=(i:number,t:number)=>outer(i)*Math.sin(Math.PI*t)
  const drape=(i:number,t:number)=>1-(king||bishop?.33:.16)*
    Math.max(0,-Math.cos((1-t)*15+.07*i))*Math.min(1,t*2)*outer(i)
  if(rider) {
    sew(c.silk,2,()=>.101,(i,t)=>.003*roll(i+first,t))
    sew(c.coat,14,()=>Math.PI,undefined,(i,t)=>drape(i+first,t))
    const edge=(y:number,girth:number,depth:number):Edge=>a=>polar(a,y,girth,depth)
    round(m,foot)(c.color,[edge(.142,waist+.008,.124),edge(.193,waist+.016,.133),
      edge(.21,waist+.013,.129),a=>fit(a,0)],[.54,1,.91,.49])
  } else {
    // Track both edges of the ermine, bodice or stole in radians around
    // each row, keeping the outer binding flush with the hanging cloth.
    const inside=king?[.62,.59,.55,.52,.48,.424,.34,.284,.26,.28,.35,.48,.69,.92]:
      queen?[.124,.122,.121,.114,.093,.074,.046,.068,.264,.445,.62,.75,.87,1.04]:
        [.304,.31,.316,.322,.33,.333,.326,.319,.323,.32,.336,.382,.464,.593]
    const width=king?[.56,.57,.58,.584,.59,.61,.63,.65,.66,.678,.699,.74,.82,.94]:
      queen?[.25,.25,.25,.245,.241,.279,.369,.462,.466,.422,.347,.276,.229,.2]:
      [.429,.428,.425,.424,.414,.406,.39,.382,.381,.388,.407,.472,.58,.67]
    const outerEdge=(i:number)=>inside[i]+width[i]
    const shadow=(i:number,t:number)=>1-.25*t**5
    const silk=(i:number,t:number)=>roll(i,t)*Math.min(1,inside[i]*2.3)*
      (.006*Math.sin(1.49*i+.45)+(queen?.007:.004)*Math.cos(t*Math.PI*4))
    sew(king?c.color:queen?c.silk:c.coat,queen?7:4,i=>inside[i],silk,shadow)
    sew(c.gold,2,i=>inside[i]+.048,(i,t)=>roll(i,t)*.007+.006*t*outer(i))
    const fabric=king?(c.coat==='#eadbc0'?c.silk:tint(c.trim,1.08)):c.color
    sew(fabric,king?5:4,outerEdge,(i,t)=>.006*outer(i)+roll(i,t)*(king?.015:bishop?.006:.008),
      (i,t)=>.94+.12*Math.sin(Math.PI*t))
    sew(king?c.velvet:c.gold,2,i=>outerEdge(i)+(king?.128:.039),
      (i,t)=>.006*(1-t)*outer(i)+roll(i,t)*(king?.013:.004))
    sew(king?c.velvet:c.coat,king?10:11,()=>Math.PI,undefined,drape)
  }
  collar(m,f,angles,neck)
  return {fit:(a:number,row:number,h:number)=>fit(a,row-first,h)}
}

type Surface=ReturnType<typeof doublet>
function braid(m:Clay,{c}:Fit,{fit}:Surface) {
  for(const side of sides) {
    const trim:Point[]=[]
    for(const row of [2,3,4,5,6,7,8,9,10,11,12,13])trim.push(fit(.046*side,row,.006))
    m.tube(c.gold,trim,.004,4,10,false)
    for(const row of [10.5,8.7,6.86,5.16,3.72]) {
      const point=(t:number)=>fit(side*mix(.053,.789,t),row-.72*Math.sin(t*Math.PI)-.57*t,.006)
      m.tube(c.gold,[point(0),point(.25),point(.5),point(.75),point(1)],.006,5,7,false)
      nail(m,c.gold,point(1),.011,side*.71)
      nail(m,c.shine,point(0),.01,0)
    }
  }
}

function stole(m:Clay,{c}:Fit,{fit}:Surface) {
  for(const side of sides){
    const path:Point[]=[]
    for(let i=0;i<=8;i++) {
      const t=i/8
      path.push(fit(side*.663*t,5.38+7.62*t**1.58,i===8?-.002:.008))
    }
    m.tube(c.gold,path,.004,5,9,false)
  }
  const [x,y,z]=fit(0,5.38,.011)
  strip(m,c.gold,[x,y-.047,z-.007],[.019,.102,.016],[.17,0,0])
  strip(m,c.gold,[x,y-.031,z-.004],[.074,.019,.016],[.17,0,0])
  stud(m,c,[x,y-.031,z+.004],.016,c.gem)
}

function gown(m:Clay,{c}:Fit,{fit}:Surface) {
  for(const side of sides) {
    const path:Point[]=[]
    for(let i=0;i<=9;i++) {
      const t=i/9
      const p=fit(side*mix(.018,.806,t),7.71+5.29*t**1.27,i===9?.001:.008)
      path.push(p)
      if(i>0)nail(m,c.pearl,p,.008,.59*side*t)
    }
    m.tube(c.gold,path,.0025,4,8,false)
  }
  stud(m,c,fit(0,7.5,.011),.022,c.gem)
  for(const row of [2.15,3.37,4.51,5.72])nail(m,c.gold,fit(0,row,.003),.008,0)
}

function mantle(m:Clay,{c}:Fit,{fit}:Surface) {
  for(const side of sides) {
    for(const [row,a] of [[2.43,.821],[3.93,.681],[5.4,.794],[7.3,.745],[10.2,.602]]) {
      m.ball(c.dark,fit(a*side,row,0),[.007,.014,.005],[.13,a*side,.33*side])
    }
    const chain:Point[]=[]
    for(let i=0;i<=6;i++) {
      const t=i/6
      const p=fit(side*t*.79,5.62+5.67*t*t,.008)
      chain.push(p)
      if(i>0)m.ball(i%2?c.gold:c.shine,p,[.018,.016,.011],[0,.63*t*side,0])
    }
    m.tube(c.gold,chain,.006,5,8,false)
  }
  stud(m,c,fit(0,5,.014),.038,c.gem)
}

export function medievalTailor(m:Clay,f:Fit,skin:string):void {
  neckline(m,f,skin)
  if(f.guard)return harness(m,f)
  const surface=doublet(m,f)
  if(f.role==='q')gown(m,f,surface)
  else if(f.role==='b')stole(m,f,surface)
  else if(f.role==='n')braid(m,f,surface)
  else mantle(m,f,surface)
}
