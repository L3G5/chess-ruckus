import {run, save, url, styles} from './server.mjs'

const selected=process.env.SETS?.split(',')??styles
const length=Number(process.env.WIDTH??304),height=Number(process.env.HEIGHT??168)
const seed=Number(process.env.SEED??42)
const times=process.env.TIMES?.split(',').map(Number)??[0,.21,.385,.48,.607,.724]
const photos=(process.env.PHOTOS??'0,1').split(',').map(n=>!!+n)

await run(async page=>{
  await page.route('**/balcony',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><body></body>'}))
  await page.goto(url+'balcony')
  await page.evaluate(async ({length,height,seed,times})=>{
    const [{Theatre},{castFor,catalogue},{createPosition},{companyFor},{Cameo}]=await Promise.all([
      import('/src/library/theatre.ts'),import('/src/library/catalogue.ts'),import('/work/chess/index.ts'),
      import('/work/writers-room/cast.ts'),import('/src/art/cameo.ts')
    ])
    const canvas=document.createElement('canvas')
    document.body.append(canvas)
    canvas.style.width=length+'px'
    canvas.style.height=height+'px'
    const initial=[createPosition('chess960',488)]
    companyFor(initial)
    const photos=new Map()
    const stage=new Theatre(canvas,'court',initial,photos)
    const cards=new Image()
    cards.src='/art/modern.webp'
    await cards.decode()
    const cameo=document.createElement('canvas')
    cameo.width=cameo.height=144
    const ctx=cameo.getContext('2d')
    function photo(col){
      ctx.fillStyle='#eee9d6'
      ctx.fillRect(0,0,144,144)
      ctx.drawImage(cards,col*cards.width/8,0,cards.width/8,cards.height/4,0,0,144,144)
      return cameo.toDataURL('image/jpeg',.96)
    }
    const first=photo(1),second=photo(4)
    async function waitForPhotos(uploaded){
      if(uploaded)for(let tick=0;tick<25;tick++){
        const ready=[]
        stage.stage.scene.traverseVisible(o=>{
          if(o instanceof Cameo&&o.picture.material.map.image)ready.push(o)
        })
        if(ready.length===2)break
        if(tick===24)throw new Error('Photos still missing')
        await new Promise(resolve=>requestAnimationFrame(resolve))
      }
      await new Promise(resolve=>requestAnimationFrame(resolve))
      const images=[]
      stage.stage.scene.traverseVisible(o=>{
        if(o.material?.map?.image?.decode)images.push(o.material.map.image.decode())
      })
      await Promise.all(images)
    }
    const clips=catalogue(false).filter(c=>c.spectator)
    window.stills=async (style,uploaded)=>{
      const paper=document.createElement('canvas')
      paper.width=times.length*length
      paper.height=clips.length*height
      const pen=paper.getContext('2d')
      pen.fillStyle='#362c29'
      pen.fillRect(0,0,paper.width,paper.height)
      for(const [y,clip] of clips.entries()){
        const {lead,partner}=castFor(clip,initial,seed)
        photos.clear()
        if(uploaded){
          photos.set(lead.id,first)
          photos.set(partner.id,second)
        }
        stage.load(clip,style,seed)
        await waitForPhotos(uploaded)
        for(const [x,t] of times.entries()){
          stage.draw(t)
          pen.drawImage(canvas,x*length+1,y*height+1,length-2,height-2)
        }
      }
      return paper.toDataURL()
    }
    window.end=()=>stage.dispose()
  },{length,height,seed,times})
  for(const style of selected)for(const uploaded of photos){
    const name=style+(uploaded?'-photos':'')
    const image=await page.evaluate(args=>window.stills(...args),[style,uploaded])
    save(name,image)
    console.log('Rendered',name)
  }
  await page.evaluate(()=>window.end())
})
