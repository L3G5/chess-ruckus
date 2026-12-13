import {writeFile} from 'node:fs/promises'
export async function words(page,set,clips) {
  await page.locator('#try-style').selectOption(set)
  const data={}
  for (const clip of clips) {
    data[clip]=await page.evaluate(clip=>{
      const q=s=>document.querySelector(s)
      const film=s=>q('[data-film='+s+']')
      const actor=q('[data-actor='+clip[0]+']')
      if (actor.getAttribute('aria-pressed')!=='true') actor.click()
      q('[data-clip="'+clip+'"]').click()
      const lines={}
      for(let i=0;i<2;i++){
        const language=document.documentElement.lang
        const list=lines[language]={name:q('#clip-name').textContent}
        const [val,count]=film('lines').textContent.split('/').map(Number)
        for(let k=0;k<count;k++){
          const number=film('lines').textContent
          list[number]=Array.from(q('#exchange').querySelectorAll('p'),p=>p.textContent)
          film('lines').click()
        }
        film('locale').click()
      }
      return lines
    },clip)
  }
  await writeFile(set+'-dialogue.json',JSON.stringify(data,null,2))
  console.log(set,clips.length)
}
