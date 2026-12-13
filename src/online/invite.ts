const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const pattern=/^[A-HJ-NP-Z2-9]{15}$/

export function newCode() {
  const bits=crypto.getRandomValues(new Uint8Array(15))
  return Array.from(bits,n=>alphabet[n%32]).join('')
}

export function token() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('')
}

export const pretty=(code:string)=>code.match(/.{1,5}/g)?.join('-')??''

export function readCode(input:string) {
  const hash=input.indexOf('#')
  if(hash>=0)input=new URLSearchParams(input.slice(hash+1)).get('room')??''
  const code=input.trim().toUpperCase().replace(/[\s-]/g,'')
  return pattern.test(code)?code:undefined
}

export function invitation(href:string,code:string,lang?:string) {
  const url=new URL(href)
  url.search=lang==='ru'?'?lang=ru':''
  url.hash='room='+pretty(code)
  return url.href
}

export function roomMemory(code:string,kind:'host'|'guest'|'wifiHost'|'wifiGuest',value?:string|null){
  const key='ruckus:'+kind+':'+code
  try {
    if(value===null)sessionStorage.removeItem(key)
    else if(value!==undefined)sessionStorage.setItem(key,value)
    else return sessionStorage.getItem(key)
  } catch { /* A private tab can still play without refresh recovery. */ }
}
