// Only legal starting boards and the Director's random draws are fixed. By
// default all animations, jobs, captions, and player controls are live.
export async function install(page,freeze=false){
  await page.evaluate(async (freeze)=>{
    const {choices,situation}=await import('/work/russian-comedy/positions.ts')
    const {squareName}=await import('/work/chess/index.ts')
    const {liveBits}=await import('/work/ru-live/index.ts')
    const {t}=await import('/src/i18n/index.ts')
    window.fixtures={choices,situation,squareName,liveBits,t}
    const rolls={}
    if(freeze){
      const play=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(game),'paused').get
      Object.defineProperty(game,'paused',{configurable:true,get(){return window.frozen||play.call(this)}})
      window.frozen=true
    }
    window.jump=(delta)=>{
      game.time+=delta
      game.main.tick(game.time)
      game.partner?.tick(game.time)
      game.voice.tick(game.time)
      game.main.tick(game.time)
    }
    window.scene=(key,row,options={},play=true)=>{
      if(game.menu.open)game.menu.close()
      const {o,initial,match,move}=situation(key)
      const draws=[...(rolls[key]??=choices(key)).get(row).draws]
      const settings={...o,zoomAntics:true,speed:'normal',...options}
      Object.assign(match.options,settings)
      game.begin(settings,new Map(),initial)
      game.match=match
      game.apply(settings,new Map(),true)
      game.director.random=()=>draws.shift()??0.91
      if(play)game.perform(0,move,42)
      if(play&&window.frozen)jump(game.main.finalTime-game.time+1)
      return move
    }
    window.inspect=()=>{
      const e=document.querySelector('#bubble')
      const c=game.main.canvas.getBoundingClientRect()
      const box=e.getBoundingClientRect()
      const turn=game.match.turns.at(-1),act=turn?.scene?.exchange
      const actors=act?.cast.map(p=>{
        const actor=stage.actors.get(p.id)
        if(!actor)return null
        const loc=stage.where(actor.square,.8)
        const x=loc.x+c.x,y=loc.y+c.y
        return [p.id,squareName(actor.square),Math.round(x),Math.round(y),x>box.left&&x<box.right&&y>box.top&&y<box.bottom]
      })
      const active=[...game.main.bits.values()].map(b=>b.exchange?.line).filter(i=>i!=null)
      const legal=game.match.legal
      const moveSquares=[...new Set(legal.map(m=>m.from))].filter(a=>a!=null).filter(s=>{
        const {x,y}=stage.where(s,.45)
        return x+c.x>=box.left&&x+c.x<=box.right&&y+c.y>=box.top&&y+c.y<=box.bottom
      }).map(s=>squareName(s))
      return {time:Math.round(game.time),text:e.hidden?'':e.innerText,legallyMovableCovered:moveSquares,
        box:[box.x,box.y,box.width,box.height].map(Math.round),font:getComputedStyle(e).fontSize,
        page:[innerWidth,innerHeight],turn:turn?.result?.san,key:act?.key,row:act?.row,actors,active,tracking:game.main.tracking,
        until:Math.round(game.main.ends-game.time),remaining:game.voice.current?.remaining?.length,
        archive:game.voice.archive.map(r=>[r.name,t(r.text)]),audio:game.sound.active.size,
        outcome:game.match.outcome?.reason,dialog:game.menu.open}
    }
  },freeze)
}
export async function scene(page,key,row,options={},play=true){
  return await page.evaluate(args=>window.scene(...args),[key,row,options,play])
}
export const inspect=page=>page.evaluate(()=>window.inspect())
