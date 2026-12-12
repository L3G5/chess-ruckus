import type { Cue, Part } from './index'

function trail(first:number, peck:boolean, reverse=false): Cue[] {
  return Array.from({length:5}, (_,i) => {
    const x = (reverse ? 2-i : i-2) * .085
    return [first+i*.102,peck?'cork':'knock',peck?.092-i*.006:.07-i*.004,
      (peck?1.32:1.76)+i*.04,x]
  })
}

export const pawns = {
  // A little escaping steam reminds the audience what is under the arm.
  // The pan only comes out for the move ending. Its lid bounces twice.
  iron: {
    setup: [[.245,'opening',.132,1.03],[.467,'air',.071,1.63,-.19],[.707,'ending',.115,1.09]],
    middle: [[.339,'air',.074,1.63,-.16],[.489,'opening',.096,.94],[.703,'ending',.149,1.17]],
    move: [[.198,'opening',.124,.96],[.369,'air',.089,1.41,.17],
      [.546,'knock',.127,.72,.19],[.55,'glass',.077,.661,.19],[.703,'glass',.056,.686,.19]],
    take: [[.224,'opening',.13,1.14],[.391,'air',.075,1.63,-.16],
      [.558,'glove',.081,1.35,.23],[.726,'ending',.133,1.06]],
    taken: [[.212,'ending',.139,1.16],[.428,'air',.075,1.37,-.16],
      [.609,'stamp',.179,.83,-.04],[.613,'glass',.069,.58,-.04],[.751,'opening',.098,.83]],
  },
  salt: {
    setup: [[.178,'opening',.117,.95],[.3,'paper',.105,1.56,.19],[.488,'paper',.117,1.44,.19],
      [.531,'reel',.056,1.61,-.06],[.725,'ending',.093,.89]],
    middle: [[.298,'paper',.109,1.56,.19],[.423,'opening',.115,1.04],[.634,'glove',.078,1.35,-.19]],
    move: [[.188,'ending',.134,1.11],[.3,'paper',.108,1.56,.21],[.488,'paper',.097,1.44,.21],
      [.603,'reel',.059,1.19,-.09],[.746,'opening',.105,.86]],
    take: [[.224,'ending',.142,1.16],[.442,'felt',.098,1.34,.2],
      [.588,'paper',.135,.87,.21],[.677,'paper',.108,1.47,.2]],
    taken: [[.221,'ending',.14,1.14],[.402,'paper',.097,1.54,.17],
      [.511,'felt',.096,.86,.16],[.71,'opening',.1,.84]],
  },
  crumbs: {
    setup: [[.211,'opening',.127,1.03],[.275,'paper',.072,1.23,-.2],...trail(.39,false)],
    middle: [[.184,'opening',.134,1.16],...trail(.31,true),[.758,'ending',.127,.94]],
    move: [[.179,'opening',.1,.86],...trail(.31,true,true),[.535,'air',.083,1.51,.27]],
    take: [[.203,'ending',.129,1.06],...trail(.31,true),[.653,'glove',.081,1.31,.18]],
    taken: [[.213,'opening',.132,1.13],...trail(.31,true),
      [.588,'air',.109,1.14,-.21],[.75,'air',.08,1.21,.16]],
  },
} satisfies Part<'p'>

// The spring in the scales winds back when the knight leaves the floor.
// This pitch always means zero, however long the wait between turns.
const zero: Cue = [.391,'glass',.082,1.206,.07]
export const knights = {
  scales: {
    setup: [[.168,'opening',.125,.94],[.235,'ratchet',.084,1.28,.07],zero,
      [.459,'knock',.093,1.34,.17],[.647,'knock',.098,1.34,.17],[.729,'wood',.155,1]],
    middle: [[.221,'ending',.143,1.09],[.251,'reel',.078,1.09,.07],zero,
      [.579,'paper',.093,.98,-.18],[.729,'wood',.167,1],[.752,'ratchet',.075,1.31,.07]],
    move: [[.229,'air',.094,1.22],zero,[.487,'ending',.148,1.11],
      [.584,'skid',.072,.91,.21],[.729,'stamp',.178,.89],[.756,'knock',.091,1.14,-.06]],
    take: [[.213,'opening',.091,.91],zero,[.497,'clap',.104,1.36,.13],
      [.525,'cork',.081,.77,.12],[.729,'wood',.143,.91]],
    taken: [[.236,'ratchet',.091,1.24,.07],zero,[.586,'ending',.124,1.06],[.729,'felt',.083,.95]],
  },
  ice: {
    setup: [[.185,'opening',.126,1.13],[.364,'knock',.126,1.54,.19],
      [.503,'ascend',.041,1.14,.11],[.591,'wood',.167,.95]],
    middle: [[.198,'knock',.119,1.54,.19],[.344,'opening',.098,.89],[.584,'glove',.085,1.46,-.19]],
    move: [[.213,'opening',.107,.919],[.374,'knock',.091,1.54,.17],
      [.494,'string',.089,1.25,.17],[.588,'string',.084,1.875,.19],[.715,'ending',.125,1.12]],
    take: [[.195,'knock',.086,1.54,.19],[.378,'descend',.036,1.18,-.19],
      [.541,'ending',.132,1.16],[.674,'clap',.156,.72,-.26],[.68,'felt',.096,.98,-.26]],
    taken: [[.207,'ending',.134,1.07],[.417,'knock',.131,1.54,.14],
      [.494,'string',.085,1.25,.16],[.588,'string',.091,1.875,.17]],
  },
  elastic: {
    setup: [[.203,'opening',.116,.95],[.321,'spring',.063,1.04,-.13],
      [.549,'spring',.054,1.19,.13],[.727,'ending',.117,1.15]],
    middle: [[.182,'wood',.102,.98],[.321,'spring',.073,1.04,-.05],
      [.477,'knock',.141,1.07,.16],[.661,'ending',.113,.91]],
    move: [[.205,'opening',.112,.92],[.321,'spring',.059,1.04,-.14],
      [.436,'spring',.052,1.26,0],[.551,'spring',.046,1.54,.14],[.706,'ending',.144,1.11]],
    take: [[.258,'ending',.123,1.08],[.47,'stamp',.163,.86],[.487,'spring',.068,.77],
      [.654,'glove',.089,1.36,.2]],
    taken: [[.218,'opening',.116,1.01],[.321,'spring',.055,1.04],[.511,'cork',.106,1.36],
      [.546,'spring',.055,1.49],[.706,'ending',.095,.83]],
  },
} satisfies Part<'n'>

// The upper and lower rolls turn together, their paper arrives a little later.
const unroll: Cue[] = [[.217,'reel',.072,.94,-.13],[.345,'paper',.116,.87,.12]]
const comb: Cue = [.302,'ratchet',.095,1.58,-.13]

export const bishops = {
  paper: {
    setup: [...unroll,[.49,'clap',.096,1.21,-.04],[.698,'opening',.148,1.08]],
    middle: [[.175,'opening',.128,1.03],...unroll,[.543,'felt',.103,1.1,.17]],
    move: [...unroll,[.511,'ending',.12,.93],[.636,'hinge',.047,.98,.1]],
    take: [[.19,'opening',.124,1.04],[.276,'paper',.1,1.13,-.13],
      [.376,'wood',.108,1.28,-.09],[.483,'knock',.119,1.43,.07],[.59,'wood',.105,1.29,.14],
      [.714,'ending',.131,1.14]],
    taken: [[.201,'opening',.117,.89],[.361,'paper',.102,.88,-.07],
      [.609,'hinge',.055,.71,.08],[.783,'paper',.127,1.07,.04]],
  },
  china: {
    setup: [[.209,'glass',.071,1.17,-.11],[.314,'glass',.046,1.24,-.12],
      [.475,'opening',.119,.87],[.628,'glass',.064,1.17,-.11],[.733,'glass',.037,1.24,-.11]],
    // Keep the rhythm at the jaw after the hands have stopped.
    middle: [[.209,'glass',.071,1.17,-.11],[.314,'glass',.047,1.24,-.11],
      [.415,'opening',.121,1.11],[.524,'knock',.087,1.83],[.628,'knock',.095,1.78],
      [.733,'knock',.073,1.83]],
    move: [[.21,'opening',.106,.84],[.46,'glass',.114,1.17,-.11],[.47,'clap',.104,1.23,-.11],
      [.493,'glass',.077,1.54,-.03],[.534,'reel',.107,.81,-.12],[.689,'glass',.046,.82,-.1]],
    take: [[.209,'glass',.068,1.17,-.11],[.314,'glass',.048,1.24,-.11],
      [.528,'glove',.081,1.29,.17],[.683,'ending',.147,1.09]],
    taken: [[.209,'glass',.061,1.17,-.11],[.366,'opening',.123,1.06],
      [.573,'air',.069,.84],[.733,'glass',.049,1.24,-.11]],
  },
  barber: {
    setup: [[.171,'opening',.131,.94],comb,[.42,'shutter',.112,1.74,-.09],[.681,'ending',.115,1.1]],
    middle: [[.183,'opening',.12,1],comb,[.423,'shutter',.136,1.74,.11],
      [.586,'air',.062,1.41,.13],[.733,'felt',.079,1.49,.18]],
    move: [comb,[.468,'opening',.134,1.08],[.589,'string',.066,1.875,.18]],
    take: [[.163,'ending',.139,1.13],comb,[.423,'shutter',.134,1.74,-.11],
      [.733,'felt',.091,1.46,-.19]],
    taken: [[.228,'ending',.142,1.1],comb,[.48,'spring',.054,1.49,-.11],[.618,'spring',.052,1.62,.11]],
  },
} satisfies Part<'b'>
