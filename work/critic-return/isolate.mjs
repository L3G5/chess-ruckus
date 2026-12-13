// Vite-only experiment. Changes the host's transport module in memory.
// The original signaling endpoint, options, peers and room remain intact.
export function isolated(){
  return {
    name:'isolated-transport',enforce:'pre',
    transform(code,id) {
      if(!id.endsWith('/src/online/transport.ts'))return
      if(code.includes('private hostFrame?:Frame'))return code // integrated in the game
      let s=code
      function replace(old,fresh){
        if(!s.includes(old))throw Error('Unexpected source: '+old)
        s=s.replace(old,fresh)
      }
      replace('private peer?:Peer',`private peer?:Peer
  private hostFrame?:Awaited<ReturnType<typeof import('../../work/critic-return/isolated').load>>`)
      replace("const {Peer}=await import('peerjs')",`const frame=this.host?await import('../../work/critic-return/isolated').then(m=>m.load()).catch(()=>undefined):undefined
      if(this.closed||this.epoch!==current){frame?.dispose();return}
      this.hostFrame=frame
      const {Peer}=frame?.peer??await import('peerjs')`)
      replace('peer?.destroy()',`peer?.destroy()
    this.hostFrame?.dispose()
    this.hostFrame=undefined`)
      replace('c.send(data)','c.send(this.hostFrame?this.hostFrame.clone(data):data)')
      return s
    }
  }
}
