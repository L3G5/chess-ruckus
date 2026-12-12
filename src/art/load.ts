/** Static boards redraw when their last requested map arrives, even on a cold cache. */
let serial=0
export const artRevision=()=>serial
export function changed(){ serial++ }
