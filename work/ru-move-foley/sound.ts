export type Noise=()=>number
export type Instrument=(hz:number,noise:Noise,band:(x:Float32Array,f:number,width:number)=>Float32Array)=>Float32Array
export const tau=Math.PI*2
export const windowed=(t:number,peak:number,radius:number)=>Math.max(0,1-Math.abs(t-peak)/radius)
export const air=(hz:number,ms:number,noise:Noise)=>new Float32Array(Math.round(ms*hz/1000)).map(noise)

/** One knock on a metal shell. Striking above the lip excites a second,
 * slightly detuned mode in the thin parts. */
export function clang(hz:number,noise:Noise,ms:number,modes:number[][],impact:number){
  const out=air(hz,ms,noise)
  const tuning=1+.012*noise()
  for(let i=0;i<out.length;i++){
    const t=i/hz
    out[i]*=impact*Math.exp(-300*t)
    for(const [tone,amplitude,decay] of modes){
      out[i]+=amplitude*Math.sin(tuning*tau*tone*t)*Math.exp(-t/decay)
    }
  }
  return out
}
