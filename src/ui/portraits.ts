import type { Piece, Role, Color, Position } from '../../work/chess/index'
import type { Photos } from '../art/stage'
import { appearanceKey, classicFile } from '../../work/writers-room/cast'
import type { SetStyle } from '../game/options'
import { escapeHTML } from './icons'

export function portraitIndex(piece:Piece) {
  const id=appearanceKey(piece)
  const file=(id.charCodeAt(id.length-2)-97)&7
  if(piece.role==='p') return file+(piece.color==='w'?8:16)
  return classicFile(piece.role,file>=4)+(piece.color==='w'?0:24)
}

// Decode once per sheet, then swap every visible tile together. A late
// response for A cannot replace B's faces. Keep the embedded portraits if
// the image fails, and allow a later visit to the cast to try again.
const loading=new Map<string,HTMLImageElement>()
export function preparePortraits(key:string){
  const url=import.meta.env.BASE_URL+'art/'+key+'.webp'
  if(!loading.has(key)){
    const img=new Image()
    loading.set(key,img)
    img.src=url
    img.decode().then(()=>{
      const root=document.documentElement
      if(key==='players'||key==='rivals')root.style.setProperty('--art-'+key,'url("'+img.src+'")')
      root.classList.add('art-'+key)
    },()=>loading.delete(key))
  }
  return url
}

export function imageOf(piece:Piece,style:SetStyle) {
  const human=style==='modern'||style==='medieval'
  // A promoted speaker's headshot is still their own. The role tile would
  // show a different member of the company in the dialogue history.
  const n=portraitIndex(human&&piece.promoted?{...piece,role:'p'}:piece)
  const partner=human&&piece.id.startsWith('B:')
  // Resolve the sheet at the document URL. A relative URL in a CSS variable
  // was resolved by the consuming stylesheet under assets/ in the Pages build.
  const key=style+(partner?'-b':'')
  return '<i aria-hidden="true" class="figure" data-head="'+key+'" style="background-image:url('+
    preparePortraits(key)+');--x:'+(n%8)*100/7+'%;--y:'+Math.floor(n/8)*100/3+'%"></i>'
}
export function sample(role:Role,style:SetStyle,color:Color='w') {
  return imageOf({id:'A:e2',role,color},style)
}
export function thumb(piece:Piece,style:SetStyle,url?:string) {
  return '<span class="sample">'+imageOf(piece,style)+
    (url?'<img class="face-thumb" alt="" src="'+escapeHTML(url)+'">':'')+'</span>'
}

/** Only board A can shuffle. Keep any partner photos in the draft while
 * switching out of Bughouse, and move all back-rank photos simultaneously. */
export function recastPhotos(photos:Photos,from:Position,to:Position):Photos {
  const seats=new Map<string,string>()
  for(const p of to.board) if(p) seats.set(appearanceKey(p),p.id)
  const moves=new Map<string,string>()
  for(const p of from.board) if(p) moves.set(p.id,seats.get(appearanceKey(p))??p.id)
  return new Map([...photos].map(([id,url])=>[moves.get(id)??id,url]))
}

/** Keep chosen photos in memory as small square JPEGs, independent of the
 * original filename/metadata and never uploaded as part of a move or export. */
export async function loadPhoto(file:File):Promise<HTMLImageElement> {
  if(!/^image\/(png|jpe?g|webp|avif|bmp|gif)$/i.test(file.type)) throw Error('Choose a JPEG, PNG, WebP, GIF, AVIF or BMP image.')
  const url=URL.createObjectURL(file)
  try {
    const img=new Image()
    img.src=url
    try {await img.decode()} catch {throw Error('This image could not be opened. Try a different file.')}
    if(!img.naturalWidth||!img.naturalHeight) throw Error('The photo is empty.')
    return img
  } finally {URL.revokeObjectURL(url)}
}

export class Crop {
  private zoom=1
  private offsetX=0
  private offsetY=0

  constructor(private image:HTMLImageElement,private output:HTMLCanvasElement) {
    const canvas=output
    let drag:{x:number,y:number}|undefined
    canvas.onpointerdown=e=>{
      e.preventDefault()
      canvas.setPointerCapture(e.pointerId)
      drag={x:e.clientX,y:e.clientY}
    }
    canvas.onpointermove=e=>{
      if(!drag) return
      const scale=canvas.width/canvas.clientWidth
      this.offsetX+=(e.clientX-drag.x)*scale
      this.offsetY+=(e.clientY-drag.y)*scale
      drag={x:e.clientX,y:e.clientY}
      this.draw()
    }
    canvas.onpointercancel=canvas.onpointerup=()=>{drag=undefined}
    canvas.onkeydown=e=>{
      const dir=({ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowUp:[0,-1],ArrowDown:[0,1]} as Record<string,number[]>)[e.key]
      if(!dir) return
      e.preventDefault()
      this.offsetX+=dir[0]*7
      this.offsetY+=dir[1]*7
      this.draw()
    }
    this.draw()
  }
  change(next:number) {
    this.offsetX*=next/this.zoom
    this.offsetY*=next/this.zoom
    this.zoom=next
    this.draw()
  }
  private draw(){
    const canvas=this.output, ctx=canvas.getContext('2d')!
    const s=canvas.width, image=this.image
    const zoom=this.zoom*s/Math.min(image.naturalWidth,image.naturalHeight)
    const w=image.naturalWidth*zoom,h=image.naturalHeight*zoom
    this.offsetX=Math.max((s-w)*.5,Math.min((w-s)*.5,this.offsetX))
    this.offsetY=Math.max((s-h)*.5,Math.min((h-s)*.5,this.offsetY))
    ctx.fillStyle='#f2e2bc'
    ctx.fillRect(0,0,s,s)
    ctx.imageSmoothingQuality='high'
    ctx.drawImage(image,(s-w)*.5+this.offsetX,(s-h)*.5+this.offsetY,w,h)
  }
  save(){return this.output.toDataURL('image/jpeg',.91)}
}
