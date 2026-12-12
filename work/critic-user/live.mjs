import { play } from './player.mjs'
// Coordinates measured by eye on the 390x844 screenshot at the default camera angle.
await play(async ({page,action,info,shot,turn,key,start,profile})=>{
  async function tap(square){
    const rank=Number(square[1])
    const dx=[0,43,41,40,39,38,37,36,35][rank]
    const x=195+('abcdefgh'.indexOf(square[0])-3.5)*dx
    const y=[0,489,455,421,391,360,330,302,274][rank]
    await page.touchscreen.tap(x,y)
    console.log('tap',square,await info())
  }
  const snap = async (label) => {
    await shot(label)
    console.log(label,await info())
  }
  const move = async (from,to,photo=false)=>{
    await tap(from)
    await snap(from)
    await tap(to)
    if(photo)await snap('moving-'+from)
    await turn()
    await snap(to)
  }
  if(profile.includes('bug')){
    await start('Bughouse','21st century')
    await move('e2','e4')
    await move('g1','f3')
    await move('d2','d4')
    const token=page.locator('#my-pocket button:enabled').first()
    await token.waitFor({timeout:45000})
    await token.tap()
    await snap('reserve')
    await tap('g3')
    await turn()
    await snap('dropped')
    await action('Enlarge partner board')
    await snap('expanded')
    await key('Tab')
    await snap('behind')
    await key('Enter')
    await snap('behind-result')
  } else {
    await action('Settings')
    await action('Comedy')
    await action('Often')
    await action('Apply')
    await move('e2','e4',true)
    await move('g1','f3')
    await move('f1','c4',true)
    await move('e1','g1')
    await action('Moves')
    await snap('moves')
    await action('Back')
    await action('Resign')
    await page.getByRole('dialog').getByRole('button',{name:'Resign'}).tap()
    await snap('resign')
    await action('Rematch')
    await snap('again')
  }
})
