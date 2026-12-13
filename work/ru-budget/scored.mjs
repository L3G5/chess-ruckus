// Pair the gallery reels with the game's stereo mix. Match the exact
// frame times written by review.mjs, including its last still at t = 1.
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {catalogue,staging} from '../../src/library/catalogue.ts'
import {Hz} from '../foley/instruments.ts'
import {actionTime} from '../choreography/timing.ts'
import {caught,cue,flounce,land,open,rest,setDown,slam,snatch,strike,toss} from './marks.ts'
import {scoreMove} from '../foley/score.ts'
import {levels,stereo} from '../ru-finale-foley/mix.ts'

const clip=catalogue().find(c=>c.id==='kxq-encore')
const folder=fileURLToPath(new URL('clips/',import.meta.url))
for(const [style,shot,seed] of [['court','detailmovie',43],['medieval','detailmovie',43],['modern','detailmovie',43],['festival','desktopquickmovie',44]]){
  const path=folder+['final',style,shot,seed].join('-')+'.mp4'
  const frames=Number(execFileSync('ffprobe',['-v','error','-select_streams','v:0','-show_entries',
    'stream=nb_frames','-of','csv=p=0',path]))
  if(!(frames>1))throw Error('Missing movie frames')
  const ms=(frames-1)*1000/30
  const {spec}=staging(clip,seed)
  Object.assign(spec,{style,slow:!shot.includes('quick'),cameraSide:-1})
  const score=scoreMove(spec,ms)
  const accents=[['deskFeet',setDown],['latch',open],['royalCopper',toss],['glove',cue],
    ['concertKey',strike],['purseString',snatch],['royalCopper',caught],['fallboard',slam],
    ['fringe',flounce],['wood',land],['sleepyPurr',rest]].map(([sound,t])=>{
    const hit=score.hits.find(hit=>hit.sound===sound&&Math.abs(actionTime(hit.at/score.seconds,spec.slow)-t)<.001)
    if(!hit)throw Error('Missing '+sound+' at '+t)
    return Math.round(hit.at*Hz)
  })
  const key=score.hits.find(h=>h.sound==='concertKey')
  if(key?.sustain?.until!=='fallboard')throw Error('Key release')
  const pair=stereo(score,0)
  const {peak,rms}=levels(pair,ms)
  if(!(peak<.75&&rms>.005))throw Error('Unexpected audio level')
  const pcm=new Float32Array(2*pair[0].length)
  for(let i=0;i<pair[0].length;i++){
    pcm[2*i]=pair[0][i]
    pcm[2*i+1]=pair[1][i]
  }
  const output=folder+'scored-'+style+'.mp4'
  execFileSync('ffmpeg',['-y','-loglevel','error','-i',path,'-f','f32le','-ar',String(Hz),
    '-ac','2','-i','-','-c:v','copy','-c:a','aac','-b:a','128k','-movflags','+faststart',output],
    {input:Buffer.from(pcm.buffer)})
  // Match the first 70 ms of each sound after encoding. AAC priming
  // left in the file could shift all the accents by a frame or more.
  const data=execFileSync('ffmpeg',['-nostdin','-loglevel','error','-i',output,'-vn',
    '-f','f32le','-ac','2','-ar',String(Hz),'-'])
  const decoded=new Float32Array(data.buffer,data.byteOffset,data.byteLength/4)
  const matches=accents.map(start=>{
    let aa=0,ab=0,bb=0
    for(let i=start*2;i<(start+.07*Hz)*2;i++){
      aa+=pcm[i]**2
      ab+=pcm[i]*decoded[i]
      bb+=decoded[i]**2
    }
    const corr=ab/Math.sqrt(aa*bb)
    if(!(corr>.85))throw Error('Audio out of sync at sample '+start)
    return corr.toFixed(4)
  })
  console.log(output,frames,'frames',peak.toFixed(4),'peak',rms.toFixed(4),'RMS',matches,'decoded correlations')
}
