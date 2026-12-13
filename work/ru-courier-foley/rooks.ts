import type { Book } from './index'

const A = -.32, K = .32

export const rooks = {
  arrivalR: [
    // Count three storeys softly. A coo from the third.
    [['ask','soft'], [.37,'knock',.11,.817,A], [.52,'knock',.097,1.021,A],
      [.67,'knock',.094,1.226,A], [1.44,'squeak',.088,1.437,-.462], [1.46,'felt',.091,1.184,A]],
    // A tries standing on tiptoe. A chandelier still trembles.
    [['call','flat'], [.419,'stamp',.128,.696,A], [.422,'wood',.112,.835,A],
      [1.24,'glass',.048,1.518,.356], [1.34,'glass',.041,1.208,.502]],
    // A tray on its way up to the roof.
    [['call','ask'], [.52,'ratchet',.07,.955,A], [.736,'glass',.047,.839,A],
      [.794,'glass',.055,1.259,A], [1.315,'glove',.071,.947,K]],
    // A tour group takes pictures, first far away, then uncomfortably close.
    [['ask','call'], [.496,'felt',.079,.829,-.656], [1.22,'shutter',.095,1.205,-.644],
      [1.374,'shutter',.118,1.031,-.389], [1.485,'shutter',.134,.932,-.084]],
    // A castle for one. K hugs himself.
    [['call','ask'], [.532,'wood',.116,.781,A], [1.217,'glove',.066,1.092,.461],
      [1.366,'felt',.077,.934,K], [1.388,'hinge',.035,1.445,K]],
    // The sock is very far away.
    [['ask','snap'], [.5,'glove',.071,1.313,K], [1.24,'ascend',.03,1.037,A],
      [1.445,'reverse',.031,1.645,-.677]],
  ],
  repeatR: [
    // The third storey coos. Two bites out of number four.
    [['ask','pair'], [.47,'knock',.124,1.226,A], [.68,'squeak',.087,1.437,-.462],
      [1.143,'ratchet',.081,1.567,A], [1.34,'clap',.122,1.362,A], [1.417,'wood',.133,1.519,A]],
    // The crystals come first this time. K dangles.
    [['call','wait'], [.375,'glass',.065,1.518,.356], [.47,'glass',.058,1.208,.502],
      [.635,'glass',.05,1.518,.192], [1.226,'hinge',.047,.795,K]],
    // The tray comes down, to the ticking of a clock.
    [['flat','ask'], [.411,'glass',.056,1.259,A], [.53,'glass',.066,.839,.064],
      [.72,'knock',.1,1.677,K], [1.114,'knock',.098,1.677,K], [1.472,'knock',.111,1.677,K]],
    // One tourist follows K into the bath.
    [['tell','call'], [.517,'shutter',.092,1.205,-.644], [.64,'shutter',.101,1.031,-.389],
      [1.263,'clap',.119,.961,K], [1.314,'paper',.085,.72,.506], [1.472,'cork',.092,1.665,.602]],
    // Two squeezes, each a little tighter.
    [['ask','soft'], [1.183,'felt',.085,.934,.115], [1.203,'hinge',.039,1.445,.115],
      [1.404,'felt',.078,1.076,-.021], [1.424,'hinge',.041,1.661,-.021]],
    // The whistle comes all the way down to K’s ankle.
    [['ask','flat'], [.447,'reverse',.031,1.645,-.677], [1.19,'descend',.026,1.075,.073],
      [1.425,'felt',.072,1.317,K], [1.44,'knock',.101,.92,K]],
  ],
  entryCheckR: [
    // The tower turns ninety degrees. The footprint is identical.
    [['ask','flat'], [.592,'stamp',.108,.857,-.402], [1.258,'skid',.04,.672,-.29],
      [1.456,'stamp',.108,.857,-.402]],
    // The slab falls on the wrong side.
    [['call','snap'], [.59,'air',.056,.761,.592], [1.237,'wood',.086,.833,-.526],
      [1.249,'stamp',.116,.721,-.526], [1.339,'knock',.074,.89,-.429]],
    // The lift opens, sticks and opens a tiny bit more.
    [['call','pair'], [.194,'glass',.056,.978,A], [.523,'reel',.078,.928,-.064],
      [1.313,'hinge',.042,.849,.143], [1.441,'shutter',.108,.931,.14]],
    // One little porch on K’s foot. The rest is still coming.
    [['call','flat'], [.406,'knock',.109,1.317,.161], [.652,'wood',.092,.971,.453],
      [1.256,'air',.05,.81,A], [1.317,'ratchet',.066,.654,A], [1.379,'hinge',.03,.624,A]],
    // One knock on each of four corners.
    [['ask','wait'], [.672,'glove',.078,1.419,K], [1.104,'knock',.113,.864,-.513],
      [1.218,'knock',.11,.986,-.16], [1.332,'knock',.112,1.195,-.109], [1.446,'knock',.122,1.046,-.494]],
    // The reversing signal backs away from the king.
    [['ask','tell'], [.457,'reverse',.038,.938,-.185], [.853,'reverse',.035,.938,-.357],
      [1.18,'glove',.065,1.214,K], [1.225,'reverse',.027,.938,-.487], [1.514,'reverse',.02,.938,-.688]],
  ],
} satisfies Partial<Book>
