import {
  MODES,
  OUTCOMES,
  LOCATION_TYPES,
  ESTIMATES,
  DAYS_PER_YEAR,
} from '../constants.js';

// absolute risk reduction per 100,000 trips
const calc = (NO, EO, V_a, V_b) => {

  const ARR = {};

  for(const m of MODES) {
    ARR[m] = {};

    for(const o of OUTCOMES) {
      ARR[m][o] = {};

      for(const k of ESTIMATES) {

        let total = 0;

        for(const j of LOCATION_TYPES) {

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

  return ARR;
}

export {
  calc as default,
};
