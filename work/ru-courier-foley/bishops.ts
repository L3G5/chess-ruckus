import type { Book } from './index'

const A = -.32, K = .32

export const bishops = {
  arrivalB: [
    // One booted foot, one bare. The boot lands out of reach.
    [['ask','flat'], [.52,'wood',.13,.903,-.198], [.746,'skid',.047,1.674,-.442],
      [1.39,'stamp',.094,.857,-.685]],
    // Three cherries roll downhill and splat against one corner.
    [['call','pair'], [.58,'reel',.077,1.093,-.213], [.706,'cork',.099,1.427,.061],
      [.772,'cork',.104,1.304,.181], [.83,'cork',.09,1.201,.314], [1.37,'clap',.127,.912,.443]],
    // One hinge high, the latch very low.
    [['ask','tell'], [.61,'knock',.116,1.408,K], [1.285,'hinge',.056,1.237,-.146],
      [1.46,'shutter',.119,.857,-.468]],
    // A diagonal snip exposes an ear.
    [['ask','call'], [.48,'shutter',.129,1.512,-.097], [.517,'paper',.081,1.643,.222],
      [1.345,'glove',.09,1.452,.487]],
    // The last drop follows A sideways.
    [['call','flat'], [.483,'paper',.082,1.305,-.343], [.542,'cork',.099,1.832,-.412],
      [.674,'cork',.093,1.691,-.33], [1.27,'felt',.085,1.035,-.156], [1.459,'cork',.13,1.832,-.136]],
    // The hiss goes right past the listener.
    [['ask','soft'], [.708,'felt',.068,1.171,-.233], [.795,'glove',.06,1.341,.423], [1.339,'air',.053,1.281,.104],
      [1.492,'whisper',.086,1.172,.547]],
  ],
  repeatB: [
    // The returned boot thumps, the squeak goes to the other foot.
    [['call','wait'], [.486,'stamp',.111,.857,.038], [.674,'wood',.115,.903,-.442],
      [1.268,'skid',.044,1.674,-.198], [1.47,'wood',.09,.903,-.678]],
    // No cherries. A single heavy mass follows the same slope.
    [['tell','snap'], [.58,'reel',.06,1.093,-.213], [.736,'felt',.079,.724,.061],
      [1.285,'skid',.038,.826,.248], [1.37,'clap',.115,.912,.443]],
    // The other hinge groans under K.
    [['ask','pair'], [.57,'hinge',.039,1.237,-.146], [1.18,'glove',.071,.973,.219],
      [1.36,'hinge',.04,.824,.427]],
    // A snip a little higher than intended.
    [['ask','snap'], [.48,'shutter',.128,1.512,-.097], [.517,'paper',.087,1.643,.222],
      [1.295,'felt',.089,1.262,K], [1.46,'cork',.124,1.62,K]],
    // Same rain. A dives, one drop pops out of the puddle.
    [['ask','pair'], [.483,'paper',.066,1.305,-.343], [.542,'cork',.081,1.832,-.412],
      [.674,'cork',.074,1.691,-.33], [1.29,'air',.05,.833,A], [1.413,'clap',.11,.799,A],
      [1.507,'cork',.089,1.832,-.212]],
    // K stretches the ear to the middle and lets go.
    [['ask','wait'], [.45,'felt',.072,1.171,.516], [.668,'hinge',.043,1.516,K],
      [1.16,'spring',.048,1.721,.056], [1.32,'air',.044,1.281,.032]],
  ],
  entryCheckB: [
    // K traces a dogleg. A tears straight across it.
    [['call','flat'], [.414,'felt',.081,.863,.478], [.631,'felt',.08,1.153,.238],
      [1.305,'paper',.105,1.183,-.266], [1.403,'shutter',.105,1.633,.117]],
    // All the colour drains out of K.
    [['call','wait'], [.591,'string',.054,1.5,A], [1.197,'descend',.031,.958,K],
      [1.32,'air',.063,.792,K]],
    // A brush of grass reveals two royal footprints.
    [['snap','ask'], [.49,'glove',.076,.973,A], [1.17,'paper',.082,.839,-.098],
      [1.309,'wood',.092,.875,.217], [1.459,'wood',.087,.912,.412]],
    // K grabs a loose rail. It rattles back the length of the diagonal.
    [['call','flat'], [1.16,'glove',.073,1.037,K], [1.216,'ratchet',.073,.867,.177],
      [1.342,'knock',.108,.764,-.095], [1.456,'knock',.086,.868,-.363]],
    // K leans away. The luggage changes hands.
    [['ask','soft'], [.587,'felt',.085,.807,.487], [1.302,'shutter',.119,1.042,.039],
      [1.472,'stamp',.126,.894,A]],
    // The check lands on the far shoulder.
    [['call','pair'], [.468,'air',.059,1.194,-.131], [1.342,'cork',.129,.864,.514],
      [1.344,'felt',.072,.961,.514]],
  ],
} satisfies Partial<Book>
