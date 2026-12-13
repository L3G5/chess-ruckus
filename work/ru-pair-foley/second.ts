import type {Score} from '../foley/score'

// Keep the setup well to the left or right of the other actor. Pan only
// the brief contacts at mid-board. The two performers are heard moving
// out again in opposite directions on the last wrist-flick or sidestep.
export function payroll(s:Score,side:number){
  s.accent('fist',.232,.181,1.05,-side)
  s.accent('fist',.361,.193,1.29,side)
  s.accent('payslip',.456,.172,1.11,-side)
  s.accent('watchTick',.467,.097,1.08,-side)
  s.accent('payslip',.536,.142,1.41,-side)
  s.accent('payslip',.605,.192,.92,-side)
  s.accent('pebble',.648,.171,1.16,side)
  s.accent('paper',.795,.114,.74,-side)
  s.accent('payslip',.89,.144,1.45,-side)
}

export function river(s:Score,side:number){
  s.accent('air',.244,.141,.99,-side)
  s.accent('latch',.394,.127,1.53,side)
  s.accent('tautLine',.474,.204,1,0)
  s.accent('wetFin',.537,.208,1.19,side)
  s.accent('wetFin',.618,.149,.93,side)
  s.accent('glove',.712,.091,1.19,-side)
  s.accent('string',.843,.079,1.33,-side)
}

export function ballroom(s:Score,side:number){
  s.accent('glove',.292,.156,1.33,0)
  s.accent('fringe',.353,.123,.88,side)
  s.accent('feltStep',.39,.131,.9,-side)
  s.accent('storey',.459,.187,.88,side)
  s.accent('storey',.522,.153,1.23,side)
  s.accent('liftChime',.522,.122,1.31,side)
  s.accent('air',.591,.087,1.27,-side)
  s.accent('roundDoor',.698,.203,.87,side)
  s.accent('string',.862,.104,1.125,-side)
}

export function ground(s:Score,side:number){
  s.accent('micSwitch',.158,.121,1.4,side)
  s.accent('glove',.291,.116,1.37,-side)
  s.accent('crossWands',.404,.237,1.09,side)
  s.accent('wind',.499,.137,1.4,0)
  s.accent('velvetSeat',.541,.191,.87,side)
  s.accent('launchPad',.561,.171,1,side)
  s.accent('launchPad',.646,.091,1.65,side)
  s.accent('knuckle',.847,.149,1.22,-side)
}

export function perfume(s:Score,side:number){
  s.accent('glass',.171,.084,1.21,-side)
  s.accent('atomizer',.317,.137,1.41,-side)
  s.accent('noseful',.347,.116,1.34,side)
  s.accent('levelBubble',.389,.123,1.51,-side)
  s.accent('atomizer',.439,.226,.88,0)
  s.accent('noseful',.5,.17,.87,side)
  s.accent('petals',.535,.124,1.15,side)
  s.accent('feltStep',.58,.14,1.25,side)
  s.accent('feltStep',.655,.117,1.53,side)
  s.accent('petals',.708,.074,1.54,side)
}
