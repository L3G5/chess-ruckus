// TSX_DISABLE_CACHE=1 node --import tsx work/critic-acoustics/knight.mjs
import {Foley} from '../foley/index.ts'
import {Hz} from '../foley/instruments.ts'
import {stereo} from '../ru-finale-foley/mix.ts'
import {sampleMove,moveDuration} from '../choreography/index.ts'
import {StageProps} from '../props/index.ts'
import {Puppet} from '../../src/art/puppet.ts'
import {player} from '../ru-acting/cast.ts'
import {mockCanvas} from '../ru-serial-acting/rehearse.ts'
import {Vector3} from 'three'
const f=new Foley()
f.context={}
let scheduled
f.play=s=>scheduled=s
mockCanvas()
const piece=new Puppet(player('n',true,false))
const props=new StageProps()
function peak(h){
  if(!h)return 'silent'
  const channels=stereo({hits:[h]},0)
  let max=0,peak=0
  for(const ch of channels)for(const [i,s] of ch.entries())if(Math.abs(s)>max){max=Math.abs(s);peak=i/Hz}
  return peak
}
function frame(spec,t){
  const pose=sampleMove(spec,t)
  piece.root.position.set(spec.distance*pose.advance,pose.lift,pose.side)
  piece.pose(pose,0,.348,Math.PI/2)
  piece.root.updateMatrixWorld(true)
  props.update(spec,t,piece,pose,'festival')
  const cue=props.root.getObjectByName('Chasing the cork')
  const [glass,cork]=cue.children
  const neck=new Vector3(0,.351*glass.scale.y,0).applyQuaternion(glass.quaternion).add(glass.position)
  return {distance:cork.position.distanceTo(neck),reach:props.live.mover.cue.palm(-1,.069,.121).distanceTo(cork.position)}
}
const distance=Math.sqrt(5)
try{
  const rows=[]
  for(const seed of [42,43,44,45,46,47,48,49]){
    const chase={role:'n',variant:10,distance,seed}
    const hic={role:'n',variant:6,distance,seed}
    const duration=spec=>Math.max(1680,Math.round(moveDuration(spec)*2.18))
    const timings={}
    let nearest=Infinity,blink1=-1,blink2=-1
    for(let i=100;i<750;i++){
      const t=i/1000
      if(t<.58){
        const {distance,reach}=frame(chase,t)
        if(distance>.001)timings.release??=t
        if(t>.41&&reach<nearest){nearest=reach;timings.glove=t}
      }
      const b=sampleMove(hic,t).blink
      if(t<.45&&b>blink1){blink1=b;timings.hic1=t}
      if(t>.49&&b>blink2){blink2=b;timings.hic2=t}
    }
    for(const rate of [1,.25]){
      const row={seed,rate}
      for(const [spec,pairs] of [[chase,[['release','cork'],['glove','glove']]],[hic,[['hic1','hic'],['hic2','hic']]]]){
        const ms=duration(spec)
        f.preview(spec,'n',ms,seed,0,rate)
        for(const [what,sound] of pairs){
          const h=scheduled.hits.filter(h=>h.sound===sound)[what==='hic2'?1:0]
          row[what]=Math.round(1000*peak(h)-timings[what]*ms/rate)
        }
      }
      rows.push(row)
    }
  }
  console.log('Measured sound peak minus pose or prop time (ms). Negative is early.')
  console.table(rows)
}finally{piece.dispose();props.dispose()}
