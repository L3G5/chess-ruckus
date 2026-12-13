import {royals} from './royals.ts'
import {encores} from '../encore/index.ts'
import {translations} from '../../src/i18n/index.ts'
import {availableClips,scriptsFor} from '../../src/library/catalogue.ts'
import {defaults} from '../../src/game/options.ts'
import assert from 'node:assert/strict'
const casts={court:1,festival:1,medieval:2,modern:3}
let installed=0
for(const [key,page] of Object.entries(royals)){
  const [a,b]=key
  console.log(key,encores[a][b][0])
  for(const [i,[first,ru1,en1,ru2,en2]] of page.entries()){
    const lead=key[first].toUpperCase(),answer=key[1-first].toUpperCase()
    console.log([i,lead,ru1,answer,ru2,en1,en2].join('\t'))
  }
  for(const [style,index] of Object.entries(casts)){
    const opts={...defaults(),style,language:false,cheeky:false,antics:true}
    const clip=availableClips(opts).find(c=>c.id===a+'x'+b+'-encore')
    assert.ok(clip)
    assert.equal(clip.name,encores[a][b][0])
    const scripts=scriptsFor(clip,opts)
    for(const [i,[lead,ru1,en1,ru2,en2]] of page.entries()){
      const matches=scripts.filter(s=>s.line===en1||s.reply===en2)
      if(i&&i!==index)assert.equal(matches.length,0)
      else{
        assert.equal(matches.length,1,key+' '+style+' '+i)
        assert.equal(matches[0].lead,lead?'other':'actor')
        assert.equal(matches[0].line,en1)
        assert.equal(matches[0].reply,en2)
        assert.equal(translations[en1],ru1)
        assert.equal(translations[en2],ru2)
        installed++
      }
    }
  }
}
assert.equal(installed,80)
console.log('Verified',installed,'of 80 possible integrated readings')
