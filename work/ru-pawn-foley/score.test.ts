import {testFoley} from '../ru-move-foley/test'
import {pawnSounds} from './props'

testFoley('p',pawnSounds,{
  4:[['yap',.239],['squawk',.535]],
  5:[['pleats',.275],['ribbon',.402],['pleats',.63],['glove',.784]],
  8:[['teaBell',.325],['ironDrop',.719]],
  11:[['doorTrack',.208],['doorTrack',.499],['liftChime',.799]],
},[1,2],'the horn, bow, two weights and doors')
