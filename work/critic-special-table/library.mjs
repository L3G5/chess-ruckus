import {visit,state,seek,screenshot,save} from './lab.mjs'
const groups={
 promoting:['promotion','promote','pawn promotion','underpromotion','underpromotion knight','promote to knight','=N','=R','bxa8=N','bxa8=R',
   'превращение','превращение в коня','превращение пешки в коня','слабое превращение','недопревращение','проходная'],
 castles:['O-O','О-О','O-O-O','0-0-0','castle','castling','short castle','long castle','king stays','rook stays','swap','chess960','Chess960 castling','960 рокировка','шахматы фишера','Fischer Random','короткая рокировка','длинная рокировка','рокировка Фишера'],
 courier:['bughouse','delivery','drop','reserve','pocket','knight drop','drop rook','P@e5','N@','шведки','резерв','передача','сброс','сброс коня','высадка слона','вброс','вброс пешки','пешка из резерва','шведки передача'],
 passing:['en passant','e.p.','взятие на проходе','на проходе','en passant capture'],
}
await visit(async({url,open,issues})=>{
  const p=await open('ru','phone')
  const report={}
  for(const role of ['n','q','b','r']){
    await p.goto(url+'?clip=promote-'+role+'&set=court&take=18498&lang=ru')
    await p.locator('#watch').waitFor()
    await p.waitForTimeout(400)
    const info=await state(p)
    const at=Number(await p.locator('#playhead').inputValue())
    await screenshot(p,'link-'+role)
    await seek(p,880)
    await screenshot(p,'link-'+role+'-880')
    report[role]={at,...info}
    console.log('Poster',role,at,info.words)
  }
  await p.keyboard.press('/')
  const query=p.locator('#query')
  await query.waitFor()
  const index={}
  for(const group of Object.values(groups))for(const value of group){
    await query.fill(value)
    const rows=await p.locator('#reel-list button').evaluateAll(buttons=>buttons.map(b=>b.dataset.clip??b.dataset.quote??'other'))
    const selected=rows.filter(r=>r.startsWith('castle')||r.startsWith('drop')||r.startsWith('promote')||['pass','parcel'].includes(r))
    index[value]={count:rows.length,selected,first:rows.slice(0,5)}
    console.log(value,rows.length,selected.length?selected.join(' '):rows.slice(0,3).join(' '))
    if(['underpromotion','P@e5','bxa8=N','рокировка Фишера','сброс коня','шведки','Fischer Random'].includes(value))
      await screenshot(p,'query-'+value)
  }
  const lineAudit=await p.evaluate(async()=>{
    const {catalogue,scriptsFor}=await import('/src/library/catalogue.ts')
    const {findClips}=await import('/src/library/find.ts')
    const {ru}=await import('/src/i18n/index.ts')
    const clips=catalogue()
    const audit={tested:0,excluded:[],untranslated:[],bad:[]}
    for (const style of ['court','modern','medieval']){
      const options={...game.options,style}
      for(const clip of clips.filter(c=>c.group==='specials')){
        const list=scriptsFor(clip,options)
        if(!list.length)audit.excluded.push([clip.id,style])
        for(const [n,line] of list.entries())for(const english of [line.line,line.reply].filter(Boolean)){
          if(ru(english)===english)audit.untranslated.push([clip.id,style,n])
          for(const [lang,text] of [['en',english],['ru',ru(english)]]){
            audit.tested++
            const item=findClips(clips,text,options).find(r=>r.clip.id===clip.id)
            const hit=item&&list[item.line]
            const matches=hit&&[hit.line,hit.reply].some(l=>l&&(l===text||ru(l)===text))
            if(!matches)audit.bad.push({clip:clip.id,style,n,lang,actual:item&&item.line})
          }
        }
      }
    }
    return audit
  })
  console.log(lineAudit)
  save('library',{posters:report,queries:index,lineAudit,issues})
  await p.close()
})
