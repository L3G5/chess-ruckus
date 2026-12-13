// Sparse, legal positions give each character three clean entrances and
// a full ending. Use the normal director and fix only its random draw.
import {withReel} from '../russian-comedy/preview.mjs'
import {storyMoves} from './index.ts'
import {dialogue} from '../russian-comedy/serials.ts'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'

const folder='work/ru-story-moves/screens'
mkdirSync(folder,{recursive:true})
const role=process.env.ROLE??'p'
const styles=['modern','medieval','court']
await withReel('chapters',async({p,engine,view,url,el,click,film,seek})=>{
  p.setDefaultTimeout(48000)
  await view(390,844)
  const shot=async tag=>{
    if(process.env.NO_SHOTS)return
    await p.waitForTimeout(150)
    await p.screenshot({path:folder+'/'+engine+'-'+tag+'.png'})
  }
  for(const [i,[id]] of storyMoves[role].entries()){
    await p.goto(url+'?lang=ru')
    await p.waitForFunction(()=>window.game?.time>50)
    const clip=role+(12+i)
    await p.evaluate(async({id,style})=>{
      const {rehearsal}=await import('/work/russian-comedy/serial-positions.ts')
      const {gestureCue}=await import('/work/choreography/motion.ts')
      const {options,start,moves,seeds}=rehearsal(id,'move')
      Object.defineProperty(game,'paused',{configurable:true,get:()=>true})
      game.begin({...options,style,zoomMoves:true,sound:false},new Map(),[start])
      game.openingAt=0
      game.director.random=()=>0
      const show=game.main
      const advance=t=>{
        game.time=t
        show.tick(t)
        game.voice.tick(t)
      }
      let motion
      window.innings={
        next(i){
          if(i){
            advance(game.time+5650)
            advance(game.time+5650)
          }
          game.perform(0,moves[i],seeds[i])
          motion=show.motion
          return motion.spec.variant
        },
        pose(t){
          advance(motion.start+gestureCue(motion.spec.seed,t)*motion.duration)
          const names=[]
          show.stage.props.root.traverseVisible(o=>{if(o.name)names.push(o.name)})
          return names
        },
        line(){
          advance(motion.start+motion.duration+1)
          const {scene,remarks}=game.match.turns.at(-1)
          const solo=show.solo
          if(solo)advance(solo.start+.45*(solo.end-solo.start))
          return [scene?.serial?.id,remarks?.[0]?.text,!!solo]
        },
      }
    },{id,style:styles[i]})
    for(let n=0;n<5;n++){
      const v=await p.evaluate(n=>window.innings.next(n),n)
      if(n%2===0){
        assert.equal(v,12+i,id+' '+n)
        const names=await p.evaluate(()=>window.innings.pose(.55))
        assert.ok(names.length,id+' prop')
        const objects={p:['Steam iron','Packet of salt','Pigeon'],b:['Wallpaper','Teacup','Circus hoop'],r:['Beware of dog','Parcel post','Painted door'],q:['Chain of hearts','Masquerade','Swoon kit'],k:['Parrot school','Coat of arms','Royal audience']}
        if(objects[role])assert.ok(names.includes(objects[role][i]),JSON.stringify(names))
        if(n===4)await shot(id+'-in-flight')
      }
      const line=await p.evaluate(()=>window.innings.line())
      if(n%2===0){
        const [ru,en]=dialogue(id,['setup','middle','move'][n/2])
        assert.deepEqual(line,[id,en,true])
        assert.ok((await el('#bubble').innerText()).includes(ru),id+' '+ru)
        if(n===4)await shot(id+'-finish')
      }
    }
    await p.evaluate(()=>{delete game.paused})
    await click('#last')
    assert.equal(await el('#cinema').getAttribute('data-clip-id'),clip)
    await seek(.53)
    await shot(id+'-replay')
    await film('serial')
    assert.equal(await el('#cinema').getAttribute('data-clip-id'),'s-'+id)
    await shot(id+'-story')
    console.log(engine,clip,'3 moves, 3 spoken chapters, matching replay and full story',id)
  }
})
