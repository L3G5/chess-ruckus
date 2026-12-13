import test from 'node:test'
import assert from 'node:assert/strict'
import {street} from '../ru-street'
import {streetScene,streetPoster,reading} from './street'
import {defaults} from '../../src/game/options'
import {ru} from '../../src/i18n'
import {availableClips,alternatives,linesFor,scriptsFor} from '../../src/library/catalogue'
import {previewLink,readScreening} from '../../src/library/links'
import {findClips} from '../../src/library/find'
import {nextGag,playedGag} from '../../src/game/reactions'
import type {Turn} from '../../src/game/match'
import {fromFen,play} from '../chess'
import {Director} from '../writers-room'

const options=defaults()
const clips=availableClips(options)
for(const kind of ['slap','mock'] as const){
  const pawn=kind==='slap'
  const before=fromFen(pawn?'4k3/8/8/3p4/8/8/4P3/4K3 w - - 0 1':'4k3/8/8/8/8/8/4P3/3QK3 w - - 0 1')
  const result=play(before,pawn?{from:12,to:28}:{from:3,to:11})
  test(kind+' finds seven new duets in both languages, with the live speakers on every take',()=>{
    for(const [i,scene] of street[kind].entries()){
      const clip=clips.find(c=>c.id===kind+'-'+scene.id)!
      assert.equal(streetScene(clip.react,clip.gag),scene)
      assert.equal(streetScene(clip.answer,clip.gag),scene)
      assert.equal(ru(clip.name),scene.title[0])
      assert.equal(alternatives(clip,clips).length,10)
      assert.ok(streetPoster[scene.id]>.1&&streetPoster[scene.id]<.9)
      assert.equal(scriptsFor(clip,options).length,3)
      for(const name of scene.title)assert.ok(findClips(clips,name,options).some(r=>r.clip===clip),name)
      for(const [k,[first,ru1,en1,ru2,en2]] of scene.lines.entries()){
        const values=[...Array(pawn?4:3).fill(0),(k+.12)/3]
        const dir=new Director(before,()=>values.shift()!)
        const take=dir.afterMove(before,result,1,options,{draw:g=>nextGag([],g,43+i)})!
        const stunt=take.stunt!
        assert.equal(playedGag(stunt),clip.id)
        assert.equal(take.lines.length,2)
        assert.deepEqual(take.lines.map(l=>l.text),[en1,en2])
        assert.deepEqual(take.lines.map(l=>ru(l.text)),[ru1,ru2])
        assert.deepEqual(take.lines.map(l=>l.speaker.id),first?[stunt.target.id,stunt.actor.id]:[stunt.actor.id,stunt.target.id])
        assert.deepEqual(linesFor(clip,options,k).map(l=>l.text),[en1,en2])
        assert.equal(reading(scene,take.lines[0].text),k)
        const link=previewLink('https://example.org/',clip,options.style,43+i,k)!
        assert.deepEqual(readScreening(link),{id:clip.id,style:'court',seed:43+i,line:k})
      }
    }
  })
  test(kind+' keeps ten acts in circulation through a mixed history and replacement moves',()=>{
    const history:Turn[]=[]
    const different=clips.filter(c=>c.react===kind)
    const other=clips.filter(c=>c.react===(pawn?'mock':'slap'))
    const players={actor:before.board[12]!,target:before.board[pawn?35:3]!}
    const draw=(seed:number)=>playedGag({...players,kind,variant:nextGag(history,kind,seed)})
    for(let block=0;block<25;block++){
      const dealt=new Set()
      for(let i=0;i<10;i++){
        const seed=Math.imul(block*10+i+1,2654435761)>>>0
        const reaction=draw(seed)
        assert.ok(different.some(clip=>clip.id===reaction))
        if(!i)assert.notEqual(reaction,history.at(-1)?.reaction)
        assert.ok(!dealt.has(reaction))
        dealt.add(reaction)
        const filler={seed:12,board:0 as const,before,result,positions:[result.position],reaction:other[i].id as Turn['reaction']}
        history.push(filler)
        assert.equal(draw(seed),reaction)
        history.push({...filler,seed,reaction})
      }
    }
    const past=history.pop()!
    assert.equal(draw(past.seed),past.reaction)
  })
}

test('the yard follows the physical comedy switch and keeps the rude gesture private',()=>{
  assert.equal(availableClips({...options,antics:false,cheeky:true}).filter(c=>c.gag||c.react==='rude').length,0)
  assert.equal(availableClips({...options,cheeky:true}).filter(c=>c.react==='rude').length,1)
  for(const item of ['У меня тут репутация','I have a reputation']){
    const hits=findClips(clips,item,options)
    assert.ok(hits.some(hit=>hit.clip.id==='slap-ladushki'&&hit.line===2))
    assert.deepEqual(findClips(clips,item,{...options,frequency:'off'}),[])
  }
})
