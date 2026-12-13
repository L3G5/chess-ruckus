import type {Script} from '../writers-room/scripts'

/** The number identifies the speaker of the setup. Both languages always
 * share a gesture, speaker order and content rating. */
export type Exchange=readonly [0|1,string,string,string,string,'language'?]
export function dialogue(row:Exchange):Script{
  return {lead:row[0]?'other':'actor',line:row[2],reply:row[4],
    ...(row[5]==='language'?{language:true}:{})}
}

export function registerLines(target:Record<string,string>,rows:readonly Exchange[]){
  for(const [,a,b,c,d] of rows){
    target[b]=a
    target[d]=c
  }
}
