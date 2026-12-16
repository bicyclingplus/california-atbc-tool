import util from 'util';

import {
  MODES,
  OUTCOMES,
  LOCATION_TYPES,
  ESTIMATES,
} from '../constants.js';

// OC_mok
// outcomes avoided per year
// (positive values are reduction)
const calc = (EO, NO) => {

  const OC = {};

  for(const m of MODES) {
    OC[m] = {};

    for(const o of OUTCOMES) {
      OC[m][o] = {};

      for(const k of ESTIMATES) {

        let total = 0;

        for(const j of LOCATION_TYPES) {

          // EO_moj
          // estimated existing outcome

          // NO_mojk
          // estimated new outcome

          total += EO[m][o][j] - NO[m][o][j][k]
        }

        OC[m][o][k] = total;
      }
    }
  }

  // console.log(util.inspect(OC, { showHidden: true, depth: null, colors: true }));

  return OC;
};

export {
  calc as default,
};
