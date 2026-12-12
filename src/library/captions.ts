import { atBeat, type Sequence } from '../../work/russian-comedy/stories'
import { $, escapeHTML, icon } from '../ui/icons'
import { either, russian, t } from '../i18n'

export const captionsButton='<button data-film="script" class="control" aria-expanded="false" aria-controls="script" hidden></button>'
export const scriptPanel='<div id="script" role="region" aria-labelledby="clip-name" hidden></div>'

/** Keep the whole script out of sight until requested. Only replace the
 * current subtitle when its beat changes, including for screen readers. */
export class Captions{
  private panel=$('#script')
  private toggle=$('[data-film="script"]')
  private exchange=$('#exchange')
  private sequence?:Sequence
  private written:string[]=[]
  private line=-1

  set(seq?:Sequence,names?:readonly string[]){
    this.sequence=seq
    this.line=-1
    this.written=[]
    this.toggle.hidden=!seq
    $('.patter').classList.toggle('spoken',!!seq)
    if(!seq||!names){
      this.panel.replaceChildren()
      this.close()
      return
    }
    this.written=seq.beats.map(beat=>'<b>'+escapeHTML(t(names[beat.speaker]))+'</b> '+
      escapeHTML(russian()?beat.ru:beat.en))
    this.panel.innerHTML='<button type="button" data-film="dismiss">'+icon('X',17)+t('Back to scene')+'</button>'+
      '<ol>'+this.written.map((line,i)=>'<li><button type="button" data-line="'+i+'"><span>'+
        (i+1)+'</span><span>'+line+'</span>'+icon('Play',14)+'</button></li>').join('')+'</ol>'
  }

  update(position:number,poster:boolean){
    if(!this.sequence)return
    const i=poster?0:atBeat(this.sequence,position).line
    if(i===this.line)return
    this.line=i
    const previous=i===2&&this.sequence.personal?either('A few moves later…','Несколько ходов спустя…'):this.written[i-1]
    this.exchange.innerHTML=(i?'<p class="previous" aria-hidden="true">'+previous+'</p>':'')+
      '<p class="current">'+this.written[i]+'</p>'
    this.panel.querySelectorAll('button[data-line]').forEach((el,j)=>el.setAttribute('aria-current',String(i===j)))
    this.button()
  }

  private button(){
    const open=!this.panel.hidden
    const title=t(open?'Hide script':'Show script')
    this.toggle.title=title
    this.toggle.setAttribute('aria-label',title)
    this.toggle.setAttribute('aria-expanded',String(open))
    this.toggle.innerHTML=icon('ScrollText',17)+'<span>'+(this.line+1)+'/'+this.written.length+'</span>'
  }

  show(){
    if(!this.sequence)return
    this.panel.hidden=false
    this.button()
    const cue=this.panel.querySelector<HTMLElement>('[aria-current="true"]')
    if(cue){
      this.panel.scrollTop=cue.offsetTop-(this.panel.clientHeight-cue.offsetHeight)/2
      cue.focus({preventScroll:true})
    }
  }
  close(focus=false){
    if(this.panel.hidden)return false
    this.panel.hidden=true
    this.button()
    if(focus)this.toggle.focus({preventScroll:true})
    return true
  }
}
