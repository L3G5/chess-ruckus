import assert from 'node:assert/strict'

export async function play(page,begin,snap){
  const tap=async name=>{
    const [x,y]=await page.evaluate(square=>{
      const index='abcdefgh'.indexOf(square[0])+8*(Number(square[1])-1)
      const p=stage.where(index,.13),r=stage.canvas.getBoundingClientRect()
      return [r.left+p.x,r.top+p.y]
    },name)
    await page.touchscreen.tap(x,y)
  }
  const cast=async()=>{
    await page.keyboard.press('c')
    for(const seat of [2,3]){
      await page.locator('[data-seat="'+seat+'"]').tap()
      await page.locator('#photo').setInputFiles('public/art/rivals.webp')
      const crop=page.locator('.crop canvas')
      await crop.waitFor()
      const {x,y,width:w,height:h}=await crop.boundingBox()
      const left=seat===2
      await page.mouse.move(x+w*(left?.15:.85),y+h*.5)
      await page.mouse.down()
      await page.mouse.move(x+w*(left?.65:.35),y+h*.5)
      await page.mouse.up()
      await page.locator('[data-do=crop]').tap()
    }
    await page.locator('[data-do=apply]').tap()
    await page.waitForFunction(()=>game.photos.size===2&&!game.main.dirty)
  }

  for(const photos of [false,true]){
    const kind=photos?'photos':'plain'
    await begin('w',518,'normal')
    if(photos)await cast()
    await snap(kind+'-start')
    let ply=0
    for(const move of ['d2d4','d7d5','c1f4','c7c6','d1d3']){
      await tap(move.slice(0,2))
      await tap(move.slice(2))
      await page.waitForFunction(n=>game.match.turns.length===n&&!game.main.busy,++ply)
    }
    const result=await page.evaluate(()=>({
      san:game.match.turns.map(t=>t.result.san),
      moved:[...stage.actors.values()].filter(a=>[29,19].includes(a.square))
        .map(a=>[a.model.piece.id,a.square,!!a.model.photo]).sort()
    }))
    assert.deepEqual(result.san,['d4','d5','Bf4','c6','Qd3'])
    assert.deepEqual(result.moved,[['A:c1',29,photos],['A:d1',19,photos]])
    console.log(result)
    await snap(kind+'-played')

    await page.keyboard.press('l')
    await page.locator('#preview').waitFor()
    await page.evaluate(()=>game.menu.library.pause())
    await page.keyboard.press('f')
    // Hold the same take and clock position in each version.
    for(const [id,t] of [['b3',.525],['v-postcard-bishop',.612],['q2',.44],['qxq-story',.47]]){
      const pose=await page.evaluate(({id,t})=>{
        const library=game.menu.library
        library.load(library.clips.find(c=>c.id===id),undefined,42)
        library.pause()
        library.seek(t)
        const theatre=library.theatre
        const {lead}=theatre.cast
        const {model}=theatre.stage.actors.get(lead.id)
        return {actor:lead.id,photos:!!model.photo,visible:model.mask.visible}
      },{id,t})
      assert.equal(pose.photos,photos,id)
      assert.ok(pose.visible,id)
      console.log(id,t,pose)
      await page.waitForTimeout(250)
      await snap(kind+'-'+id)
    }
    await page.keyboard.press('Escape')
    await page.keyboard.press('Escape')
    await page.locator('#preview').waitFor({state:'hidden'})
  }
}
