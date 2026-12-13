import type {Turn} from '../../src/game/match'
import type {Piece} from '../chess'
import type {SetStyle} from '../../src/game/options'
import {moveLabel} from '../../src/library/timeline'
import {escapeHTML,icon} from '../../src/ui/icons'
import {thumb} from '../../src/ui/portraits'
import {either,t} from '../../src/i18n'

// A reserve can hold two black knights. Use the permanent identity of the
// captured piece, including when it returns as a pawn after promotion.
const traveller=({result}:Turn)=>result.move.drop?result.piece:result.captured
export function journey(turns:readonly Turn[],turn:Turn){
  if(turn.before.variant!=='bughouse')return
  const piece=traveller(turn)
  if(!piece)return
  const at=turns.indexOf(turn)
  if(at<0)return
  function adjacent(direction:1|-1){
    for(let i=at+direction;i>=0&&i<turns.length;i+=direction){
      const other=turns[i]
      if(traveller(other)?.id===piece!.id)return other
    }
  }
  const prev=adjacent(-1),next=adjacent(1)
  return prev||next?{prev,next,piece}:undefined
}

export function journeyRow(trip:NonNullable<ReturnType<typeof journey>>,style:SetStyle,
    nameOf:(p:Piece)=>string,photo?:string){
  const {piece,prev,next}=trip
  const name=t(nameOf(piece))
  const button=(move:Turn,before:boolean)=>{
    const label=moveLabel(move,true)
    const action=move.result.move.drop?
      either(before?'Earlier drop':'Next drop',before?'Предыдущий сброс':'Следующий сброс'):
      either(before?'Earlier capture':'Next capture',before?'Предыдущее взятие':'Следующее взятие')
    const title=escapeHTML(name+' · '+action+' · '+label)
    const mark=icon(before?'ArrowLeft':'ArrowRight',15)
    return '<button data-film="journey-'+(before?'prev':'next')+'" title="'+title+'" aria-label="'+title+'">'+
      (before?mark:'')+escapeHTML(label)+(before?'':mark)+'</button>'
  }
  return '<div class="journey" role="group" aria-label="'+escapeHTML(either('Follow ','Путь фигуры · ')+name)+'">'+
    (prev?button(prev,true):'')+'<span class="traveller">'+thumb(piece,style,photo)+
      '<b>'+escapeHTML(name)+'</b></span>'+(next?button(next,false):'')+'</div>'
}
