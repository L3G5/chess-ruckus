import {lab,snap,click,esc,phone} from './lab.mjs'
await lab(async page=>{
  const p=await page(phone,'?lang=ru&clip=rude&language=true&cheeky=true')
  const at=q=>p.locator(q)
  console.log('Optional preview absent on clean start?',!(await at('dialog').isVisible()))
  await click(p,'new')
  await at('[data-value=chess960]').click()
  const index=at('#scharnagl')
  await index.fill('518')
  await index.fill('960')
  await at('[data-field=side][data-value=b]').click()
  console.log('Invalid #960 changed after pressing Black',await index.inputValue())
  await index.fill('960')
  await click(p,'apply')
  console.log('Message on invalid position',await index.evaluate(n=>n.validationMessage))
  await snap(p,'invalid-position')
  await esc(p)
  if(await at('dialog').isVisible())await esc(p)
  for(const choice of ['default','language','cheeky','reset']){
    await click(p,'settings')
    await at('[data-tab=comedy]').click()
    for(const setting of ['language','cheeky']){
      const box=at('[name='+setting+']')
      console.log(choice,setting,'on entry',await box.isChecked())
      await box.setChecked(choice===setting)
    }
    await click(p,'apply')
    await click(p,'library')
    console.log(choice,'optional gesture',await at('[data-clip=rude]').count())
    await at('[data-film=search]').click()
    for(const [key,q] of Object.entries({language:'Шапка-невидимка',cheeky:'мимо трёх бывших'})){
      await at('#query').fill(q)
      const button=at('[data-clip=pxn-story]')
      console.log(choice,key,'optional hits',await button.count())
      if(await button.count()){
        await button.click()
        const copy=at('#clip-id')
        console.log('selected',await copy.isDisabled(),await copy.getAttribute('aria-label'))
        await at('#query').fill('ЛхФ')
        console.log('different results',await copy.innerText(),await copy.isDisabled(),await copy.getAttribute('aria-label'))
        await snap(p,'private-'+choice)
      }
    }
    await esc(p)
    if(await at('dialog').isVisible())await esc(p)
  }
})
