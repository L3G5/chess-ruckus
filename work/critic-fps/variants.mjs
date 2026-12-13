// In-memory changes only. 'mini' enables preserved partner frames. 'part'
// culls meshes individually. 'marks' freezes idle on a still view while a
// marker changes. 'hold' tests a close-up whose camera stops exactly.
export function experiment(names) {
  const flags=new Set(names)
  return {
    name:'fps-'+names.join('-'),enforce:'pre',
    transform(src,id){
      const sub=(before,after)=>{
        if(!src.includes(before))throw Error(id+' lacks '+before)
        src=src.replace(before,after)
      }
      if(id.endsWith('/art/stage.ts')&&flags.has('mini')){
        sub('preserveDrawingBuffer:!mini','preserveDrawingBuffer:true')
        return src
      }
      if(!id.endsWith('/art/repaint.ts'))return
      if(flags.has('mini')){
        sub('if(!this.slow || stage.mini)','if(!this.slow)')
      }
      if(flags.has('part')){
        sub('function cover(root:Object3D,area:Box2,lamp:Vector3) {',
          'function cover(root:Object3D,area:Box2,lamp:Vector3,tile?:Box2,hidden?:Object3D[]) {')
        sub('const g=part.geometry','if(tile)area.makeEmpty()\n    const g=part.geometry')
        sub('    }\n  })\n}',`    }
    if(tile&&!part.children.length&&!area.intersectsBox(tile)){
      part.visible=false
      hidden!.push(part)
    }
  })
}`)
        sub('const bounds=new Box2()', 'const bounds=new Box2(), keep=tile.clone().expandByScalar(tracking?.12:.044)')
        sub(`cover(model.root,bounds.makeEmpty(),this.key.position)
        cover(shadow,bounds,this.key.position)
        if(!bounds.expandByScalar(tracking?.12:.044).intersectsBox(tile)) {
          model.root.visible=shadow.visible=false
          hidden.push(model.root,shadow)
        }`,`cover(model.root,bounds,this.key.position,keep,hidden)
        cover(shadow,bounds,this.key.position,keep,hidden)`)
      }
      if(flags.has('marks')){
        sub('if(!this.slow || !acting.size || this.revision<0) this.idle=seconds',`const decal=!acting.size&&!this.actors&&!this.stage.inLibrary&&this.markers!==this.stage.markers.mesh.material.map!.version
    if(!this.slow || (!acting.size&&!decal) || this.revision<0) this.idle=seconds`)
        sub('else if(!this.actors) {','else if(!this.actors&&acting.size) {')
        sub('const partial=!tracking && acting.size>0 &&',`const partial=!tracking && (acting.size>0||(!this.actors&&!stage.inLibrary&&this.markers!==version)) &&`)
      }
      if(flags.has('hold')){
        sub('const partial=!tracking &&','const partial=(!tracking||!stage.inLibrary) &&')
        sub('const area=!tracking && acting.size?', 'const area=(!tracking||!stage.inLibrary) && acting.size?')
        sub('this.revision=tracking?-1:revision','this.revision=tracking&&stage.inLibrary?-1:revision')
        sub('tile.expandByScalar(.044)','tile.expandByScalar(tracking?.12:.044)')
      }
      return src
    }
  }
}
