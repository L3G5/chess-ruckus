import type { Book } from './index'

const A = -.32, K = .32

export const pawns = {
  arrivalP: [
    // A tight crown comes loose.
    [['ask','wait'], [.55,'glove',.075,1.5,K], [1.18,'skid',.043,1.29,K],
      [1.31,'glass',.068,1.16,K]],
    // All three steps on the same foot.
    [['call','ask'], [.34,'glove',.059,1.298,A], [.34,'wood',.13,1.217,-.415], [.61,'wood',.127,1.217,-.415],
      [.88,'wood',.134,1.217,-.415]],
    // The box rattles in three dimensions.
    [['ask','flat'], [.57,'paper',.116,1.274,.024], [1.27,'knock',.116,1.352,-.419],
      [1.36,'cork',.111,1.243,-.225], [1.43,'knock',.098,1.352,-.441]],
    // A heel clicks. The backward step refuses to start.
    [['ask','pair'], [.51,'knock',.118,1.137,A], [1.34,'skid',.055,1.422,A], [1.51,'stamp',.117,1.214,A]],
    // A button swings under the pawn.
    [['ask','tell'], [.45,'hinge',.047,1.567,-.495], [.83,'hinge',.042,1.398,-.15],
      [1.26,'hinge',.04,1.567,-.453], [1.47,'cork',.104,1.562,A]],
    // The whistle offstage accepts a kiss.
    [['ask','call'], [.548,'ascend',.028,1.06,-.657], [.624,'reverse',.031,1.68,-.657],
      [1.42,'cork',.111,1.667,A], [1.48,'air',.048,1.373,-.517]],
  ],
  repeatP: [
    // The same crown travels from K to A.
    [['ask','snap'], [.47,'glass',.058,1.16,K], [1.27,'skid',.049,1.29,.05],
      [1.42,'glass',.06,1.16,A], [1.42,'knock',.094,1.49,A]],
    // Two feet, still on the left.
    [['call','wait'], [.54,'glove',.071,1.27,A], [1.15,'wood',.128,1.217,-.415],
      [1.36,'wood',.126,1.217,-.502]],
    // The envelope seals from the inside.
    [['call','ask'], [.47,'paper',.103,1.274,.032], [.68,'felt',.081,1.06,-.099],
      [1.31,'cork',.14,1.243,-.122]],
    // A familiar order. No stamp of approval.
    [['ask','wait'], [1.11,'knock',.112,1.137,K], [1.28,'skid',.055,1.422,A],
      [1.4,'felt',.081,.912,A]],
    // Only half a swing before a thread snaps taut.
    [['ask','flat'], [.47,'hinge',.045,1.567,-.495], [.66,'shutter',.104,1.277,A],
      [1.335,'string',.055,1.875,A], [1.39,'felt',.082,1.15,A]],
    // The fan has a spout. Steam keeps the pitch of the whistle.
    [['ask','wait'], [.548,'ascend',.027,1.06,-.657], [.624,'reverse',.03,1.68,-.657],
      [1.19,'air',.06,1.11,-.427], [1.236,'reverse',.03,1.68,-.427], [1.34,'glass',.042,.93,-.427]],
  ],
  entryCheckP: [
    // A pea springs out from under the mattress.
    [['call','flat'], [.497,'cork',.117,1.73,.059], [1.269,'spring',.05,1.382,A],
      [1.46,'felt',.066,.781,A]],
    // The royal feet start running before the pawn finishes.
    [['snap','call'], [.41,'felt',.07,.924,.193], [.65,'glove',.065,1.133,.463],
      [1.12,'wood',.114,.968,.267], [1.29,'wood',.1,1.057,.442], [1.42,'wood',.081,1.162,.675]],
    // A request for a hug. A very audible gulp.
    [['soft','after'], [.56,'glove',.083,1.174,A], [1.21,'hic',.095,.804,K],
      [1.31,'cork',.126,.857,K]],
    // Half a biscuit goes one way, check goes the other.
    [['ask','pair'], [.57,'paper',.102,1.426,K], [1.16,'clap',.139,1.482,.04],
      [1.164,'cork',.103,1.74,-.012], [1.38,'knock',.129,1.02,K]],
    // Two inviting pats, one on each knee.
    [['call','snap'], [1.27,'clap',.123,.87,.185], [1.28,'felt',.057,1.162,.185],
      [1.47,'clap',.119,.964,.454], [1.48,'felt',.056,1.267,.454]],
    // One cheek. Two fingers asking for the next.
    [['call','ask'], [.384,'clap',.087,1.31,K], [.5,'glove',.066,1.159,K],
      [1.345,'reverse',.033,1.23,-.257], [1.432,'reverse',.031,1.5375,-.182]],
  ],
} satisfies Partial<Book>
