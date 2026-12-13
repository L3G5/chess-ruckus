import {Direct,readDirect,type DirectReason} from '../../work/room-direct'
import type {Link} from './transport'

/** Remove the private fragment before the UI starts. It may sit in memory
 * until the guest clicks Reply, never in the saved seat or game record. */
export function takeInvitation(){
  if(!location.hash.startsWith('#direct='))return ''
  const text=location.hash.slice(8)
  const url=new URL(location.href)
  url.hash=''
  try{history.replaceState(null,'',url.href)}catch{ /* Some file viewers pin their URL. */ }
  return text
}

type Step='idle'|'paste'|'working'|'offer'|'answer'|'connecting'|'failed'

/** One invitation at a time. Each completed handshake gives the existing room
 * another independent link. Only the room's usual record and seat are saved. */
export class Nearby {
  private attempt?:Direct
  private links=new Set<Link>()
  step:Step='idle'
  message?:DirectReason
  output=''
  input=''
  constructor(readonly code:string,readonly host:boolean,private linked:(link:Link)=>void,
    private changed:()=>void){}

  get active(){return this.step!=='idle'}

  reset(){
    this.attempt?.close()
    this.attempt=undefined
    this.step='idle'
    this.input=this.output=''
    this.message=undefined
  }

  close(){
    this.reset()
    for(const link of this.links)link.close()
    this.links.clear()
  }

  open(invitation=''){
    this.reset()
    if(this.host||invitation)void this.submit(invitation)
    else {
      this.step='paste'
      this.changed()
    }
  }

  private fail(reason:DirectReason){
    this.reset()
    this.step='failed'
    this.message=reason
    this.changed()
  }

  async submit(text:string){
    if(this.step!=='idle'&&this.step!=='offer'&&this.step!=='paste')return
    const finish=this.step==='offer'
    if(!this.host||finish){
      const packet=readDirect(text)
      const error=!packet?'invalid':packet.kind!==(this.host?'answer':'offer')?'wrongKind':
        packet.code!==this.code?'mismatch':undefined
      if(error){
        this.message=error
        this.step=finish?'offer':'paste'
        this.input=''
        this.changed()
        return
      }
    }
    const direct:Direct=this.attempt??new Direct(this.code,{
      linked:link=>{
        if(this.attempt!==direct){link.close();return}
        this.attempt=undefined
        this.reset()
        this.links.add(link)
        this.linked(link)
        const end=link.ended
        link.ended=()=>{this.links.delete(link);end()}
        this.changed()
      },
      failed:reason=>{if(this.attempt===direct)this.fail(reason)},
    })
    this.attempt=direct
    this.step='working'
    this.message=undefined
    this.input=''
    this.changed()
    const result=await (finish?direct.finish(text):this.host?direct.offer():direct.answer(text))
    // A fast answer can already have reached the board. A cancelled
    // invitation must never replace a newer one in the same dialog.
    if(this.attempt!==direct)return
    if(!result.ok){
      if(finish&&['invalid','wrongKind','mismatch'].includes(result.reason)){
        this.step='offer'
        this.message=result.reason
        this.changed()
      }else this.fail(result.reason)
      return
    }
    this.output=result.text
    this.step=finish?'connecting':this.host?'offer':'answer'
    this.changed()
  }
}
