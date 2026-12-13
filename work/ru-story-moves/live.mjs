// Repeat the critic's line through 9...Bd7. Fix the script to the same
// three chapters, then let Session perform, caption and record every move.
import {withReel} from '../russian-comedy/preview.mjs'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'

const folder='work/ru-story-moves/screens'
mkdirSync(folder,{recursive:true})
await withReel('story-moves-live',async({p,engine,view,url,el,click,film,seek})=>{
  await view(390,844)
  await p.goto(url+'?lang=ru')
  await p.waitForFunction(()=>window.game?.time>50)
  const shot=async tag=>{
    await p.waitForTimeout(140)
    await p.screenshot({path:folder+'/'+engine+'-'+tag+'.png'})
  }
  await p.evaluate(async()=>{
    const {jumps}=await import('/work/move-trail/fixture.ts')
    const {gestureCue}=await import('/work/choreography/motion.ts')
    const {match,options}=jumps()
    Object.defineProperty(game,'paused',{configurable:true,get:()=>true})
    game.begin({...options,sound:false})
    game.openingAt=0
    const show=game.main
    const names=group=>{
      const objects=[]
      group?.traverseVisible(o=>{if(o.name)objects.push(o.name)})
      return objects
    }
    let i=-1,motion,landed
    game.director.afterMove=()=>match.turns[i].scene??null
    window.drive={
      advance(t){
        game.time=t
        show.tick(t)
        game.voice.tick(t)
      },
      next(){
        const turn=match.turns[++i]
        if(i>0)this.advance(landed+(i===17?1051:7200))
        game.perform(0,turn.result.move,turn.seed)
        motion=show.motion
        if(!motion)throw Error('No move at '+i)
        landed=motion.start+motion.duration
        return [turn.result.san,motion.spec.variant,game.match.turns.length]
      },
      pose(mark){
        this.advance(motion.start+motion.duration*gestureCue(motion.spec.seed,mark))
        return names(show.stage.props.root)
      },
      land(){
        this.advance(landed+1)
        return game.match.turns[i].remarks?.[0]?.text
      },
      solo(){
        const part=show.solo
        this.advance(part.start+.316*(part.end-part.start))
        return names(show.props.root)
      },
    }
  })
  for(let i=0;i<18;i++){
    const [san,v,count]=await p.evaluate(()=>window.drive.next())
    assert.equal(count,i+1)
    const part=[2,6,16].indexOf(i)
    if(part>=0){
      assert.equal(san,'Nf3')
      assert.equal(v,14)
      const props=await p.evaluate(()=>window.drive.pose(.428))
      assert.ok(props.includes('Skipping rope'),JSON.stringify(props))
      await shot('jump-'+part)
      const top=await p.evaluate(()=>window.drive.pose(.642))
      assert.ok(top.includes('Left toggle'))
      if(i===16)await shot('overhead')
    }
    const line=await p.evaluate(()=>window.drive.land())
    if(part>=0){
      assert.ok(line)
      const names=await p.evaluate(()=>window.drive.solo())
      assert.ok(names.includes('Skipping rope')&&names.includes('Elastic return'))
      await shot('talk-'+part)
      console.log(engine,i+1,san,line)
    }
  }
  await p.evaluate(()=>{delete game.paused})
  await click('#last')
  await film('prev')
  assert.match(await el('#billing').textContent(),/9\. Nf3/)
  assert.equal(await el('#cinema').getAttribute('data-clip-id'),'n14')
  await seek(.43)
  await shot('replay')
  await film('serial')
  assert.equal(await el('#cinema').getAttribute('data-clip-id'),'s-elastic')
  await shot('story')
  console.log(engine,'9...Bd7 → 9.Nf3 → В резиночки')
})
