import type { Color, Piece } from '../chess'
import type { BoardId, Match } from '../../src/game/match'
import type { Show } from '../../src/art/show'
import { $, icon } from '../../src/ui/icons'

type Arrival={board:BoardId,color:Color,id:string,highlight:boolean,timer:number,flight?:Flight}
type Flight={token:HTMLElement,target:HTMLElement,until:number,animation:Animation}

const travel=810, pulse=1750

function route(view:BoardId,board:BoardId,color:Color){
  const pocket=view===board?$('#pockets > [data-color="'+color+'"]'):undefined
  return {spot:pocket??$('#partner'),target:pocket??$('#other')}
}

function stop(flight:Flight){
  flight.animation.onfinish=null
  flight.animation.cancel()
  flight.token.remove()
}

/** A switch can arrive in the very first frame. Keep the token at the
 * current point on its arc and use only the time left in that flight. */
function fly(a:Arrival,token:HTMLElement,target:HTMLElement,x:number,y:number,now:number) {
  const previous=a.flight
  const until=previous?.until??now+travel
  const remaining=until-now
  const end=target.getBoundingClientRect()
  if(!end.width||remaining<38)return
  const dx=end.left+end.width/2-x,dy=end.top+end.height/2-y
  token.style.left=x+'px'
  token.style.top=y+'px'
  const progress=1-remaining/travel
  const rise=68*(1-progress)
  const opacity=progress<.055?0:Math.min(1,remaining/140)
  const animation=token.animate([
    {transform:'scale('+(progress<.055?.3:1)+')',opacity},
    {transform:'translate('+(dx*.23)+'px,'+(dy*.23-rise)+'px) rotate(-16deg) scale(1.2)',opacity:1,offset:.32},
    {transform:'translate('+(dx*.69)+'px,'+(dy*.69-rise*.79)+'px) rotate(9deg)',opacity:1,offset:.68},
    {transform:'translate('+dx+'px,'+dy+'px) scale(.46)',opacity:0},
  ],{duration:remaining,easing:'ease-in-out'})
  animation.onfinish=()=>{
    if(a.flight?.animation!==animation)return
    token.remove()
    a.flight=undefined
  }
  return {token,target,until,animation}
}

/** Hold receipts by piece. A shared screen can swap both boards and
 * rotate the pockets while two or more parcels are still on the way. */
export class Deliveries {
  private arrivals=new Map<string,Arrival>()
  private lit=new Set<HTMLElement>()

  receive(match:Match,board:BoardId,piece:Piece,highlight:boolean,origin?:{show:Show,square:number}){
    const {id,color}=piece
    this.remove(id)
    if(!origin&&!highlight){
      this.arrange(match)
      return
    }
    const entry:Arrival={board,color,id,highlight,timer:window.setTimeout(()=>{
      this.remove(id)
      this.arrange(match)
    },pulse)}
    this.arrivals.set(id,entry)
    this.arrange(match)
    if(!origin||!this.arrivals.has(id))return
    const start=origin.show.canvas.getBoundingClientRect()
    if(!start.width)return
    const point=origin.show.stage.where(origin.square,.48)
    const token=document.createElement('div')
    token.dataset.parcel=id
    token.className='parcel '+color
    token.setAttribute('aria-hidden','true')
    token.innerHTML=icon(piece.promoted?'p':piece.role,26)
    $('#game').append(token)
    const {target}=route(match.view,board,color)
    entry.flight=fly(entry,token,target,start.left+point.x,start.top+point.y,performance.now())
    if(!entry.flight)token.remove()
  }

  arrange(match:Match,resized=false) {
    if(!this.arrivals.size&&!this.lit.size)return
    const nowLit=new Set<HTMLElement>()
    for(const a of this.arrivals.values()){
      if(!match.positions[a.board]?.pockets[a.color].some(piece=>piece.id===a.id)){
        this.remove(a.id)
        continue
      }
      const {target,spot}=route(match.view,a.board,a.color)
      if(a.highlight&&!match.outcome)nowLit.add(spot)
      const f=a.flight
      if(!f||!resized&&f.target===target)continue
      const at=f.token.getBoundingClientRect()
      f.animation.onfinish=null
      f.animation.cancel()
      a.flight=fly(a,f.token,target,at.left+at.width*.5,at.top+at.height*.5,performance.now())
      if(!a.flight)f.token.remove()
    }
    for(const old of this.lit)if(!nowLit.has(old))old.classList.remove('received')
    for(const place of nowLit)if(!this.lit.has(place))place.classList.add('received')
    this.lit=nowLit
  }

  private remove(id:string) {
    const a=this.arrivals.get(id)
    if(!a)return
    window.clearTimeout(a.timer)
    if(a.flight)stop(a.flight)
    this.arrivals.delete(id)
  }

  clear(){
    for(const id of this.arrivals.keys())this.remove(id)
    for(const place of this.lit)place.classList.remove('received')
    this.lit.clear()
  }
}
