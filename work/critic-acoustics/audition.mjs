// Optional rehearsal. TSX_DISABLE_CACHE=1 node --import tsx work/critic-acoustics/audition.mjs
// Only this script calls audition(). The game and all production scores stay unchanged.
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {Foley} from '../foley/index.ts'
import {scoreMove} from '../foley/score.ts'
import {Hz} from '../foley/instruments.ts'
import {stereo,levels} from '../ru-finale-foley/mix.ts'
import {random,wave} from '../choreography/motion.ts'
import {moveVariant,moveDuration} from '../choreography/index.ts'
import {availableClips,staging} from '../../src/library/catalogue.ts'
import {defaults} from '../../src/game/options.ts'
import assert from 'node:assert/strict'
const out=resolve('work/critic-acoustics/.cache')
mkdirSync(out,{recursive:true})
const f=new Foley()
f.context={}
f.play=s=>f.result=s
// Keep the original rehearsal runnable on the worktree predating these sounds.
// Once the actor has the proposed props, measure the game unaltered.
const integrated=scoreMove({role:'b',variant:1,seed:42,distance:2},1680).hits.some(h=>h.sound==='ratchet')
console.log(integrated?'Current game, original rehearsal disabled':'Current game and rehearsal')
// Same gentle timing variation as the empty-handed move and held prop.
// Iterate backwards. The derivative of the correction is at most .145.
function onGesture(seed,mark){
  let t=mark
  const drift=.023*(random(seed,2)*2-1)
  for(let k=0;k<7;k++) t=mark-drift*wave(t)
  return t
}
// Rehearse a few variants which sounded the same when pressing T.
function audition(spec,ms,comedy=true){
  const score=scoreMove(spec,ms,comedy)
  if(integrated||!comedy||spec.captured||spec.special||spec.reduced||ms<=210)return score
  const key=spec.role+moveVariant(spec)
  const aim=(h,mark,attack)=>{
    if(!h)return
    h.at=score.seconds*onGesture(spec.seed,mark)
    if(attack)h.attack=attack/h.rate
  }
  function note(sound,mark,gain,rate,attack=0,pan=0){
    score.add(sound,onGesture(spec.seed,mark),gain,rate,pan)
    if(attack)aim(score.hits.at(-1),mark,attack)
  }
  const find=(sound,i=0)=>score.hits.filter(h=>h.sound===sound)[i]
  switch(key){
    // The envelope swings out. The manager's sheet almost escapes the bag.
    case 'p1':note('paper',.284,.135,1.08,.092);break
    case 'p3':note('paper',.604,.127,1.47,.092);note('knock',.742,.096,1.53);break
    // A light swish as the walking stick spins. Leave the final stumble dry.
    case 'p10':note('glove',.464,.144,1.38,.115);break
    // To test the timing of the existing hits without changing their pitch.
    case 'n6':aim(find('hic'),.312,.065);aim(find('hic',1),.631,.065);break
    case 'n10':aim(find('cork'),.243);aim(find('glove'),.538,.115);break
    // The finger sticks halfway across the lips, then finds the last teeth.
    case 'b1':note('reel',.226,.115,1.44);note('ratchet',.437,.101,1.51);break
    // A snap from the flag on the third hoist. The finger points before the accusation.
    case 'b9':note('paper',.677,.149,1.55,.092);break
    case 'b10':aim(find('whisper'),.431,.063);break
    // First the glass, then a tiny bubble moving inside the spirit level.
    case 'r10':note('bubble',.428,.078,1.18);break
    // The clasp catches just as the fan snaps shut.
    case 'q6':note('shutter',.674,.121,1.31,.012);break
    // Disguise cracks, crown rattles, or both gloves rush up in front.
    case 'k4':note('glass',.513,.088,1.37);break
    case 'k6':note('glass',.412,.093,.917);break
    case 'k10':note('glove',.211,.136,.86,.115);break
  }
  return score
}
const moves=availableClips(defaults()).filter(c=>c.group==='moves')
const second=process.argv.includes('--second')
const selected=second?['n1','n2','n3','n5','n7','b2','b11','r0','r6','r11','q1','q4','q5','q9','q10']:
  ['p1','p3','p10','p11','b0','b9','b1','b5','b10','r10','q6','k4','k6','k10','n6','n10']
const sorted=(arr)=>arr.sort((a,b)=>a.at-b.at)
function duplicates(arr){
  const all=new Map()
  for(const [id,hits] of arr){
    const key=JSON.stringify(sorted(hits))
    if(!all.has(key))all.set(key,[])
    all.get(key).push(id)
  }
  return [...all.values()].filter(list=>list.length>1)
}
const rateDb=n=>+(20*Math.log10(n)).toFixed(1)
let max=0,before=0,after=0,total=0
const changes=[]
const audio=[]
const tape=[]
for(let seed=42;seed<58;seed++){
  const original=[],proposed=[]
  for(const clip of moves){
    const {spec}=staging(clip,seed)
    const ms=Math.max(1680,Math.round(moveDuration(spec)*2.18))
    const old=scoreMove(spec,ms)
    const cut=audition(spec,ms)
    original.push([clip.id,old.hits])
    proposed.push([clip.id,cut.hits])
    if(!selected.includes(clip.id))continue
    const plain=audition(spec,ms,false)
    assert.deepEqual(plain,scoreMove(spec,ms,false))
    if(integrated){
      const physical={p1:'paper',p3:'paper',p10:'glove',b1:'ratchet',b9:'paper',r10:'bubble',q6:'shutter',k4:'glass',k6:'glass',k10:'glove'}[clip.id]
      if(physical){
        assert.ok(cut.hits.some(h=>h.sound===physical),clip.id)
        assert.ok(!plain.hits.some(h=>h.sound===physical),clip.id)
      }
    }
    for(const [duration,rate] of [[ms,1],[ms,1.5],[moveDuration(spec)*.55,1]]){
      const s=audition(spec,duration)
      f.preview(s,spec.role,duration,seed,0,rate)
      const pcm=stereo(f.result,0)
      const {peak,rms}=levels(pcm,duration/rate)
      max=Math.max(max,peak)
      assert.ok(Number.isFinite(peak)&&peak<.44)
      if(seed===42&&duration===ms&&rate===1){
        changes.push({id:clip.id,oldDb:rateDb(levels(stereo(old,0),ms).rms),newDb:rateDb(rms),peak:rateDb(peak)})
        const [l,r]=pcm
        const data=Buffer.alloc((Math.max(l.length,Math.round(Hz*ms/1000))+Math.round(.17*Hz))*4)
        for(let i=0;i<l.length;i++){
          data.writeInt16LE(Math.round(l[i]*32767),i*4)
          data.writeInt16LE(Math.round(r[i]*32767),i*4+2)
        }
        tape.push([clip.id,+total.toFixed(2)])
        audio.push(data)
        total+=data.length/4/Hz
      }
    }
  }
  before+=duplicates(original).length
  after+=duplicates(proposed).length
  if(seed===42)console.log(integrated?{current:duplicates(original)}:{previous:duplicates(original),proposal:duplicates(proposed)})
}
console.log('Exact duplicate score clusters across takes 42-57',integrated?{current:before,maxPeakDb:rateDb(max)}:{before,after,maxPeakDb:rateDb(max)})
console.table(changes)
console.log(tape)
writeFileSync(out+(second?'/second':'/audition')+'.s16',Buffer.concat(audio))
