// Rehearsal links. The transforms become no-ops when the imports are installed.
export function insert(){
  return {name:'rehearse-flying-lesson',enforce:'pre',transform(code,id){
    if(process.env.BASELINE||code.includes('ru-flying-lesson'))return
    if(id.endsWith('/work/encore/index.ts')){
      const start=code.indexOf("n: ['Flying lesson'")
      const end=code.indexOf('\n    b:',start)
      if(start<0||end<start)throw Error('Missing N × N encore')
      return "import {flyingLesson} from '../ru-flying-lesson'\n"+code.slice(0,start)+'n: flyingLesson,'+code.slice(end)
    }
    if(id.endsWith('/src/art/show.ts')){
      const check='if(this.mini||spec.captured||spec.special'
      const track='this.lens(focus,height+padding,clip.angle!,weight,clip.dialogue?this.captionBand:0)'
      if(!code.includes(check)||!code.includes(track))throw Error('Missing capture framing')
      return "import {isFlyingLesson,lessonRoom,lessonShot} from '../../work/ru-flying-lesson/framing'\n"+code
        .replace(check,'if(!this.mini&&move.from!==null&&isFlyingLesson(spec))return lessonRoom(stage,move.from,move.to)\n    '+check)
        .replace(track,'if(isFlyingLesson(spec))this.lens(...lessonShot(focus,height,clip.angle!,clock,t),clip.dialogue?this.captionBand:0)\n    else '+track)
    }
    if(id.endsWith('/work/props/captures.ts')){
      const entry='export const encores:Record<string,Props>={'
      if(!code.includes(entry))throw Error('Missing encore props')
      return "import {flyingLessonProps} from '../ru-flying-lesson/props'\n"+code.replace(entry,entry+'\n  nn:flyingLessonProps,')
    }
  }}
}
