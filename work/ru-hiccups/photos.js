export function mockPhotos(position) {
  const photos=new Map()
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=128
  const ctx=canvas.getContext('2d')
  for(const piece of position.board){
    if(!piece||!['b','n'].includes(piece.role))continue
    ctx.fillStyle=piece.role==='b'?'#fde2aa':'#9cf'
    ctx.fillRect(0,0,128,128)
    ctx.fillStyle='#203845'
    ctx.font='bold 80px sans-serif'
    ctx.textAlign='center'
    ctx.fillText(piece.role==='b'?'B':'N',64,93)
    photos.set(piece.id,canvas.toDataURL())
  }
  return photos
}
