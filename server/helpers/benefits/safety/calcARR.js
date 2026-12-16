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

          // TODO what to do if V_b/V_a is zero?
          total += (
            (
              EO[m][o][j] /
              (DAYS_PER_YEAR * V_b[m][j])
            ) -
            (
              NO[m][o][j][k] /
              (DAYS_PER_YEAR * V_a[m][j][k])
            )
          );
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
