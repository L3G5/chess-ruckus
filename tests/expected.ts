import type {Role} from '../work/chess'

// Keep a separate inventory for regression tests. Every newly approved move
// needs a distinct path and score, four lines, six searches and a studio clip.
export const routinesByRole:Record<Role,number>={p:15,n:15,b:12,r:12,q:12,k:12}
export const ordinaryMoves=Object.values(routinesByRole).reduce((sum,n)=>sum+n,0)
export const cleanClips=483+ordinaryMoves
