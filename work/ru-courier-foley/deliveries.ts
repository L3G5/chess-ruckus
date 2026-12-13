import type { Book } from './index'

const A = -.32, K = .32

// Each visitor brings back a pitch from the corresponding 'deliver' scene.
// The visitor may be any of the five roles, including the long singing part.
export const deliveries = {
  deliverAgain: [
    // The saucepan rings in the question. The smaller lid spins to a stop.
    [['ask','wait'], [.46,'knock',.106,.74,K], [.463,'glass',.058,.67,K],
      [1.12,'ratchet',.06,.79,A], [1.19,'glass',.052,1.005,A], [1.34,'glass',.038,1.005,-.4]],
    // Wallpaper unrolls. The last two flowers go crunch, crunch.
    [['ask','tell'], [.62,'paper',.101,.95,K], [1.31,'clap',.088,1.29,A],
      [1.32,'paper',.068,1.48,A], [1.49,'clap',.108,1.29,A], [1.5,'paper',.083,1.57,A]],
    // The hiding place empties in a hurry. The wall calls back.
    [['wait','call'], [.58,'felt',.101,.84,.55], [.72,'wood',.105,.95,K],
      [1.49,'squeak',.063,1.19,.661], [1.51,'air',.042,1.06,.67]],
    // A latch opens. Two tiny snores leak out before the case shuts.
    [['ask','after'], [.51,'shutter',.128,.91,K], [.706,'hum',.078,1.314,-.074],
      [.89,'hum',.052,1.47,-.245], [1.16,'felt',.085,.863,A], [1.18,'stamp',.088,.84,A]],
    // This time the fall stops in midair, with a nose between two fingers.
    [['pair','wait'], [.42,'air',.06,.87,A], [.67,'felt',.068,.86,.021],
      [.68,'cork',.098,1.483,.021], [.736,'skid',.036,1.651,.021]],
    // The king has no use for that exact pair of palace keys.
    [['wait','flat'], [.49,'ratchet',.067,1.58,A], [.554,'glass',.055,1.29,A],
      [.654,'glass',.042,1.62,A], [1.16,'hinge',.04,.97,K], [1.49,'stamp',.105,.86,.598]],
    // The fishing reel disappears over the far edge of the board.
    [['wait','after'], [1.16,'reel',.101,.85,.52], [1.37,'reel',.081,1.44,.64],
      [1.46,'string',.055,1.5,.674]],
    // The surf travels inward. So does the rumbling.
    [['soft','after'], [.51,'paper',.06,.84,-.58], [.59,'air',.049,.67,-.5],
      [1.24,'air',.05,.67,K], [1.253,'grunt',.068,.79,K], [1.36,'hinge',.025,.582,K]],
  ],
  // The promotion could have been to any piece. No identifying fanfare.
  crownBack: [
    // A backs up by force of habit. A heel hits the brake.
    [['call','soft'], [.312,'wood',.11,1.19,-.166], [.533,'wood',.116,1.158,-.374],
      [.663,'skid',.051,1.199,-.484], [.75,'knock',.107,.977,-.527]],
    // A receives a salute and remembers to return it.
    [['ask','snap'], [.393,'glove',.075,1.214,K], [.424,'shutter',.109,1.218,K],
      [1.383,'glove',.073,1.362,A], [1.414,'shutter',.114,1.569,A]],
    // The jam jar rattles just out of reach.
    [['ask','flat'], [1.157,'hinge',.048,1.392,A], [1.287,'ratchet',.083,1.534,-.381],
      [1.326,'glass',.059,1.324,-.381], [1.472,'glass',.043,1.337,-.381]],
    // A single coin. A purse snaps shut.
    [['ask','wait'], [.486,'glass',.062,1.516,A], [.619,'knock',.11,1.346,A],
      [1.222,'felt',.08,1.026,K], [1.29,'shutter',.119,1.162,K]],
    // A brief career climbing up and being carried down.
    [['pair','tell'], [.378,'string',.041,1,K], [.489,'string',.044,1.25,K],
      [.6,'string',.045,1.5,K], [1.28,'descend',.024,.936,.071], [1.396,'glove',.065,.879,A]],
    // K asks A to roar. A tiny body rattles the floor.
    [['call','tell'], [.576,'felt',.075,1.141,A], [1.389,'air',.047,1.363,A],
      [1.538,'grunt',.108,.58,A], [1.555,'stamp',.115,.67,-.177]],
  ],
} satisfies Partial<Book>
