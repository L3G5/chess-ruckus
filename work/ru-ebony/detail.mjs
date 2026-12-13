// Render the real board first. A second pass with an unlit silhouette
// identifies the visible, fully covered wood pixels, excluding the brass,
// adjacent pieces, anti-aliased silhouettes, the squares and any photos.
export function detail(){
  const {canvas,renderer,scene,camera}=stage
  const {width,height}=canvas
  const surface=document.createElement('canvas')
  surface.width=width
  surface.height=height
  const ctx=surface.getContext('2d',{willReadFrequently:true})
  const pixels=()=>{
    ctx.drawImage(canvas,0,0)
    return ctx.getImageData(0,0,width,height).data
  }
  const targets=[...stage.actors.values()].filter(({model:{piece:{role}}})=>role==='q'||role==='b')
  const parts=targets.map(({model})=>model.head.children[0])
  const original=parts.map(part=>part.material)
  const mask=new stage.markers.mesh.material.constructor({color:0xff00ff})
  if(!mask.isMeshBasicMaterial)throw Error("Requires an unlit material")
  const board=pixels()
  let covered
  try{
    for(const part of parts)part.material=mask
    renderer.render(scene,camera)
    covered=pixels()
  } finally {
    parts.forEach((part,i)=>part.material=original[i])
    mask.dispose()
    renderer.render(scene,camera)
  }
  const inside=i=>covered[i]===255&&covered[i+1]===0&&covered[i+2]===255
  // Encoded sRGB luma (Rec. 709 weights). One neighbor pair per horizontal
  // and vertical edge. Count the edges with a clearly visible step in tone.
  const luma=i=>.2126*board[i]+.7152*board[i+1]+.0722*board[i+2]
  const ratio=renderer.getPixelRatio()
  return targets.map(({model,square})=>{
    const {color,role}=model.piece
    const center=stage.project(model.head.localToWorld(model.root.position.clone().set(0,.09,0)))
    const x=Math.round(center.x*ratio),y=Math.round(center.y*ratio)
    const r=Math.round(Math.abs(stage.where(square+(square%8===7?-1:1)).x-stage.where(square).x)*ratio*.43)
    const values=[],edges=[]
    for(let row=y-r;row<=y+r;row++)for(let col=x-r;col<=x+r;col++){
      const i=(row*width+col)*4
      if(!inside(i))continue
      const level=luma(i)
      values.push(level)
      for(const j of [i+4,i+width*4]) if(inside(j))edges.push(Math.abs(luma(j)-level))
    }
    if(!values.length)throw Error('No wood found on '+model.piece.id)
    values.sort((a,b)=>a-b)
    const percentile=p=>Math.round(values[Math.floor(values.length*p)])
    return {color,role,square:'abcdefgh'[square%8]+(1+(square>>3)),x,y,
      area:values.length,dark:values.filter(v=>v<150).length,
      p02:percentile(.02),p50:percentile(.5),p98:percentile(.98),
      edges:edges.filter(v=>v>=60).length,steps:edges.length,
      average:+(edges.reduce((a,v)=>a+v,0)/edges.length).toFixed(2)}
  })
}
