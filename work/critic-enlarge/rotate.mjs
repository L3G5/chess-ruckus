import check from './motion.mjs'
export default async function(options){
  const {p,tap,press,shot,measure,key}=options
  await tap('[data-film=enlarge]')
  for(const style of ['medieval','modern','festival','court']){
    await p.locator('#try-style').selectOption(style)
    await shot(style)
    await measure(style)
    await tap('[data-film=compare]')
    await p.setViewportSize({width:844,height:390})
    await p.waitForTimeout(160)
    await measure('rotated')
    await shot(style+'-land')
    await p.setViewportSize({width:390,height:844})
    await p.waitForTimeout(160)
  }
  await tap('[data-film=enlarge]')
  await p.locator('#try-style').selectOption('modern')
  await check(options)
}
