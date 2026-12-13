import {Vector3} from 'three'
import {boardY} from '../../src/art/table.ts'

// Look for coincident surfaces using spatial bins on actual rendered vertices.
// This is a screen for interference that warrants closer inspection.
const point=new Vector3()
const round=v=>Math.round(v*10000)/10000
function outline(model,front) {
  const actor=model.piece.role
  const parts=new Map()
  const base=model.root.children[0]
  const active=model.handAnchor(front)
  const other=model.handAnchor(-front)
  let floor=Infinity
  function tag(mesh){
    if(mesh===active)return actor+' clasp'
    if(mesh===other)return actor+' spare'
    if(base.children.indexOf(mesh)===0)return actor+' torso'
    if(model.dress){
      if([1,2].includes(base.children.indexOf(mesh)))return actor+' badge'
      if(model.dress.body.children.indexOf(mesh)===0)return actor+' torso'
    }
    for(let q=mesh.parent;q;q=q.parent)if(q===model.head)return actor+' head'
    return actor+' coat'
  }
  model.root.traverseVisible(m=>{
    if(!m.isMesh)return
    const label=tag(m)
    if(!parts.has(label))parts.set(label,new Set())
    const bins=parts.get(label)
    const p=m.geometry.attributes.position
    for(let i=0;i<p.count;i++){
      point.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld)
      const x=Math.round(point.x*60),y=Math.round(point.y*60),z=Math.round(point.z*60)
      bins.add(x+y*1024+z*1048576)
      floor=Math.min(floor,point.y-boardY)
    }
  })
  return {floor:round(floor),parts}
}
export function geometry(st,{lead,partner},side) {
  const q=outline(st.actors.get(lead.id).model,side)
  const n=outline(st.actors.get(partner.id).model,-side)
  const parts=new Map([...q.parts,...n.parts])
  const hits={}
  function count(a,b){
    if(a.size>b.size)return count(b,a)
    let k=0
    for(const v of a)if(b.has(v))k++
    return k
  }
  for(const [label,A] of parts)for(const [second,B] of parts){
    if(label>=second)continue
    const same=label[0]===second[0]
    if(same&&(!/spare|clasp/.test(label+second)||/coat/.test(label+second)))continue
    if(label.endsWith('clasp')&&second.endsWith('clasp'))continue
    const k=count(A,B)
    if(k>2)hits[label+' & '+second]=k
  }
  return {qFloor:q.floor,nFloor:n.floor,hits}
}

export function neighbors(st,{lead,partner},side) {
  const q=outline(st.actors.get(lead.id).model,side)
  const n=outline(st.actors.get(partner.id).model,-side)
  const overlaps={}
  for(const {model,square} of st.actors.values()){
    if([lead.id,partner.id].includes(model.piece.id))continue
    const extra=outline(model,1)
    const bins=new Set([...extra.parts.values()].flatMap(g=>[...g]))
    for(const {parts} of [q,n])for(const [label,A] of parts) {
      let k=0
      for(const v of A)if(bins.has(v))k++
      if(k>2)overlaps[label+' & '+square]=k
    }
  }
  return overlaps
}

export function mockPhotos(position) {
  const photos=new Map()
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=128
  const ctx=canvas.getContext('2d')
  for(const piece of position.board){
    if(!piece||!['q','n'].includes(piece.role))continue
    ctx.fillStyle=piece.role==='q'?'#fde2aa':'#9cf'
    ctx.fillRect(0,0,128,128)
    ctx.fillStyle='#203845'
    ctx.font='bold 80px sans-serif'
    ctx.textAlign='center'
    ctx.fillText(piece.role==='q'?'Q':'N',64,93)
    photos.set(piece.id,canvas.toDataURL())
  }
  return photos
}

// Test vertices of hands, forearms, surrounding pieces and opposite faces
// against the local shell of each mocked portrait.
export function portraits(st,{lead,partner},side){
  const contacts={}
  for(const {id,role} of [lead,partner]){
    const actor=st.actors.get(id).model
    if(!actor.photo||!actor.root.visible)continue
    const inverse=actor.photo.matrixWorld.clone().invert()
    for(const {model,square} of st.actors.values()){
      const local=actor===model
      const otherPair=model.piece===lead||model.piece===partner
      model.root.traverseVisible(m=>{
        if(!m.isMesh)return
        if(local)for(let q=m.parent;q;q=q.parent)if(q===model.head)return
        let name=m===model.handAnchor(side)?'left':m===model.handAnchor(-side)?'right':'body '+model.root.children[0].children.indexOf(m)
        for(let q=m.parent;q;q=q.parent){
          if(q===model.photo){name='cameo';break}
          if(q===model.head){name='head';break}
        }
        // The Ebony portrait setting is anchored inside its turned neck.
        if(local&&st.style==='court'&&role==='q'&&['body 0','body 1'].includes(name))return
        const label=role+' vs '+(local?'own ':otherPair?'partner ':'sq'+square+' ')+name
        const trans=inverse.clone().multiply(m.matrixWorld)
        const p=m.geometry.attributes.position
        for(let i=0;i<p.count;i++){
          point.fromBufferAttribute(p,i).applyMatrix4(trans)
          const r2=point.x*point.x+point.y*point.y
          if(r2>1.05**2||point.z<-.67||point.z>.15)continue
          const r=Math.sqrt(r2)
          const front=Math.max(.15*(1-r2),.019)
          const back=r>.93?-.1:r>.65?-.109-.3*(.93-r):r>.48?-.197-.54*(.65-r):-.61
          const depth=Math.min(1.05-r,front-point.z,point.z-back)*actor.photo.scale.x
          if(depth>.002)contacts[label]=Math.max(contacts[label]||0,round(depth))
        }
      })
    }
  }
  return contacts
}
