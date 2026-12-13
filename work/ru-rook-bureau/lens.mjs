import { writeFileSync } from 'node:fs'
import {probe,base} from './setup.mjs'

await probe(async page=>{
  await page.evaluate(async()=>{
    const [{Show,entrance},{Match},{defaults},{center,playAngle},{sampleMove},{gestureCue}]=await Promise.all([
      import('/src/art/show.ts'),import('/src/game/match.ts'),import('/src/game/options.ts'),import('/src/art/stage.ts'),
      import('/work/choreography/index.ts'),import('/work/choreography/motion.ts')])
    const canvas=document.body.appendChild(document.createElement('canvas'))
    const show=new Show(canvas,{move(){},stop(){}}), stage=show.stage
    const sizes={detail:[240,218],zoom:[408,420],phone:[390,400],wide:[680,620]}
    const vtime={6:[.17,.286,.426,.542,.646,.762],8:[.185,.303,.388,.496,.615,.752]}
    window.draw=async({mode,seed,variant,styles,seat,actor,photo,steps,angle})=>{
      const times=steps??vtime[variant], [w,h]=sizes[mode]
      const [tw,th]=mode==='detail'?[w,h]:mode==='zoom'?[222,222]:mode==='phone'?[82,82]:[150,150]
      const sheet=document.createElement('canvas')
      sheet.width=tw*times.length; sheet.height=th*styles.length
      const ctx=sheet.getContext('2d')
      canvas.style.width=w+'px';canvas.style.height=h+'px';show.resize()
      for(const [row,style] of styles.entries()){
        const opts={...defaults(),style,side:seat,speed:'normal',zoomMoves:mode==='zoom',autoZoom:false,antics:true}
        const game=new Match(opts)
        for(const [from,to] of [[8,24],[48,32],[0,16],...actor==='b'?[[56,40]]:[]])game.push(0,{from,to},seed)
        const turn={...game.turns.at(-1),routine:variant,seed}
        const piece=turn.result.piece,id=piece.id
        const photos=new Map()
        if(photo)photos.set(id,'data:image/svg+xml,'+encodeURIComponent('<svg width="160" height="160" xmlns="http://www.w3.org/2000/svg"><rect width="160" height="160" fill="#5889c9"/><path d="M40 50v25 M120 50v25 M48 110 Q80 145 112 110" stroke="white" stroke-width="15" fill="none"/></svg>'))
        const position=mode==='detail'?{board:turn.before.board.map((p,i)=>i===turn.result.move.from?p:null)}:turn.before
        show.clear(position,opts,photos)
        if(photo)await new Promise(resolve=>setTimeout(resolve,50))
        stage.orient(seat==='w'?0:Math.PI,playAngle(style))
        const duration=show.move(turn,null,0)
        const toFrame=()=>{const out=[];stage.props.root.traverseVisible(o=>{if(o.isMesh)out.push(...o.matrixWorld.elements)});return JSON.stringify(out)}
        let replay
        for(const [col,time] of times.entries()){
          const t=gestureCue(seed,time)
          if(mode==='detail'){
            const pose=sampleMove(show.motion.spec,t)
            const at=center(27)
            const look=at.clone();look.y+=.61
            stage.closeup(look,1.9,angle??.345,0)
            stage.draw(0,()=>({pose,at,bearing:0,reveal:entrance(t)}),{spec:show.motion.spec,t,lead:id},true)
          }else show.tick(t*duration)
          if(!stage.props.root.visible&&window.expect)throw Error('Missing props')
          if(!col)replay=toFrame()
          const at=stage.actors.get(id).model.root.position.clone()
          at.y+=.545
          const loc=stage.project(at)
          const x=tw*col,y=th*row
          const left=mode==='detail'?0:Math.round(loc.x-tw/2),top=mode==='detail'?0:Math.round(loc.y-th/2)
          ctx.drawImage(canvas,left,top,tw,th,x,y,tw,th)
          ctx.fillStyle='#281a21'
          ctx.fillRect(x,y,tw,1);ctx.fillRect(x,y,1,th)
          if(mode==='detail'){
            ctx.fillRect(x,y+th-16,100,16)
            ctx.fillStyle='#eee';ctx.font='12px sans-serif';ctx.fillText(style+' '+time,x+3,y+th-3)
          }
        }
        if(mode==='phone'){
          show.tick(gestureCue(seed,times[0])*duration)
          if(toFrame()!==replay)throw Error('Rewind mismatch')
          for(const override of [{antics:false},{speed:'reduced'}]){
            show.clear(position,{...opts,...override},photos)
            const time=show.move(turn,null,0)
            show.tick(time*.375)
            if(stage.props.root.visible)throw Error('Suppression failed')
          }
        }
      }
      return sheet.toDataURL().split(',')[1]
    }
    window.library=async(styles,seed)=>{
      const [{Theatre},{catalogue},{createPosition}]=await Promise.all([
        import('/src/library/theatre.ts'),import('/src/library/catalogue.ts'),import('/work/chess/index.ts')])
      const [w,h]=[346,195]
      canvas.style.width=w+'px'; canvas.style.height=h+'px'; show.resize()
      const theatre=new Theatre(stage,'court',[createPosition()],new Map())
      const sheet=document.createElement('canvas')
      sheet.width=4*w;sheet.height=styles.length*h
      const ctx=sheet.getContext('2d')
      for(const [row,style] of styles.entries()){
        for(const v of [6,8]){
          const clip=catalogue().find(c=>c.id==='r'+v)
          theatre.load(clip,style,seed)
          const clock=v===6?[.29,.74]:[.27,.703]
          for(const [idx,t] of clock.entries()){
            theatre.draw(gestureCue(seed,t))
            const left=(v===6?0:2)+idx
            ctx.drawImage(canvas,left*w,row*h)
          }
          theatre.enlarge(true)
          theatre.draw(.29)
          theatre.draw(.77)
          theatre.draw(.29)
          theatre.enlarge(false)
        }
      }
      theatre.dispose()
      return sheet.toDataURL().split(',')[1]
    }
    window.finish=()=>show.dispose()
  })
  await page.evaluate(expect=>window.expect=expect,!process.env.BEFORE)
  const styles=(process.env.STYLES??'court,festival,medieval,modern').split(',')
  const steps=process.env.STEPS?.split(',').map(Number)
  const actor=process.env.ACTOR??'w',photo=!!process.env.PHOTO
  const angle=process.env.ANGLE?Number(process.env.ANGLE):undefined
  for(const mode of (process.env.MODES??'detail').split(','))for(const v of (process.env.VARIANTS??'6,8').split(','))for(const seat of (process.env.SEAT??'w').split(','))for(const seed of (process.env.SEEDS??'43').split(',').map(Number)){
    const data=await page.evaluate(opts=>window.draw(opts),{styles,mode,seed,variant:Number(v),seat,actor,photo,steps,angle})
    const path=base+'/screens/'+(process.env.TAG??'')+mode+'-'+v+'-'+seat+actor+'-'+seed+(photo?'-photo':'')+'.png'
    writeFileSync(path,Buffer.from(data,'base64')); console.log(path)
  }
  if(process.env.LIBRARY){
    const data=await page.evaluate(styles=>window.library(styles,43),styles)
    writeFileSync(base+'/screens/library.png',Buffer.from(data,'base64'))
  }
  await page.evaluate(()=>window.finish())
})
