import {models,gap,styles,studio} from './model'
const poses = Array.from({length:112},(_,i)=>.195+i*.005)
studio(()=>{
  for(const style of styles)for(const busy of [true,false]){
    let minBody=Infinity, maxGap=-Infinity, minGap=Infinity,maxAt=0,minAt=0
    const overlap: unknown[]=[]
    for(const side of [-1,1] as const){
      const {driver,rider,draw,dispose}=models(style,side===1?42:43,side,busy,busy?.81:.348,false,process.argv.includes('--photo'))
      const fist=driver.handAnchor(side)
      const palm=rider.handAnchor(side===1?-1:1)
      for(const t of poses){
        draw(t)
        if(!rider.root.visible)continue
        const T=+t.toFixed(3)
        const contact=gap(fist,palm).dist
        if(T>=.33&&T<.439){
          if(contact>maxGap){maxGap=contact;maxAt=T}
          if(contact<minGap){minGap=contact;minAt=T}
        }
        const body=gap(driver.root,rider.root,fist)
        palm.visible=false
        const hand=gap(fist,rider.root)
        palm.visible=true
        const other=body.dist<hand.dist?body:hand
        minBody=Math.min(minBody,other.dist)
        if(other.dist<-.002)overlap.push([side,T,+other.dist.toFixed(3),other===body?other.first:'hand',other.second,+other.y.toFixed(3)])
      }
      dispose()
    }
    console.log(JSON.stringify({style,busy,minBody,minGap,minAt,maxGap,maxAt,overlap}))
  }
})
