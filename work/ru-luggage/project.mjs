// Count covered samples in the browser camera's projection. The small local
// depth buffers let us separate overlap on screen from a hidden glove.
export function project(){
  const {camera,width,height,actors,ensemble}=window.shot
  const actor=actors.get(window.lead).model
  const bag=ensemble.root.getObjectByName('Overnight case'),hand=bag.getObjectByName('Farewell')
  const badge=actor.medallion
  const origin=bag.position.clone().set(0,0,0)
  const pos=mesh=>mesh.getWorldPosition(origin.clone()).project(camera)
  const x=mesh=>width*(pos(mesh).x+1)/2
  const y=mesh=>height*(1-pos(mesh).y)/2
  const sample=320,half=sample/2
  const cx=x(bag),cy=y(bag)
  const unit=width*(actor.root.getWorldPosition(origin.clone()).addScaledVector(
    origin.clone().setFromMatrixColumn(camera.matrixWorld,0),1).project(camera).x-pos(actor.root).x)/2
  const ratio=275/unit
  function depth(){return new Float32Array(sample*sample).fill(Infinity)}
  const bagZ=depth(),handZ=depth(),actorZ=depth(),badgeZ=depth()
  const matrix=camera.projectionMatrix.clone().multiply(camera.matrixWorldInverse)
  function draw(mesh,buffer){
    const g=mesh.geometry
    if(!g||!mesh.visible)return
    const v=g.attributes.position
    const view=matrix.clone().multiply(mesh.matrixWorld)
    const xyz=new Float32Array(v.count*3)
    const p=origin.clone()
    for(let i=0;i<v.count;i++){
      p.fromBufferAttribute(v,i).applyMatrix4(view)
      xyz[i*3]=half+ratio*(width*(p.x+1)*.5-cx)
      xyz[i*3+1]=half+ratio*(height*(1-p.y)*.5-cy)
      xyz[i*3+2]=p.z
    }
    const indices=g.index?.array
    for(let i=0,n=indices?.length??v.count;i<n;i+=3){
      const a=3*(indices?.[i]??i),b=3*(indices?.[i+1]??i+1),c=3*(indices?.[i+2]??i+2)
      const ax=xyz[a],ay=xyz[a+1],bx=xyz[b],by=xyz[b+1],cx=xyz[c],cy=xyz[c+1]
      const l=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),r=Math.min(sample-1,Math.max(ax,bx,cx))
      const t=Math.max(0,Math.ceil(Math.min(ay,by,cy))),bottom=Math.min(sample-1,Math.max(ay,by,cy))
      if(l>r||t>bottom)continue
      const d=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax)
      if(Math.abs(d)<1e-7)continue
      for(let y=t;y<=bottom;y++)for(let x=l;x<=r;x++){
        const u=((x-ax)*(cy-ay)-(y-ay)*(cx-ax))/d
        const v=((bx-ax)*(y-ay)-(by-ay)*(x-ax))/d
        if(u<0||v<0||u+v>1)continue
        const z=(1-u-v)*xyz[a+2]+u*xyz[b+2]+v*xyz[c+2]
        const k=sample*y+x
        if(z<buffer[k])buffer[k]=z
      }
    }
  }
  draw(bag,bagZ)
  draw(hand,handZ)
  if(badge)draw(badge,badgeZ)
  for(const {model} of actors.values()){
    if(Math.abs(x(model.root)-cx)>unit*1.35||Math.abs(y(model.root)-cy)>unit*2.1)continue
    model.root.traverseVisible(mesh=>draw(mesh,actorZ))
  }
  let caseN=0,visible=0,free=0,palmN=0,shows=0,loose=0,cover=0,badges=0
  for(let i=0;i<sample*sample;i++){
    if(bagZ[i]<Infinity){
      caseN++
      if(bagZ[i]<actorZ[i])visible++
      if(actorZ[i]===Infinity)free++
    }
    if(handZ[i]<Infinity){
      palmN++
      if(handZ[i]<Math.min(actorZ[i],bagZ[i]))shows++
      if(actorZ[i]===Infinity)loose++
    }
    if(badgeZ[i]<Infinity){
      badges++
      if(bagZ[i]<Infinity)cover++
    }
  }
  const pct=(x,y)=>y?Math.round(x*1000/y)/10:null
  const round=x=>Math.round(x*10)/10
  return {
    lead:actor.piece.id,actors:actors.size,px:round(unit),caseX:round(cx-x(actor.root)),caseY:round(cy-y(actor.root)),
    caseVisible:pct(visible,caseN),caseClear:pct(free,caseN),palmVisible:pct(shows,palmN),
    palmClear:pct(loose,palmN),badgeOverlap:pct(cover,badges)
  }
}
