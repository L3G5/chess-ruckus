import assert from 'node:assert/strict'
import {first} from '../ru-pair-lines/first.ts'
import {six} from './six.ts'

for(const [key,page] of Object.entries(six))assert.equal(first[key],page)
const {defaults}=await import('../../src/game/options.ts')
const {ru}=await import('../../src/i18n/index.ts')
const {availableClips,firstReading,linesFor,scriptsFor}=await import('../../src/library/catalogue.ts')
const {findClips}=await import('../../src/library/find.ts')
const {previewLink,readScreening}=await import('../../src/library/links.ts')
const {cleanLine}=await import('../../src/library/find.ts')
let queries=0
let screenings=0
for(const style of ['court','festival','medieval','modern']){
  const plain={...defaults(),style}
  const cast=style==='modern'?5:style==='medieval'?4:3
  for(const language of [true,false])for(const cheeky of [true,false]){
    const opts={...plain,language,cheeky}
    const clips=availableClips(opts)
    for(const [key,page] of Object.entries(six)){
      const clip=clips.find(c=>c.id===key[0]+'x'+key[1])
      const pool=scriptsFor(clip,opts)
      for(const [offset,index] of [0,cast,1,2].entries()){
        const [starter,a,b,c,d]=page[index]
        const row=firstReading(clip,opts,42+offset)
        assert.equal(row,pool.length-4+offset)
        const reading=linesFor(clip,opts,row)
        assert.deepEqual(reading.map(l=>l.partner),[!!starter,!starter])
        assert.deepEqual(reading.map(l=>l.text),[b,d])
        assert.deepEqual(reading.map(l=>ru(l.text)),[a,c])
        const line=cleanLine(clip,opts,row,42+offset)
        const link=previewLink('https://example.invalid/',clip,style,42+offset,line)
        assert.equal(readScreening(link).line,line)
        assert.deepEqual(linesFor(clip,plain,line),reading)
        screenings++
        for(const text of [a,b,c,d]){
          const [hit]=findClips(clips,text,opts)
          assert.equal(hit?.clip.id,clip.id,text)
          assert.equal(hit.line,row,text)
          assert.equal(findClips([clip],text,{...opts,frequency:'off'})[0]?.line,undefined)
          queries++
        }
      }
    }
  }
}
console.log({screenings,queries})
