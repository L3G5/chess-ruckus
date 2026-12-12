import { writeFileSync } from 'node:fs'
import { Hz } from '../foley/instruments'
import { excerpt } from '../foley/score'
import { stereo } from '../ru-finale-foley/mix'
import { shows } from './rehearsal'

// Three conversations, then their returns. This leaves two other stories
// between the first hearing and the reminder, as might happen on a board.
const program=shows(42,'board')
const selection = [
  'court/Nell','medieval/Basil','modern/Gus',
  'medieval/Art','modern/Lena','court/Bolts',
  'modern/Hector','court/Dolly','medieval/Velvet',
]
const plays=process.argv.includes('--full') ? program : selection.map(id=>program.find(p=>p.id===id)!)
const track:string[]=[]
let frame=0
for (const voices of [true,false]) for(let i=0;i<plays.length;i+=3){
  for(const solo of [false,true])for(const show of plays.slice(i,i+3)){
    const third=show.beats[2]
    const from=solo ? third.start : 0
    const duration=solo ? third.duration : third.start
    const [a,b]=show.cast
    const score=excerpt(show.mix(voices),from,duration)
    const channels=stereo(score,0)
    const frames=Math.round(Hz*duration/1000)+.17*Hz
    const pcm=Buffer.alloc(4*frames)
    for(const [side,data] of channels.entries())for(let j=0;j<data.length;j++)
      pcm.writeInt16LE(Math.round(data[j]*32767*3),4*j+side*2)
    track.push([(frame/Hz).toFixed(3),voices?'voice':'mime',show.id,solo?'solo':a.name+' + '+b.name].join(' '))
    process.stdout.write(pcm)
    frame+=frames
  }
}
track.push((frame/Hz).toFixed(3)+' seconds')
writeFileSync(new URL('./preview.log',import.meta.url),track.join('\n')+'\n')
