import type {Script} from './scripts'

/** Previous rounds on this board. Only accepted scripts cross the boundary.
 * Keep small sets of plain source strings so changing language works without
 * keeping actor objects, events, names or pictures from a finished game. */
export class RecentLines {
  private rounds:Set<string>[]=[]

  finish(lines:readonly {text:string}[]) {
    if(!lines.length)return
    this.rounds.unshift(new Set(lines.slice(-256).map(line=>line.text)))
    this.rounds.length=Math.min(this.rounds.length,3)
  }

  // 0 is entirely fresh. The most recently heard half of a conversation
  // decides its age. If every reading has played, prefer the oldest.
  last(script:Pick<Script,'line'|'reply'>){
    for(const [i,round] of this.rounds.entries()){
      if(round.has(script.line)||script.reply&&round.has(script.reply))return this.rounds.length-i
    }
    return 0
  }

  prefer(scripts:Script[],asides:Script[]):[Script[],Script[]]{
    if(!this.rounds.length)return [scripts,asides]
    const available=[...scripts,...asides]
    const least=Math.min(...available.map(s=>this.last(s)))
    const keep=(s:Script)=>this.last(s)===least
    return [scripts.filter(keep),asides.filter(keep)]
  }
}
