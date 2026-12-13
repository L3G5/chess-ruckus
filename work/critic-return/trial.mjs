// Vite-only experiment. The original seat, table and guest paths stay put.
// Use the usual host registration and defaults from a fresh document when
// the last active remote channel goes away.
import {execFileSync} from 'node:child_process'
export function trial(enabled=true) {
  return {
    name:'return-trial',enforce:'pre',
    transform(code,id) {
      if(!id.endsWith('/src/online/transport.ts'))return
      // Reproduce the experiments with the transport they were run on.
      if(code.includes('private hostFrame?:Frame')){
        code=execFileSync('git',['show','8616e55:src/online/transport.ts'],{encoding:'utf8'})
      }
      if(!enabled)return code
      let s=code
      function replace(old,fresh){
        if(!s.includes(old))throw Error('Unexpected source: '+old)
        s=s.replace(old,fresh)
      }
      replace('private peer?:Peer',`private peer?:Peer
  private hostFrame?:HTMLIFrameElement
  private pending=new Set<Link>()
  private hostPeer(){
    const frame=this.hostFrame=document.createElement('iframe')
    frame.hidden=true
    document.body.append(frame)
    const script=document.createElement('script')
    script.type='module'
    script.src='/work/critic-return/host.ts'
    const load=new Promise<typeof import('peerjs')>((resolve,reject)=>{
      script.onload=()=>resolve(frame.contentWindow!.peerjs)
      script.onerror=reject
    })
    frame.contentDocument!.body.append(script)
    return load
  }`)
      replace('await import(\'peerjs\')',"(this.host?await this.hostPeer():await import('peerjs'))")
      replace('peer?.destroy()',`peer?.destroy()
    this.hostFrame?.remove()
    this.hostFrame=undefined
    this.pending.clear()`)
      replace('c.send(data)','c.send(this.hostFrame?this.hostFrame.contentWindow!.structuredClone(data):data)')
      replace("rtc?.addEventListener('connectionstatechange',state)",`this.pending.add(link)
    rtc?.addEventListener('connectionstatechange',state)`)
      replace('this.remote.add(link)',`this.pending.delete(link)
      this.remote.add(link)`)
      replace('if(opened)link.ended()',`this.pending.delete(link)
        if(opened)link.ended()`)
      replace("failed?.()",`failed?.()
        if(this.host&&opened&&!this.closed&&peer===this.peer&&!this.remote.size&&!this.pending.size){
          this.stopCloud()
          this.hooks.status('connecting')
          void this.connect()
        }`)
      return s
    }
  }
}
