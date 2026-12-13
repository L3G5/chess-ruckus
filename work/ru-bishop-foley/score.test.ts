import {testFoley} from '../ru-move-foley/test'
import {bishopSounds} from './props'

testFoley('b',bishopSounds,{
  2:[['flare',.19],['floorProbe',.5],['floorProbe',.7],['brassReply',.8]],
  3:[['polish',.22],['polish',.36],['glint',.42],['flare',.58],['twirl',.68],['twirl',.82]],
  8:[['wool',.189],['fringe',.411],['earPop',.529],['whisper',.618],['wool',.741]],
  11:[['flare',.203],['gasp',.309],['plinth',.507],['plinth',.653],['glint',.782]],
},[1,2,4,7].map(n=>n*Math.SQRT2),'the ear trumpet, halo, mittens and statue')
