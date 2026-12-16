import {
  MODES,
  OUTCOMES,
  LOCATION_TYPES,
  ESTIMATES,
} from '../constants.js';

const calc = (EO, NO) => {

  const OC = {};

  for(const m of MODES) {
    OC[m] = {};

    for(const o of OUTCOMES) {
      OC[m][o] = {};

      for(const k of ESTIMATES) {

        let total = 0;

        for(const j of LOCATION_TYPES) {
          total += EO[m][o][j] - NO[m][o][j][k]
        }

        OC[m][o][k] = total;
      }
    }
  }

  return OC;
};

export {
  calc as default,
};
