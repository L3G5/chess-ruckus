// Allow rehearsals against a local, unmodified checkout before wiring the
// routines into the game. Already integrated modules pass through untouched.
export function overlay(){
  return {name:'knight-hiccup',enforce:'pre',transform(code,id){
    if(id.endsWith('/src/art/show.ts')&&process.env.LIVE) {
      return code.replace('(span+(wideBishop?2.28:1.76))',"(span+(spec.role==='n'&&!spec.special&&moveVariant(spec)===6?3.31:spec.role==='n'&&!spec.special&&moveVariant(spec)===9?2.72:wideBishop?2.28:1.76))")
    }
    if(id.endsWith('/src/library/theatre.ts') && process.env.LENS){
      return code.replace('    if(this.street){', `    if(clip.id==='n6'){this.padding=3.1}
    if(clip.id==='n9'){this.padding=2.55;this.pivot.y+=.239}
    if(this.street){`)
    }
    if(code.includes('ru-knight-hiccup/'))return
    if(id.endsWith('/work/props/index.ts')){
      return "import {partyBlower,weathercock} from '../ru-knight-hiccup/props'\n"+code.replace(
        'const acts:Record<string,Builder> = {',"$&\n  'Polite hiccup':partyBlower,'Counting the corners':weathercock,")
    }
    if(id.endsWith('/work/ru-staging/props.ts')){
      return "import {presentKnight} from '../ru-knight-hiccup/staging'\n"+code.replace(
        'return presentInstrument(', 'return presentKnight(spec,t,pose,bearing)??presentInstrument(')
    }
    if(id.endsWith('/work/choreography/routines.ts')){
      return "import {politeHiccup,trueNorth} from '../ru-knight-hiccup/acting'\n"+code
        .replace("['Polite hiccup', 795, ({ p, t,","['Polite hiccup', 795, ({ p, s, t,")
        .replace(/    p\.stretch \+= \.341 \* hic[^]*?\n  }\],/, '    politeHiccup(p,s,t,hold,land,hic)\n  }],')
        .replace(/    p\.headYaw = \.514 \* s \* \(first - second\)[^]*?\n  }\],/,'    trueNorth(p,s,t)\n  }],')
    }
  }}
}
