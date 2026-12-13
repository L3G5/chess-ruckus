import assert from 'node:assert/strict'
import {defaults} from '../../src/game/options.ts'
import {translations,ru} from '../../src/i18n/index.ts'
import {availableClips,scriptsFor,linesFor} from '../../src/library/catalogue.ts'
import {findClips} from '../../src/library/find.ts'
import {dialogue,registerLines} from '../russian-comedy/dialogue.ts'
import {encoreScripts} from '../encore-writing/index.ts'
import {pawns} from './pawns.ts'

// For rehearsal before registration, add each missing row in this process only.
// The word index and speaker order still go through the game's own functions.
let lookups=0,performances=0,added=0
for(const [style,index] of Object.entries({court:1,festival:1,medieval:2,modern:3})){
  const options={...defaults(),style}
  const clips=availableClips(options)
  for(const [id,page] of Object.entries(pawns)){
    const clip=clips.find(c=>c.id===id[0]+'x'+id[1]+'-encore')
    assert.ok(clip)
    const pool=encoreScripts[id[0]][id[1]]
    const count=pool.length
    try{
      for(const row of [page[0],page[index]]){
        const script=dialogue(row)
        if(!scriptsFor(clip,options).some(s=>s.line===script.line)){
          pool.push(script)
          registerLines(translations,[row])
          added++
        }
      }
      for(const language of [false,true])for(const cheeky of [false,true]){
        const settings={...options,language,cheeky}
        const choices=scriptsFor(clip,settings)
        for(const [lead,a,b,c,d] of [page[0],page[index]]){
          const slot=choices.findIndex(s=>s.line===b)
          assert.notEqual(slot,-1)
          const voices=linesFor(clip,settings,slot)
          assert.deepEqual(voices.map(x=>x.partner),[!!lead,!lead])
          assert.deepEqual(voices.map(x=>x.text),[b,d])
          assert.deepEqual(voices.map(x=>ru(x.text)),[a,c])
          performances++
          for(const q of [a,b,c,d]){
            const [m]=findClips(clips,q,settings)
            assert.equal(m?.clip.id,clip.id,q)
            assert.equal(m?.line,slot,q)
            lookups++
          }
        }
      }
    }finally{
      pool.length=count
    }
  }
}
console.log(JSON.stringify({lookups,performances,rowsAddedForRehearsal:added}))
