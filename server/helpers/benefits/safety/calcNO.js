import {
  MODES,
  OUTCOMES,
  LOCATION_TYPES,
  ESTIMATES,
  POWER_SAFETY_IN_NUMBERS,
} from '../constants.js';

const calc = (EO, CRF) => {

  const blah = 12345;

  const NO = {};

  for(const m of MODES) {
    NO[m] = {};

    for(const o of OUTCOMES) {
      NO[m][o] = {};

      for(const j of LOCATION_TYPES) {
        NO[m][o][j] = {};

        for(const k of ESTIMATES) {
          NO[m][o][j][k] = (
            EO[m][o][j] *
            Math.pow(blah, POWER_SAFETY_IN_NUMBERS) *
            CRF[m][o][j][k]
          );
        }
      }
    }
  }

  return NO;
};

export {
  calc as default,
};
