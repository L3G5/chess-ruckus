import type {BoardId,Match} from '../../src/game/match'
import {t} from '../../src/i18n'
import {escapeHTML} from '../../src/ui/icons'

export function roomProgress(match:Match){
  const last=match.turns.at(-1)?.board
  const result=match.outcome
  const boards:BoardId[]=result?[result.board]:match.bughouse?[0,1]:[0]
  return boards.map(id=>{
    const turn=match.last(id)
    const name=match.bughouse?t(id?'Board B':'Board A'):''
    const san=turn&&result?.reason!=='resign'?
      turn.before.fullmove+(turn.before.turn==='w'?'. ':'… ')+turn.result.san:''
    const state=result?match.resultTitle():match.positions[id].turn==='w'?'White to move':'Black to move'
    return {name,san,caption:t(state),check:!result&&!!turn?.result.status.check,recent:result?true:last===id}
  })
}

/** This bar stays put even if the seat list scrolls. Keep its live region
 * when the only change is on a board, including a reply behind the dialog. */
export function showProgress(dialog:HTMLDialogElement,match:Match){
  let area=dialog.querySelector<HTMLElement>('.room-now')
  if(!area){
    area=document.createElement('div')
    area.className='room-now'
    area.setAttribute('role','status')
    area.setAttribute('aria-atomic','true')
    dialog.querySelector('.contents')!.before(area)
  }
  const html=roomProgress(match).map(({name,san,caption,check,recent})=>
    '<div'+(recent?' class="recent"':'')+'>'+
    (name?'<b>'+escapeHTML(name)+'</b>':'')+
    (san?'<span>'+escapeHTML(san)+'</span>':'')+
    (check?'<em>'+t('Check!')+'</em>':'')+
    '<strong>'+escapeHTML(caption)+'</strong></div>'
  ).join('')
  if(area.innerHTML!==html)area.innerHTML=html
}
