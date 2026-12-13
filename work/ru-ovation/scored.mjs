// Pair the gallery reels with the game's stereo mix. Match the exact
// frame times written by review.mjs, including its last still at t = 1.
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {catalogue,staging} from '../../src/library/catalogue.ts'
import {Hz} from '../foley/instruments.ts'
import {actionTime} from '../choreography/timing.ts'
import {answer,bow,catchAt,first,land,open,second,shutter,third,wings} from './index.ts'
import {scoreMove} from '../foley/score.ts'
import {levels,stereo} from '../ru-finale-foley/mix.ts'

const clip=catalogue().find(c=>c.id==='qxp-encore')
const folder=fileURLToPath(new URL('clips/',import.meta.url))
for(const [style,shot,seed] of [
  ['court','detailmovie',43],['modern','detailmovie',43],
  ['medieval','detailmovie',43],['festival','desktopquickmovie',44],
]){
  const path=folder+['final',style,shot,seed].join('-')+'.mp4'
  const frames=Number(execFileSync('ffprobe',['-v','error','-select_streams','v:0','-show_entries',
    'stream=nb_frames','-of','csv=p=0',path]))
  if(!(frames>1))throw Error('Missing movie frames')
  const ms=(frames-1)*1000/30
  const {spec}=staging(clip,seed)
  Object.assign(spec,{style,slow:!shot.includes('quick'),cameraSide:-1})
  const score=scoreMove(spec,ms)
  const reply=style==='modern'?[[shutter,'shutter']]:style==='medieval'?
    [[.633,'doubleDoor'],[open,'slamGate']]:[[catchAt,'crystals']]
  for(const [t,sound] of [[bow,'fringe'],[first,'loneClap'],[second,'balcony'],[third,'balcony'],
      [wings,'primaries'],...reply,[answer,'balcony'],[.766,'primaries'],[land,'fringe']]){
    if(!score.hits.some(hit=>hit.sound===sound&&Math.abs(actionTime(hit.at/score.seconds,spec.slow)-t)<.001))
      throw Error('Missing '+sound+' at '+t)
  }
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
  console.log(output,frames,'frames',peak.toFixed(4),'peak',rms.toFixed(4),'RMS')
}
