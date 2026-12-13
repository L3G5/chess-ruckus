import {lab,snap,click,esc,phone,desktop} from './lab.mjs'
await lab(async page=>{
  const p=await page(desktop,'')
  console.log('With ru-RU',await p.title(),await p.locator('#turn').innerText())
  if(await p.locator('html').getAttribute('lang')!=='ru')await click(p,'locale')
  for(const [view,size] of Object.entries({desktop,phone})){
    await p.setViewportSize(size)
    await snap(p,view)
    for(const name of ['new','settings','cast','moves','help','library']){
      await click(p,name)
      await p.locator('#modal[open]').waitFor()
      await snap(p,view+'-'+name)
      await esc(p)
    }
  }
})
