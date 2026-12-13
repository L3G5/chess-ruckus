// A separate document for PeerJS isolates its WebRTC constructor from
// every other user of the browser's WebRTC implementation.
import * as peerjs from 'peerjs'

type PeerWindow = Window & typeof globalThis & {peerjs?:typeof peerjs}
export type Frame = { peer:typeof peerjs, clone:(data:unknown)=>unknown, dispose:()=>void }
/** Firefox guests sometimes fail to rejoin a Chromium host in the
 * same document. Give only the new participant a fresh connection.
 * The host's registration and the other data channels stay open. */
function fresh(config?:RTCConfiguration) {
  const frame=document.createElement('iframe')
  frame.hidden=true
  try {
    document.body.append(frame)
    const context=frame.contentWindow as PeerWindow
    const rtc=new context.RTCPeerConnection(config)
    const close=rtc.close.bind(rtc)
    // PeerJS closes a failed negotiation even before the data channel
    // opens. There may never be a DataConnection 'close' event.
    rtc.close=()=>{try{close()}finally{frame.remove()}}
    return rtc
  }catch(e){
    frame.remove()
    throw e
  }
}

if(location.href==='about:blank'&&window.frameElement?.hasAttribute('data-room-transport')){
  // Only the blank, same-origin PeerJS frame runs this branch.
  window.RTCPeerConnection=new Proxy(window.RTCPeerConnection,{
    construct(Original,args){
      try{return fresh(args[0])}
      catch{return new Original(...args)}
    }
  })
  Object.assign(window,{peerjs})
}

export async function load():Promise<Frame|undefined>{
  if(location.protocol==='file:')return
  const frame=document.createElement('iframe')
  frame.hidden=true
  frame.setAttribute('data-room-transport','')
  frame.setAttribute('aria-hidden','true')
  let timeout=0
  try {
    await new Promise<void>((resolve,reject)=>{
      timeout=window.setTimeout(reject,2500)
      frame.onload=()=>{
        frame.onload=null
        const doc=frame.contentDocument
        if(!doc){reject();return}
        const script=doc.createElement('script')
        script.type='module'
        script.src=import.meta.url
        script.onload=()=>resolve()
        script.onerror=reject
        doc.body.append(script)
      }
      frame.src='about:blank'
      document.body.append(frame)
    })
    const context=frame.contentWindow as PeerWindow
    if(!context.peerjs||!context.structuredClone)throw Error('Unavailable')
    return {
      peer:context.peerjs,
      // BinaryPack checks objects and arrays against its local realm.
      clone:context.structuredClone.bind(context),
      dispose:()=>frame.remove()
    }
  }catch{
    frame.remove()
  }finally{
    frame.onload=null
    clearTimeout(timeout)
  }
}
