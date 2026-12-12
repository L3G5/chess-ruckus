// Sandbox only. No file in the game needs to change to try this shot.
import {beat, ramp} from '/work/choreography/motion.ts'
import {MeshBasicMaterial} from 'three'

const towardHouse={nq:.18,nn:.16,nr:.26,bq:.12}
export function direct(stage) {
  const originalPose=stage.arrange.bind(stage)
  stage.arrange=(time,sample,biz)=>{
    const id=biz?.spec?.role+biz?.spec?.captured
    if(!window.newShot || !biz?.spec?.interlude)return originalPose(time,sample,biz)
    const t=biz.t
    const result=originalPose(time,(actor,square)=>{
      const f=sample(actor,square)
      if(!f||actor.piece.id!==biz.lead)return f
      if(towardHouse[id]){
        const p=f.pose
        const old=p.aim
        const next=old*towardHouse[id]
        const delta=(old-next)*f.bearing
        const turn=stage.style==='court'&&id[0]==='n'?actor.turn:0
        p.aim=next
        const hold=(1-next)*beat(t,.02,.18,.72,.91)
        p.yaw-=turn*hold
        p.headYaw+=delta*.56
        if(id==="bq")for(const hand of [p.left,p.right]){
          const carry=beat(t,.15,.27,.59,.73)
          hand.x+=Math.sin(f.bearing)*carry*.15
          hand.y+=carry*.072
        }
      }else if(id==='pq') {
        const p=f.pose
        p.aim*=1-ramp(t,.54,.636)
        const put=beat(t,.554,.639,.765,.836)
        p.headPitch-=.29*put
        for(const hand of [p.left,p.right])hand.y-=.053*put
      }
      return f
    },biz)
    if(id==='pq'&&t>.56&&stage.props.live?.mover) {
      const spare=stage.props.live.mover.cue.root.children[0]
      const size=beat(t,.563,.64,.802,.895)
      spare.visible=size>.01
      spare.scale.setScalar(size*1.06)
    }
    return result
  }
}

export function directZoom(main){
  const original=main.track.bind(main)
  main.track=(clip,clock,t)=>{
    if(window.newShot && clip.spec.interlude && clip.spec.role==='p' && clip.spec.captured==='q') {
      // Rescale the *lens* clock only. Neither animation nor audio slows down.
      const c=clock<.7?clock:clock<.81?.7:.7+.3*(clock-.81)/.19
      return original(clip,c,t)
    }
    return original(clip,clock,t)
  }
}

const dark=new MeshBasicMaterial({color:0x000000})
const bright=new MeshBasicMaterial({color:0xff0000})
const dst=document.createElement('canvas')
const ctx=dst.getContext('2d',{willReadFrequently:true})
export function measure(stage,root=stage.props.live.mover.cue.root){
  const original=[]
  stage.scene.traverseVisible(node=>{
    if(node.isMesh){original.push([node,node.material]);node.material=dark}
  })
  root.traverseVisible(node=>{if(node.isMesh)node.material=bright})
  const {renderer:r,scene,camera}=stage
  const enabled=r.shadowMap.enabled
  r.shadowMap.enabled=false
  r.render(scene,camera)
  const src=r.domElement
  const w=dst.width=src.width,h=dst.height=src.height
  ctx.drawImage(src,0,0)
  r.shadowMap.enabled=enabled
  stage.paint.reset()
  for(const [node,old] of original)node.material=old
  const {data:d}=ctx.getImageData(0,0,w,h)
  let count=0,x0=w,y0=h,x1=-1,y1=-1
  for(let i=0;i<d.length;i+=4)if(d[i]>130&&d[i+3]>130){
    const x=(i/4)%w,y=Math.floor(i/4/w)
    x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1)
    count++
  }
  return {pixels:count,w:Math.max(x1-x0+1,0),h:Math.max(y1-y0+1,0),width:w,height:h}
}
