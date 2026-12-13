import {readCode} from '../../src/online/invite'

export const DIRECT_LIMIT=65536
const maxBytes=48000
type Kind='offer'|'answer'
type Packet={kind:Kind,code:string,id:string,zipped:boolean,body:string}

// Catch copy errors before asking the browser to consume a one-time reply.
function check(text:string) {
  let n=2166136261
  for(let i=0;i<text.length;i++)n=Math.imul(n^text.charCodeAt(i),16777619)
  return (n>>>0).toString(36)
}

export function parse(input:string):Packet|undefined {
  if(typeof input!=='string'||input.length>DIRECT_LIMIT)return
  const clean=input.replace(/\s/g,'')
  const fragment=clean.indexOf('#direct=')
  const text=fragment<0?clean:clean.slice(fragment+8)
  const m=/^cr1\.(offer|answer)\.([A-Z2-9]{15})\.([a-f0-9]{32})\.([uz])([\w-]+)\.([a-z0-9]{1,7})$/.exec(text)
  if(!m||!readCode(m[2])||check(text.slice(0,text.lastIndexOf('.')))!==m[6])return
  return {kind:m[1] as Kind,code:m[2],id:m[3],zipped:m[4]==='z',body:m[5]}
}

export function readDirect(input:string) {
  const packet=parse(input)
  if(packet)return {kind:packet.kind,code:packet.code}
}

export function directInvitation(href:string,text:string,lang?:string) {
  const url=new URL(href)
  url.search=lang==='ru'?'?lang=ru':''
  url.hash='direct='+text
  return url.href
}

// Bound both the pasted text and the output of streaming decompression.
async function transform(bytes:Uint8Array<ArrayBuffer>,stream:CompressionStream|DecompressionStream) {
  const reader=new Blob([bytes]).stream().pipeThrough(stream).getReader()
  const out=new Uint8Array(maxBytes)
  let size=0
  try{
    for(;;){
      const {value,done}=await reader.read()
      if(done)return out.subarray(0,size)
      out.set(value,size)
      size+=value.length
    }
  }finally{await reader.cancel().catch(()=>{})}
}

export async function pack(kind:Kind,code:string,id:string,sdp:string,compress=true) {
  let bytes=new TextEncoder().encode(sdp),format='u'
  if(!bytes.length||bytes.length>maxBytes)throw Error()
  if(compress&&typeof CompressionStream!=='undefined'&&typeof DecompressionStream!=='undefined'){
    try{
      bytes=await transform(bytes,new CompressionStream('deflate'))
      format='z'
    }catch{ /* Raw text also works in older browsers. */ }
  }
  const body=btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')
  const text=['cr1',kind,code,id,format+body].join('.')
  return text+'.'+check(text)
}

export async function unpack(packet:Packet) {
  let bytes=Uint8Array.from(atob(packet.body.replace(/-/g,'+').replace(/_/g,'/')),ch=>ch.charCodeAt(0))
  if(packet.zipped)bytes=await transform(bytes,new DecompressionStream('deflate'))
  const text=new TextDecoder('utf-8',{fatal:true}).decode(bytes)
  const media=text.match(/^m=.*/gm)
  if(bytes.length>maxBytes||media?.length!==1||!media[0].startsWith('m=application '))throw Error()
  return text
}
