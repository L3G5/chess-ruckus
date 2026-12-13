import type { Book } from './index'

const A = -.32, K = .32

export const queens = {
  arrivalQ: [
    // A mosquito sings over the solo. K applauds the higher note.
    [['wait','flat'], [.697,'reverse',.038,1.45,-.192], [.831,'reverse',.031,1.8125,.154],
      [1.316,'clap',.138,1.171,K]],
    // Folds of the train disappear off the left edge.
    [['ask','call'], [.447,'glove',.069,.87,.214], [.628,'felt',.076,.811,-.134],
      [.807,'paper',.068,.924,-.381], [1.445,'air',.048,.986,-.679]],
    // The first bow rebounds. The second is harder work.
    [['ask','wait'], [.405,'hinge',.042,.94,K], [.626,'spring',.055,1.184,K],
      [1.274,'hinge',.047,.762,K]],
    // One door opens. The rest answer in pairs.
    [['ask','wait'], [.469,'shutter',.123,.85,K], [1.312,'ratchet',.079,.935,-.622],
      [1.381,'ratchet',.07,1.163,-.356], [1.45,'ratchet',.069,1.456,-.048]],
    // A sniffs. The flower heads close like a trap.
    [['call','wait'], [.633,'paper',.09,.958,-.083], [1.204,'air',.068,1.533,A],
      [1.397,'shutter',.118,1.396,-.087]],
    // A little flourish, then K makes a heroic effort.
    [['wait','pair'], [.174,'string',.048,1.25,A], [.279,'string',.048,1.875,A],
      [1.24,'glove',.069,1.167,.182], [1.347,'hinge',.039,.798,.171]],
  ],
  repeatQ: [
    // A stays K’s hand. This time the mosquito holds the high note for the duet.
    [['ask','wait'], [.494,'reverse',.036,1.45,-.192], [.628,'glove',.074,1.117,.134],
      [1.5,'reverse',.036,1.8125,-.172], [1.594,'reverse',.028,1.8125,-.098]],
    // One tug and a yelp from the other board.
    [['ask','tell'], [.53,'felt',.089,.811,.196], [1.281,'paper',.079,.924,.106],
      [1.369,'string',.047,1.5,-.339], [1.547,'yap',.067,1.391,-.698]],
    // The spring sticks halfway up.
    [['wait','flat'], [.592,'hinge',.039,.94,K], [1.176,'spring',.042,1.184,K],
      [1.293,'ratchet',.057,.867,K], [1.388,'knock',.099,.837,K]],
    // All exits now lead to one door on the right.
    [['wait','after'], [.267,'ratchet',.061,.935,-.622], [.433,'ratchet',.063,1.163,-.356],
      [.602,'ratchet',.069,1.456,-.048], [1.204,'shutter',.116,.85,K], [1.321,'wood',.126,.765,K]],
    // Same sniff. Someone shakes the leaves from inside.
    [['ask','snap'], [.463,'paper',.084,.958,-.083], [.701,'air',.053,1.533,A],
      [1.333,'felt',.065,1.305,-.086], [1.429,'paper',.093,1.536,-.061]],
    // Same flourish in reverse. K jumps into A’s arms.
    [['wait','call'], [.174,'string',.044,1.875,A], [.279,'string',.043,1.25,A],
      [1.194,'air',.051,1.137,.117], [1.357,'felt',.071,.901,-.18],
      [1.367,'wood',.084,.811,-.18], [1.425,'hinge',.036,1.377,-.18]],
  ],
  entryCheckQ: [
    // Sweep the curtain back. K scrabbles around for an exit.
    [['wait','flat'], [.274,'glove',.067,.977,-.417], [.425,'air',.047,.846,-.11],
      [1.287,'ratchet',.073,1.233,.416], [1.417,'shutter',.112,1.349,.547]],
    // A reaches farther and farther past K.
    [['call','wait'], [.54,'glove',.066,1.017,.285], [1.197,'reel',.062,.971,-.189],
      [1.329,'ascend',.027,.921,.457], [1.485,'cork',.089,1.359,.621]],
    // K cuts off the warmup and rocks two children back to sleep.
    [['wait','snap'], [.439,'string',.048,1.25,A], [.538,'felt',.093,.937,.043],
      [1.196,'hinge',.034,1.39,.173], [1.411,'hinge',.036,1.39,.472]],
    // An answering chord from guards at either gate.
    [['call','soft'], [.538,'knock',.124,.883,K], [1.191,'glove',.068,1.278,A],
      [1.443,'string',.046,1.25,-.644], [1.491,'string',.044,1.5,.644]],
    // The line opens down the middle.
    [['ask','wait'], [.603,'knock',.108,1.015,.151], [1.174,'air',.062,1.106,.061],
      [1.26,'skid',.042,1.42,-.524], [1.34,'skid',.036,1.813,.618]],
    // Lips purse for a kiss. A cuff stops them short.
    [['wait','ask'], [.332,'glove',.078,1.453,-.155], [.711,'air',.057,1.329,.174],
      [.806,'felt',.084,1.218,.117]],
  ],
} satisfies Partial<Book>
