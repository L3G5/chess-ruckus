import {testFoley} from '../ru-move-foley/test'
import {knightSounds} from './props'

testFoley('n',knightSounds,{
  1:[['ski',.302],['tips',.451],['binding',.602]],
  6:[['hic',.312],['redReed',.333],['glove',.455],['hic',.631],['blueReed',.651],['paperCurl',.719]],
  8:[['snare',.306],['snare',.367],['snare',.427],['snare',.489],['muteDrum',.587],['axle',.684]],
  9:[['axle',.221],['wind',.424],['axle',.524],['cockerel',.588]],
},[Math.sqrt(5)],'the skis, double hiccup, snare roll and weathercock')
