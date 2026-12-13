import { Box2, Matrix4, Mesh, Vector2, Vector3, type DirectionalLight, type Object3D } from 'three'
import type { Stage, Frame } from './stage'
import { artRevision } from './load'
import { boardY } from './table'
import { clipFrame,clipHints } from './scissors'

const point=new Vector3(),shadow=new Vector3(),xy=new Vector2()
const screen=new Box2(new Vector2(-1,-1),new Vector2(1,1))
const matrix=new Matrix4()

/** Conservative screen footprint in normalized device coordinates. The board
 * lid is the only directional shadow receiver. Project the corners onto it too. */
function cover(root:Object3D,area:Box2,lamp:Vector3) {
  root.updateMatrixWorld(true)
  root.traverseVisible(part=>{
    if(!(part instanceof Mesh)) return
    const g=part.geometry
    if(!g.boundingBox) g.computeBoundingBox()
    const {min,max}=g.boundingBox!
    for(let i=0;i<8;i++) {
      point.set(i&1?max.x:min.x,i&2?max.y:min.y,i&4?max.z:min.z).applyMatrix4(part.matrixWorld)
      if(part.castShadow) {
        shadow.copy(point).addScaledVector(lamp,(boardY-point.y)/lamp.y).applyMatrix4(matrix)
        area.expandByPoint(xy.set(shadow.x,shadow.y))
      }
      point.applyMatrix4(matrix)
      if(point.z < -1 || point.z > 1) area.union(screen)
      area.expandByPoint(xy.set(point.x,point.y))
    }
  })
}

function highlights(squares:Set<number>,area:Box2) {
  for(const sq of squares) for(let i=0;i<4;i++) {
    point.set((sq&7)-4+(i&1),boardY+.008,3-(sq>>3)+(i>>1)).applyMatrix4(matrix)
    area.expandByPoint(xy.set(point.x,point.y))
  }
}

/** Keep WebGL's color buffer between animation frames on slower devices.
 * Redraw the real meshes, depth and lights wherever a pose or decal changed. */
export class Repaint {
  private idle=0
  private ratio=1
  private view=new Matrix4()
  private actors=''
  private area=new Box2()
  private revision=-1
  private markers=-1
  private squares=new Set<number>()
  private slow=false
  get skipIdle(){return this.slow}
  private last=0
  private misses=0
  constructor(private stage:Stage,private key:DirectionalLight) {
    const gl=stage.renderer.getContext()
    const info=gl.getExtension('WEBGL_debug_renderer_info')
    this.slow=!!info && /swiftshader|llvmpipe|software rasterizer/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL))
  }

  reset(ratio=this.ratio) {
    this.ratio=ratio
    this.revision=-1
  }

  /** Zooming and scrubbing can use a smaller software buffer. When the
   * viewer stops to inspect a detail, render that pose once at full size. */
  sharpen(){
    const {renderer,scene,camera}=this.stage
    if(!this.slow||renderer.getPixelRatio()>=this.ratio)return
    renderer.setPixelRatio(this.ratio)
    this.reset()
    renderer.render(scene,camera)
  }

  private bounds(acting:Map<string,Frame>) {
    const area=new Box2()
    for(const id of acting.keys()) {
      const actor=this.stage.actors.get(id)!
      cover(actor.model.root,area,this.key.position)
      cover(actor.shadow,area,this.key.position)
    }
    cover(this.stage.props.root,area,this.key.position)
    cover(this.stage.street.root,area,this.key.position)
    cover(this.stage.ensemble.root,area,this.key.position)
    cover(this.stage.storyProps,area,this.key.position)
    return area
  }

  // An idle board only paints on demand here. Keep the exact idle pose
  // while adding, moving and removing focus, hover and legal move rings.
  private markerChange() {
    return !this.actors && !this.stage.inLibrary && this.markers!==this.stage.markers.mesh.material.map!.version
  }

  time(seconds:number,acting:Map<string,Frame>) {
    const now=performance.now(),dt=now-this.last
    if(!this.slow && acting.size && dt>65 && dt<500) {
      if(++this.misses>=3) this.slow=true
    } else this.misses=0
    this.last=now
    if(!this.slow || this.revision<0 || (!acting.size&&!this.markerChange())) this.idle=seconds
    else if(acting.size&&!this.actors) {
      // Include the prior resting pose before the first animated pose is set.
      matrix.copy(this.view)
      this.area=this.bounds(acting)
    }
    return this.idle
  }

  render(acting:Map<string,Frame>,tracking:boolean) {
    const stage=this.stage
    const {scene,camera,renderer:r,width,height,markers}=stage
    if(!this.slow) return r.render(scene,camera)
    const ratio=tracking ? Math.min(this.ratio,510/Math.max(width,height)) : this.ratio
    if(r.getPixelRatio()!==ratio) {
      r.setPixelRatio(ratio)
      this.reset()
    }
    const revision=artRevision(), version=markers.mesh.material.map!.version
    const actors=[...acting.keys()].join('/')
    matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    const partial=!tracking && (acting.size>0 || this.markerChange()) && acting.size<=5 && this.view.equals(matrix)
      && this.revision===revision && (!this.actors || actors===this.actors)
    const area=!tracking && acting.size?this.bounds(acting):new Box2()
    const tile=partial?this.area.union(area):screen
    if(this.markers!==version) {
      if(partial) {
        highlights(this.squares,tile)
        highlights(markers.marked,tile)
      }
      this.squares=new Set(markers.marked)
      this.markers=version
    }
    this.area=area
    this.actors=actors
    this.revision=tracking?-1:revision
    this.view.copy(matrix)
    if(partial) {
      // Pad for the PCF filter, antialiasing and rounding to physical pixels.
      tile.expandByScalar(.044).intersect(screen)
      if(tile.isEmpty())return
      const x=Math.floor(width*(tile.min.x+1)/2),y=Math.floor(height*(tile.min.y+1)/2)
      r.setScissor(x,y,Math.ceil(width*(tile.max.x+1)/2)-x,Math.ceil(height*(tile.max.y+1)/2)-y)
      r.setScissorTest(true)
    }
    const hidden:Object3D[]=[]
    if(partial || tracking) {
      const bounds=new Box2()
      for(const [id,{model,shadow}] of stage.actors) {
        if(acting.has(id)||!model.root.visible) continue
        cover(model.root,bounds.makeEmpty(),this.key.position)
        cover(shadow,bounds,this.key.position)
        if(!bounds.expandByScalar(tracking?.12:.044).intersectsBox(tile)) {
          model.root.visible=shadow.visible=false
          hidden.push(model.root,shadow)
        }
      }
    }
    let frame:(()=>void)|undefined, hints:(()=>void)|undefined
    try{
      if(!partial){
        frame=clipFrame(r,stage.table.frame,camera)
        hints=clipHints(r,markers,camera)
      }
      r.render(scene,camera)
    }finally{
      hints?.()
      frame?.()
      if(partial)r.setScissorTest(false)
      for(const obj of hidden)obj.visible=true
    }
  }
}
