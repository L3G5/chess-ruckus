import {testFoley} from '../ru-move-foley/test'
import {kingSounds} from './props'

testFoley('k',kingSounds,{
  2:[['medal',.184],['medal',.347],['decoration',.539],['grunt',.623],['medal',.754]],
  5:[['fringe',.132],['feltStep',.256],['galosh',.365],['feltStep',.476],['feltStep',.658]],
  7:[['compassTap',.162],['north',.415],['compassTap',.621],['compassTap',.733]],
  10:[['canopy',.213],['wind',.393],['inversion',.507],['canopy',.626]],
},[1,Math.SQRT2],'the medals, compass, boot and umbrella')
