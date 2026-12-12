import { changed } from './load'
import {
  MeshPhongMaterial, SRGBColorSpace, TextureLoader, type Texture,
} from 'three'

let timber:Texture | undefined
export function woodMap() {
  if(!timber) {
    timber=new TextureLoader().load(import.meta.env.BASE_URL+'art/woods.webp',changed)
    timber.colorSpace=SRGBColorSpace
    timber.anisotropy=8
  }
  return timber
}

const finishes = new Map<string, MeshPhongMaterial>()
/** A satin varnish, with a long reflected window strip, a second softbox
 * and the warm light on the opposite edge from the candle. Wood grain is
 * sampled in local coordinates, so the grain moves with the piece. */
export function finish(kind:'wood'|'frame'|'brass') {
  let mat=finishes.get(kind)
  if(mat) return mat
  const brass=kind==='brass'
  mat=new MeshPhongMaterial({
    vertexColors:true, specular:brass?0xf3c771:kind==='frame'?0x5c4134:0x7f7166,
    shininess:brass?58:kind==='frame'?42:35,
  })
  mat.customProgramCacheKey=()=>kind
  mat.onBeforeCompile=shader=>{
    shader.uniforms.lumber={value:woodMap()}
    shader.vertexShader='varying vec3 vTimber;\n'+shader.vertexShader
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n vTimber = position;')
    shader.fragmentShader='varying vec3 vTimber;\n uniform sampler2D lumber;\n'+shader.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        ${brass?'':kind==='frame'?`
        float a = max(abs(vTimber.x),abs(vTimber.z));
        float t = abs(vTimber.x)>abs(vTimber.z)?vTimber.z:vTimber.x;
        vec2 sampleAt = vec2((t+4.55)/9.1, .1+.24*(a-3.87)-vTimber.y*.29);
        vec3 oak = texture2D(lumber, sampleAt).rgb;
        diffuseColor.rgb *= mix(vec3(1.),oak*vec3(5.9,14.,25.),.77);
        `:`
        vec2 sampleAt = vec2(.53 + vTimber.y*.37 + vTimber.z*.084,
          .27 + vTimber.x*.31 + vTimber.z*.232 + .075*vTimber.y);
        vec3 grain = texture2D(lumber,sampleAt).rgb;
        diffuseColor.rgb *= clamp(vec3(.68)+grain.r*1.98,.72,1.64);
        `}
      `)
      .replace('#include <opaque_fragment>', `
        vec3 eye = normalize(vViewPosition);
        vec3 refl = reflect(-eye,normal);
        float facing = clamp(dot(normal,eye),.0,1.);
        float fresnel = pow(1.-facing,3.);
        float windowL = smoothstep(.72,.995,dot(refl,normalize(vec3(-.66,.56,.63))));
        float windowR = smoothstep(.82,.997,dot(refl,normalize(vec3(.88,.37,-.28))));
        float sky = smoothstep(.2,.9,refl.y);
        vec3 reflected = vec3(.68,.78,1.) * (windowR*.54+.12*sky) +
            vec3(1.,.76,.44) * windowL*.64 + vec3(.98,.76,.49) * max(-refl.x,0.)*.12;
        ${brass?`
        outgoingLight *= .64;
        outgoingLight += diffuseColor.rgb * (reflected*2.4+fresnel*.54+.11);
        `:`
        outgoingLight += reflected * (.14+.48*fresnel) + fresnel*vec3(.048,.038,.034);
        `}
        #include <opaque_fragment>
      `)
  }
  finishes.set(kind,mat)
  return mat
}
