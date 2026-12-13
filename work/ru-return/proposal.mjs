/** Rehearsal. Use Vite's source transform in this test only, in both of
 * our own tabs, so a caller can ask the host to originate the channel.
 * This file never enters the game. */
export function experiment(enabled){
  return {
    name:'room-test',enforce:'pre',
    transform(code,id) {
      if(!enabled||!id.endsWith('/src/online/transport.ts'))return
      const call=/this\.attach\(peer\.connect\(destination,\{serialization:'binary',reliable:true\}\),peer[^\n]*/
      if(!call.test(code))throw new Error('Guest connection has changed')
      const s=code.replace(call,
        "peer.connect(destination,{serialization:'binary',reliable:true,metadata:'trial'})")
        .replace('if(this.host&&peer===this.peer)this.attach(c,peer)',`
        if(peer===this.peer&&!this.host&&c.peer===destination)this.attach(c,peer)
        else if(this.host&&peer===this.peer&&c.metadata==='trial'){
          this.attach(peer.connect(c.peer,{serialization:'binary',reliable:true}),peer)
          c.close()
        }
        else if(this.host&&peer===this.peer)this.attach(c,peer)`)
      if(s===code)throw new Error('Unexpected source')
      return s
    },
  }
}
