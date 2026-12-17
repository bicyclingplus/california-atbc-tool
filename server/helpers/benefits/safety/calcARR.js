import util from 'util';

import {
  MODES,
  OUTCOMES,
  LOCATION_TYPES,
  ESTIMATES,
  DAYS_PER_YEAR,
} from '../constants.js';

// ARR_mok
// absolute risk reduction per 100,000 trips
const calc = (EO, NO, V_b, V_a) => {

  const ARR = {};

  for(const m of MODES) {
    ARR[m] = {};

    for(const o of OUTCOMES) {
      ARR[m][o] = {};

      for(const k of ESTIMATES) {

        let total = 0;

        for(const j of LOCATION_TYPES) {

          // EO_moj
          // estimated existing outcome

          // V_b_mj
          // volume of average daily users of mode m at baseline b
          // averaged over the project's intersections or roadways

          // NO_mojk
          // estimated new outcome

          // V_a_mjk
          // volume of average daily users of mode m after (a) project

          const V_b_mj = V_b[m][j];
          const V_a_mjk = V_a[m][j][k];
          let EO_ARR = 0;
          let NO_ARR = 0;

          // protect against division by zero
          if(V_b_mj !== 0) {
            EO_ARR = (
              EO[m][o][j] /
              (DAYS_PER_YEAR * V_b_mj)
            );
          }

          // protect against division by zero
          if(V_a_mjk !== 0) {
            NO_ARR = (
              NO[m][o][j][k] /
              (DAYS_PER_YEAR * V_a_mjk)
            );
          }

          total += (EO_ARR - NO_ARR);
        }

        ARR[m][o][k] = total * 1e6;
      }
    }
  }

  // console.log(util.inspect(ARR, { showHidden: true, depth: null, colors: true }));

  return ARR;
}

export {
  calc as default,
};
