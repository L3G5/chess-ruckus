import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Mesh,Vector3} from 'three'
import {Cameo} from '../../src/art/cameo'
import {gestureCue,mirror,opposite} from '../choreography/motion'
import {inside,outline} from '../ru-angle/contact'
import {Rehearsal,moments} from '../ru-serial-acting/rehearse'
import {stage,studio,styles} from '../ru-story-moves/model'
import {distanceToWool,heldBy} from './probe'
import {answer,birdDown,kingDown,late,launch,retreat,roar,sit,squawk,stand,swat} from './walks'

type Cast=ReturnType<typeof stage>
const local=(c:Cast,object:string,base:string)=>c.center(object).applyMatrix4(c.locate(base).matrixWorld.clone().invert())

test('the King jumps first and Polly copies him, landing on the dowel',()=>studio(()=>{
  for(const style of styles){
    const c=stage(style,4,true)
    try{
      for(const seed of [42,43]){
        const sample=(t:number)=>{
          const p=c.draw(12,t,seed)
          return {face:p.face,lift:p.lift,beak:c.locate('Lower beak').rotation.z,
            feathers:c.locate('Flight feathers').rotation.z,
            feet:local(c,'Claws','T-perch').toArray()}
        }
        const first=sample(squawk),jump=sample(.344),land=sample(kingDown)
        const reply=sample(answer),flying=sample(.681),down=sample(birdDown)
        assert.ok(first.beak<-.94&&Math.abs(reply.beak)<.01)
        assert.ok(jump.lift>land.lift+.29&&jump.face==='scared')
        assert.equal(reply.face,'angry')
        assert.equal(flying.face,'smile')
        assert.ok(flying.feet[1]>.552&&Math.abs(flying.feathers-sample(.626).feathers)>.56)
        for(const shot of [first,jump,land,reply,sample(launch),down]){
          assert.ok(Math.abs(shot.feet[0])<.051&&Math.abs(shot.feet[1]-.162)<.0011)
          assert.ok(Math.abs(shot.feet[0]-first.feet[0])<.0001&&Math.abs(shot.feet[2])<.001)
        }
        assert.deepEqual(sample(.681),flying)
      }
    }finally{c.dispose()}
  }
}))

test('the paw bats the ball away on a taut thread, and the lion fits back in the crest',()=>studio(()=>{
  for(const style of styles){
    const c=stage(style,60,true)
    try{
      for(const seed of [42,43]){
        const draw=(t:number)=>c.draw(13,t,seed)
        draw(roar)
        assert.ok(local(c,'Lion jaw','Mane').y<-.08)
        const hit=(t:number)=>{
          draw(t)
          const thread=c.locate('Thread').matrixWorld
          const reel=c.locate('Yarn reel').matrixWorld
          const top=new Vector3(0,-.5,0).applyMatrix4(thread)
          const bottom=new Vector3(0,.5,0).applyMatrix4(thread)
          assert.ok(top.distanceTo(new Vector3(0,0,.129).applyMatrix4(reel))<.0001)
          assert.ok(bottom.distanceTo(c.center('Ball of wool'))<.0001)
          return {
            gap:distanceToWool(c.locate('Paw'),c.locate('Ball of wool')),
            swing:local(c,'Ball of wool','Yarn reel').x*mirror(seed),
            stray:local(c,'Mane','Blue enamel').length(),
          }
        }
        const before=hit(.553),strike=hit(swat),back=hit(.746)
        assert.ok(strike.stray>.184)
        assert.ok(strike.gap<.006&&strike.gap>-.031,style+' '+strike.gap)
        assert.ok(before.gap>.031&&back.gap>.148)
        assert.ok(strike.swing>0&&back.swing<-.192)
        draw(retreat)
        assert.throws(()=>c.locate('Paw'))
        assert.ok(local(c,'Mane','Blue enamel').distanceTo(new Vector3(0,0,.058))<.001)
        assert.deepEqual(hit(swat),strike)
      }
    }finally{c.dispose()}
  }
}))

test('three ministers spring up in turn, sit on command, then one gets up again',()=>studio(()=>{
  for(const style of styles){
    const c=stage(style,4,false)
    try{
      for(const seed of [42,43]){
        const row=(t:number)=>{
          c.draw(14,t,seed)
          return [0,1,2].map(i=>local(c,'Minister '+i,'Red velvet').y)
        }
        const first=row(stand[0]),second=row(stand[1]),third=row(stand[2])
        assert.ok(first[0]>.18&&first[1]<.12&&first[2]<.073)
        assert.ok(second[1]>.18&&second[2]<.12&&third[2]>.18)
        assert.ok(row(.493).every(y=>y>.139))
        const seated=row(sit[2])
        assert.ok(seated.every(y=>y<.071))
        const encore=row(late)
        assert.ok(encore[1]>.18&&encore[0]<.07&&encore[2]<.07)
        assert.deepEqual(row(stand[0]),first)
      }
    }finally{c.dispose()}
  }
}))

test('every moving grip stays in its own hand with a clear portrait on either side of the board',()=>studio(()=>{
  for(const style of styles)for(const index of [4,60]){
    const c=stage(style,index,true)
    try{
      for(const seed of [42,43])for(const v of [12,13,14]){
        const side=mirror(seed)
        const facing=index===4?0:Math.PI
        for(const mark of [.12,.17,.235,.343,.459,.5,.578,.646,.763,.79,.837,.858]){
          const p=c.draw(v,mark,seed,index===4?.069:.55)
          // Turn the whole rig through half a turn. Props receive the new
          // world matrices, exactly as in a reversed live board.
          c.lead.root.rotation.y+=facing
          c.lead.root.updateMatrixWorld(true)
          c.props.update({role:'k',variant:v,seed,style,distance:1},gestureCue(seed,mark),
            c.lead,p,style,false,facing)
          c.props.root.updateMatrixWorld(true)
          const key=[style,index,v,seed,mark].join(' ')
          const touch=(name:string,hand:-1|1)=>{
            const g=heldBy(c.locate(name),c.lead.handAnchor(hand))
            assert.ok(g<.009,key+' '+name+' '+g)
          }
          if(v===12)touch('T-perch',side)
          if(v===13){touch('Enamel grip',side);touch('Yarn reel',opposite(side))}
          if(v===14){touch('Dental mirror',side);touch('Bench grip',opposite(side))}
          assert.ok(inside(c.lead,c.props.root)<.003,key+' prop')
          assert.ok(inside(c.lead,c.lead.root,true)<.003,key+' sleeve')
          assert.ok(outline(c.props.root).floor>-.001,key+' floor')
        }
      }
    }finally{c.dispose()}
  }
}))

test('all fifteen speaking poses keep the hands and props outside the print as the actor turns',()=>studio(()=>{
  const theatre=new Rehearsal()
  try{
    for(const id of ['parrot','crest','tooth'] as const)for(const part of moments('k'))for(const style of styles){
      for(const [seed,tilt,yaw] of [[43,.22,0],[42,.89,Math.PI],[7,.12,0]]){
        const {actor}=theatre.frame(id,part,.2,style,seed)
        actor.setPhoto('fixture')
        for(const t of [.091,.17,.252,.326,.39,.486,.55,.61,.741,.852,.889,.916]){
          theatre.frame(id,part,t,style,seed,tilt,yaw)
          const key=[id,part,style,seed,t].join(' ')
          assert.ok(inside(actor,theatre.props.root)<.003,key+' prop')
          assert.ok(inside(actor,actor.root,true)<.003,key+' sleeve')
          assert.ok(outline(theatre.props.root).floor>-.001,key+' floor')
          if(id==='tooth'||t<.17||t>.82)continue
          const grip=theatre.props.root.getObjectByName(id==='parrot'?'T-perch':'Enamel grip')
          assert.ok(grip instanceof Mesh)
          assert.ok(heldBy(grip,actor.handAnchor(-1))<.009,key+' grip')
        }
      }
    }
  }finally{theatre.dispose()}
}))

test('the toothache wrap follows the chin throughout its entrance and exit',()=>studio(()=>{
  const theatre=new Rehearsal()
  try{
    for(const style of styles){
      const frame=(t:number)=>theatre.frame('tooth','move',t,style,42,.348)
      const {actor}=frame(.18)
      actor.setPhoto('fixture')
      const picture=(actor.mask??actor.head).children.find(x=>x instanceof Cameo)
      assert.ok(picture)
      const read=(t:number)=>{
        frame(t)
        const band=theatre.props.root.getObjectByName('Chin wrap')
        assert.ok(band instanceof Mesh)
        const local=picture.matrixWorld.clone().invert().multiply(band.matrixWorld)
        const {start,count}=band.geometry.drawRange
        const point=new Vector3()
        const {index,attributes}=band.geometry
        for(let i=start;i<start+count;i++){
          point.fromBufferAttribute(attributes.position,index.getX(i)).applyMatrix4(local)
          assert.ok(Math.hypot(point.x,point.y)>.876,style+' '+t)
        }
        return count
      }
      const full=read(.45),enter=read(.113),leave=read(.912)
      assert.ok(enter>0&&enter<full&&leave>0&&leave<full)
      assert.equal(read(.113),enter)
    }
  }finally{theatre.dispose()}
}))
