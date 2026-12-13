// Validate the recorded snapshots without a dev server or GPU.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const read=id=>JSON.parse(readFileSync(new URL(id+'.json',import.meta.url),'utf8'))
const noErrors=obj=>{assert.deepEqual(obj.issues,[]);assert.equal(obj.error,undefined)}
for(const name of ['short','long','swap','longSwap','stayKing','stayRook','post','n','b','r','pass']){
  const row=read(name)
  noErrors(row)
  const {opened,changed}=row.replay
  assert.equal(opened.clip,changed.clip)
  assert.notEqual(opened.language,changed.language)
  assert.equal(opened.cast.lead.id,row.move.piece.id)
  assert.deepEqual(opened.cast,changed.cast)
  assert.deepEqual(opened.places,changed.places)
  assert.ok(row.move.tracks.some(t=>t.chosen&&t.context==='running'))
}
const delivery=read('post')
assert.equal(delivery.move.captured.id,delivery.drop.piece.id)
assert.equal(delivery.drop.piece.id,delivery.dropReplay.opened.cast.lead.id)
for(const name of ['touch','black','black-right']){
  const obj=read(name)
  noErrors(obj)
  for(const trial of obj.runs??obj.trials){
    assert.equal(trial.open,true)
    assert.equal(trial.last??trial.state,name==='touch'?'h4':'h6')
  }
}
for(const row of Object.values(read('journeys'))){
  noErrors(row)
  assert.deepEqual(row.moves.map(m=>m.san),row.movesAfterSearch)
}
const library=read('library')
noErrors(library)
for(const q of ['underpromotion knight','bxa8=N','превращение пешки в коня'])assert.ok(library.queries[q].selected.includes('promote-n'))
for(const q of ['шведки','P@e5'])assert.ok(library.queries[q].selected.includes('drop-p'))
for(const q of ['O-O-O','шахматы фишера','Fischer Random'])assert.ok(library.queries[q].selected.includes('castle960'))
for(const k of ['excluded','bad','untranslated'])assert.deepEqual(library.lineAudit[k],[])
const posters=read('posters')
noErrors(posters)
for(const row of posters.rows)assert.equal(Number(row.at),row.mode==='reduced'?924:880)
const audio=read('audio')
noErrors(audio)
assert.equal(audio.clips.length,4)
for(const clip of audio.clips)assert.ok(clip.audio.launched&&clip.audio.rms>.001)
const room=read('source-room-all')
noErrors(room)
assert.equal(room.rows.length,108)
assert.ok(room.rows.every(r=>r.base.top>=0))
const concept=read('source')
noErrors(concept)
assert.deepEqual(concept.results.slice(0,5).map(row=>row.role),['n','q','r','b','n'])
assert.ok(concept.results.every(row=>row.photo))
for(const name of ['drop','longSwap','classicBlack','stillKing','stillRook','passant']){
  const runs=concept.results.filter(row=>row.name.startsWith(name))
  assert.equal(runs.length,3)
  for(const row of runs.slice(1)){
    assert.deepEqual(row.cast,runs[0].cast)
    assert.deepEqual(row.history,runs[0].history)
    for(const key of ['from','to','other','otherTo'])assert.equal(row.places[key],runs[0].places[key])
  }
}
console.log('Verified recorded game turns, cast, locale, touch controls, audio, posters, framing and retake trials, and '+library.lineAudit.tested+' special dialogue searches.')
