import type { Book } from './index'

const A = -.32, K = .32

export const knights = {
  arrivalN: [
    // A sniff from K. A rolls through two swathes of grass.
    [['pair','flat'], [.68,'air',.062,1.484,K], [1.24,'felt',.091,.895,-.489],
      [1.41,'paper',.079,.743,-.202]],
    // The pocket stretches. K checks for a split seam.
    [['call','ask'], [.51,'felt',.077,.798,A], [.694,'hinge',.041,1.127,A],
      [1.31,'glove',.074,1.143,K]],
    // Reins tug left, then right. A tries to steer straight.
    [['call','wait'], [.57,'glass',.062,.872,-.484], [.658,'glass',.052,1.09,-.184],
      [1.305,'skid',.054,.89,A]],
    // The hoof signs in two strokes, then lifts.
    [['ask','tell'], [.48,'felt',.073,1.066,K], [1.15,'skid',.044,1.31,-.412],
      [1.32,'skid',.047,1.58,-.186], [1.422,'knock',.118,.951,-.18]],
    // A ribbon rustles, a medal rings. Then a snip behind the ears.
    [['ask','flat'], [.53,'paper',.109,1.31,-.207], [1.145,'glass',.071,1.36,A],
      [1.44,'shutter',.13,1.716,-.51]],
    // A clears the fence. The gate still swings.
    [['call','wait'], [.47,'air',.055,.955,A], [.719,'wood',.126,.914,A],
      [1.28,'hinge',.043,.761,-.513]],
  ],
  repeatN: [
    // Same sniff in the other direction. Brush the clover off K.
    [['call','ask'], [.46,'air',.057,1.484,A], [1.19,'glove',.07,1.26,.205],
      [1.276,'paper',.079,.743,.453], [1.47,'glove',.073,1.434,.307]],
    // The pocket creak moves down into one trouser leg.
    [['ask','after'], [.55,'hinge',.037,1.127,K], [1.18,'felt',.078,.798,A],
      [1.305,'hinge',.041,.849,A], [1.46,'wood',.11,1.019,-.433]],
    // Rein jingle. A sharp turn towards the palace.
    [['call','pair'], [.47,'glass',.058,.872,-.484], [.558,'glass',.048,1.09,-.184],
      [1.32,'knock',.107,1.214,.039], [1.404,'skid',.042,.809,.397]],
    // Same two strokes, this time on the royal brow.
    [['call','ask'], [.56,'knock',.115,.951,A], [1.19,'skid',.047,1.31,.182],
      [1.36,'skid',.043,1.58,.432], [1.47,'felt',.072,1.322,K]],
    // The scissors are out of reach. A salutes the new medallist.
    [['ask','flat'], [.51,'shutter',.114,1.716,-.517], [1.304,'glass',.059,1.36,-.58],
      [1.434,'glove',.077,1.459,A], [1.47,'wood',.119,1.237,A]],
    // The gate swings once more. Two knocks on empty air.
    [['ask','after'], [.55,'hinge',.044,.761,-.513], [1.16,'knock',.117,.798,.021],
      [1.32,'knock',.092,.798,.021], [1.46,'air',.047,1.316,.182]],
  ],
  entryCheckN: [
    // From neigh to bark.
    [['call','ask'], [.54,'hic',.082,1.23,A], [.692,'hinge',.048,1.391,A],
      [1.48,'yap',.088,.849,A], [1.495,'knock',.123,.879,A]],
    // K stops a shoe. A claims the ringing end.
    [['snap','wait'], [.43,'knock',.099,.9,.068], [.439,'glass',.053,.725,.068],
      [1.18,'glove',.07,.892,A], [1.33,'glass',.051,1.45,A]],
    // K slams the barrier down. A raises it.
    [['call','call'], [.58,'stamp',.112,.738,K], [.659,'knock',.084,.822,K],
      [1.28,'ratchet',.05,1.16,A], [1.426,'ascend',.028,.887,A]],
    // A bow, then front and back pairs of clopping hooves.
    [['ask','tell'], [.49,'glove',.067,.933,A], [1.17,'knock',.109,.879,-.227],
      [1.238,'wood',.107,1.044,-.433], [1.39,'knock',.107,.879,-.227], [1.458,'wood',.107,1.044,-.433]],
    // K scratches out a ticket. A dictates a three-part number plate.
    [['snap','pair'], [.48,'paper',.074,1.04,K], [.558,'skid',.033,1.517,K],
      [1.18,'reverse',.029,.876,A], [1.312,'reverse',.029,1.168,A], [1.437,'reverse',.026,1.314,A]],
    // A lands. A string of bells carries on without the horse.
    [['call','flat'], [.35,'stamp',.125,.731,.152], [.395,'felt',.062,.849,K],
      [.64,'glass',.055,1.435,-.114], [.85,'glass',.039,1.297,-.402], [1.24,'glass',.029,1.166,-.684]],
  ],
} satisfies Partial<Book>
