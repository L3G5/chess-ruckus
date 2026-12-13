import type { Color, Piece } from '../../work/chess'
import { roleName,sideName } from '../game/options'
import type { Match } from '../game/match'
import { either, t } from '../i18n'
import { requests, type Need, type Request, type SignalAction, type Signals } from '../online/signals'
import { $, icon } from './icons'

export const signalControl=`
  <button type="button" id="ask-team" popovertarget="team-card" aria-haspopup="dialog" hidden></button>
  <div id="team-card" popover="auto" role="dialog" aria-labelledby="team-title" class="board-pop"></div>
  <output id="team-live" class="screen-reader" aria-live="polite"></output>
  <div id="b-brief" aria-hidden="true"></div>
`

function word(need:Need){return need==='wait'?either('Wait','Подожди'):t(roleName[need])}
function symbol(need:Need,size=18){return icon(need==='wait'?'Pause':need,size)}
function response(note:Request){
  return note.answer==='yes'?either('OK','Хорошо'):note.answer==='no'?either('Can’t','Не могу'):''
}
function meaning(note:Request,mine:boolean){
  const prefix=mine?either('You asked','Вы просили'):either('Partner asks','Просьба напарника')
  return [prefix,word(note.need),response(note)].filter(Boolean).join(' · ')
}
function badge(note:Request,mine:boolean){
  return (mine?icon('ArrowRight',13):icon('ArrowLeft',13))+symbol(note.need,18)+
    (note.answer?icon(note.answer==='yes'?'Check':'X',13):'')
}
const wrap=(body:string)=>'<div class="signal-block">'+body+'</div>'

function renderCard({mine,partner}:Signals){
  const title=either('Team signals','Связь с напарником')
  const closer='<button type="button" class="pop-close" popovertarget="team-card" popovertargetaction="hide" aria-label="'+
    either('Close','Закрыть')+'">'+icon('X',18)+'</button>'
  const header='<header><h3 id="team-title">'+title+'</h3>'+closer+'</header>'
  const incoming=partner?wrap(
    '<h4>'+either('Partner asks','Просьба напарника')+'</h4><p class="who-asks">'+symbol(partner.need,24)+word(partner.need)+'</p>'+
    '<div class="replies">'+(['yes','no'] as const).map(answer=>
      '<button data-signal="'+answer+'" data-note="'+partner.id+'" aria-pressed="'+(partner.answer===answer)+'">'+
        icon(answer==='yes'?'Check':'X',16)+response({...partner,answer})+'</button>').join('')+'</div>'):''
  const ask=wrap('<h4>'+either('Ask your partner','Попросить напарника')+'</h4><div class="ask-pieces">'+
    requests.map(need=>'<button data-signal="'+need+'" aria-pressed="'+(mine?.need===need)+'" title="'+word(need)+
      '" aria-label="'+word(need)+'">'+symbol(need,24)+(need==='wait'?word(need):'')+'</button>').join('')+'</div>')
  const out=mine?wrap('<p class="your-ask">'+symbol(mine.need,21)+meaning(mine,true)+'</p><button data-signal="withdraw" data-note="'+mine.id+'">'+
    either('Cancel request','Отменить просьбу')+'</button>'):''
  const help=either('A request clears on delivery. Wait lasts until either teammate moves.',
    'Просьба исчезнет, когда придёт фигура. «Подожди» действует до хода любого из вас.')
  return header+incoming+ask+out+'<p class="signal-help">'+help+'</p>'
}

export function readSignal(button:HTMLButtonElement,round:number):SignalAction|undefined {
  const code=button.dataset.signal
  const id=Number(button.dataset.note)
  if(code==='withdraw')return {type:'team',round,withdraw:id}
  if(code==='yes'||code==='no')return {type:'team',round,reply:code,id}
  if(requests.includes(code as Need))return {type:'team',round,ask:code as Need}
}

/** Keep a request or reply visible while reading the game record.
 * Go through the usual team panel to reply to the current message. */
export function recordSignal(dialog:HTMLDialogElement,active?:Signals){
  let button=dialog.querySelector<HTMLButtonElement>('.record-signal')
  const partner=active?.partner,mine=active?.mine
  const incoming=partner&&!partner.answer
  const note=incoming?partner:mine?.answer?mine:partner
  if(!note||typeof dialog.showPopover!=='function'){
    if(button){
      if(document.activeElement===button)
        dialog.querySelector<HTMLButtonElement>('.close')?.focus({preventScroll:true})
      button.remove()
    }
    return
  }
  if(!button){
    button=document.createElement('button')
    button.type='button'
    button.className='record-signal'
    button.dataset.do='record-signal'
    button.setAttribute('aria-haspopup','dialog')
    button.innerHTML=icon('Speech',18)+'<span role="status"></span>'+icon('ArrowRight',17)
    dialog.querySelector('.contents')!.before(button)
  }
  const span=button.querySelector('span')!
  const text=meaning(note,note===mine)
  if(span.textContent!==text)span.textContent=text
  button.classList.toggle('requested',!!incoming)
  button.title=either('Open team signals','Связь с напарником')
}

function updateDesk(active:Signals|undefined,paused:boolean){
  const control=$<HTMLButtonElement>('#ask-team')
  if(typeof control.showPopover!=='function'){control.hidden=true;return}
  const card=$('#team-card'),live=$('#team-live')
  control.hidden=!active
  control.disabled=paused
  if(!active||paused){
    if(card.matches(':popover-open'))card.hidePopover()
    live.textContent=''
    return
  }
  const {mine,partner}=active
  const contents=renderCard(active)
  if(card.dataset.markup!==contents){
    const focus=card.contains(document.activeElement)?(document.activeElement as HTMLElement).dataset.signal:undefined
    card.dataset.markup=contents
    card.innerHTML=contents
    if(focus)card.querySelector<HTMLButtonElement>('[data-signal="'+focus+'"]')?.focus({preventScroll:true})
  }
  const title=either('Team signals','Связь с напарником')
  const summary=[partner&&meaning(partner,false),mine&&meaning(mine,true)].filter(Boolean).join('. ')
  if(live.textContent!==summary)live.textContent=summary
  control.setAttribute('aria-label',control.title=title+(summary?' · '+summary:''))
  const note=partner&&!partner.answer?partner:mine??partner
  control.classList.toggle('requested',!!partner&&!partner.answer)
  control.classList.toggle('replied',!!mine?.answer)
  control.innerHTML=note?symbol(note.need,18):icon('Speech',18)
  if(note?.answer)control.innerHTML+='<i>'+icon(note.answer==='yes'?'Check':'X',12)+'</i>'
}

function compactReserve(list:Piece[]){
  const roles=new Set(list.map(p=>p.role))
  return [...roles].map(role=>{
    const n=list.filter(p=>p.role===role).length
    return icon(role,14)+(n>1?'<small>'+n+'</small>':'')
  }).join('')
}

/** The compact card shows whose turn, any check and the teammate's reserves.
 * Expanding it shows the full inventory for both seats. */
export function partnerBrief(m:Match,signals?:Signals){
  const panel=$('#partner'),other=m.positions[m.away],ally=m.side(m.away)
  const toMove=other.turn
  const human=m.human(m.away,toMove)
  const allyTurn=ally===toMove
  const check=!m.outcome&&m.status(m.away).check
  const local=m.local||m.bothSides
  const mover=local?t(sideName[toMove]):t(allyTurn?'Ally':'Rival')
  const bot=!human&&(m.local||m.online)
  const status=m.outcome?t('Finished'):m.roomClosed?t('Room closed'):m.disconnected?t('Paused'):check?mover+' · '+t('Check!'):
    bot?either('Bot thinking…','Бот думает…'):local?t(sideName[toMove]+' to move'):t(allyTurn?'Ally to move':'Rival to move')
  panel.classList.toggle('in-check',check)
  panel.dataset.toMove=toMove
  $('#partner b').dataset.compact=t(m.away?'Board B':'Board A')
  const full=$('#b-turn')
  full.textContent=status
  const displayed=m.online&&!m.outcome?signals:undefined
  updateDesk(displayed,m.disconnected)
  const request=displayed?.partner??displayed?.mine
  const compact=m.outcome||m.disconnected?status:check?t('Check!'):bot?either('Bot','Бот'):mover
  const inventory:Color=m.bothSides?toMove:ally
  const reserve=other.pockets[inventory]
  const brief=$('#b-brief')
  brief.innerHTML='<span class="whose" data-color="'+toMove+'"><i></i>'+compact+'</span>'+
    (request?'<span class="signal-mark">'+badge(request,!displayed?.partner)+'</span>':
      reserve.length?'<span class="in-hand" data-color="'+inventory+'">'+compactReserve(reserve)+'</span>':'')
  const label=t(m.away?'Board B':'Board A')+' · '+status
  const count=reserve.length?' · '+t(sideName[inventory]+' reserve')+' '+reserve.length:''
  panel.setAttribute('aria-label',label+count)
  brief.title=label+count
  $('#other').title=label+count
  return status
}
