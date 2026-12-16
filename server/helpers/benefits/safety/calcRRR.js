import util from 'util';

import {
  MODES,
  OUTCOMES,
  LOCATION_TYPES,
  ESTIMATES,
} from '../constants.js';

// RRR_mok
// relative risk reduction
const calc = (EO, NO, V_b, V_a) => {

  const RRR = {};

  for(const m of MODES) {
    RRR[m] = {};

    for(const o of OUTCOMES) {
      RRR[m][o] = {};

      for(const k of ESTIMATES) {

        let total_NO = 0;
        let total_EO = 0;

        for(const j of LOCATION_TYPES) {

          // volume of average daily users of mode m
          // after (a) project
          const V_a_mjk = V_a[m][j][k];

          if(V_a_mjk > 0) {

            // NO_mojk
            // estimated new outcome

            total_NO += NO[m][o][j][k] / V_a_mjk;
          }

          // volume of average daily users of mode m
          // at baseline b averaged over the project's
          // intersections
          const V_b_mj = V_b[m][j];

          if(V_b_mj > 0) {

            // EO_moj
            // estimated existing outcome

            total_EO += EO[m][o][j] / V_b_mj;
          }
        }

        // TODO what to do if total_EO is zero?
        // is one okay here?
        if(total_EO > 0) {
          RRR[m][o][k] = (1 - (total_NO / total_EO));
        }
        else {
          RRR[m][o][k] = 1;
        }
      }
    }
  }

  // console.log(util.inspect(RRR, { showHidden: true, depth: null, colors: true }));

  return RRR;
}

export {
  calc as default,
};
