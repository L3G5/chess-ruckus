import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Mesh,Vector3} from 'three'
import {inside} from '../ru-angle/contact'
import {Rehearsal,moments} from '../ru-serial-acting/rehearse'
import {styles,studio} from '../ru-story-moves/model'
import {contact} from './contact'

test('the nib follows the envelope through a full line of handwriting',()=>studio(()=>{
  const c=new Rehearsal()
  try{
    for(const style of styles)for(const seed of [42,43]){
      const {actor}=c.frame('letter','setup',.2,style,seed)
      actor.setPhoto('fixture')
      let left=Infinity,right=-Infinity
      for(let i=18;i<=42;i+=2){
        c.frame('letter','setup',i/100,style,seed,.89,Math.PI)
        const quill=c.props.root.getObjectByName('Quill')!
        const letter=c.props.root.getObjectByName('Envelope')!
        const tip=new Vector3(0,-.5,0).applyMatrix4(quill.matrixWorld).applyMatrix4(letter.matrixWorld.clone().invert())
        assert.ok(Math.abs(tip.z-.012)<1e-6)
        assert.ok(Math.abs(tip.x)<.155&&Math.abs(tip.y)<.096)
        left=Math.min(left,tip.x)
        right=Math.max(right,tip.x)
        assert.ok(inside(actor,c.props.root)<.003)
      }
      assert.ok(right-left>.063)
    }
  }finally{c.dispose()}
}))

test('after landing the folded fan, mask and envelope stay within reach of the hand',()=>studio(()=>{
  const c=new Rehearsal()
  try{
    for(const [story,prop,side] of [['letter','Envelope',-1],['disguise','Mask handle',1],
      ['faint','Fan pivot',-1]] as const){
      for(const style of styles)for(const part of moments('q'))for(const seed of [42,43]){
        const {actor}=c.frame(story,part,.2,style,seed)
        actor.setPhoto('fixture')
        for(const t of [.211,.328,.459,.663,.793]){
          // The invitation is tossed once. In the final chapter it
          // appears only when she remembers who her admirer was.
          if(story==='letter'&&(part==='move'&&t>.366&&t<.622||part==='taken'&&t<.598))continue
          c.frame(story,part,t,style,seed,.22)
          const model=c.props.root.getObjectByName(prop)
          assert.ok(model instanceof Mesh&&model.visible)
          const gap=contact(model,actor.handAnchor(side))
          assert.ok(gap<.009,[story,style,part,t,gap].join(' '))
        }
      }
    }
  }finally{c.dispose()}
}))

test('the queen lowers the mask before the handle shrinks',()=>studio(()=>{
  const c=new Rehearsal()
  try{
    for(const seed of [6,43]){
      const {actor}=c.frame('disguise','setup',.25,'festival',seed)
      actor.setPhoto('fixture')
      for(const t of [.791,.858,.91,.93]){
        c.frame('disguise','setup',t,'festival',seed,.89)
        assert.ok(inside(actor,c.props.root)<.003)
      }
    }
  }finally{c.dispose()}
}))
