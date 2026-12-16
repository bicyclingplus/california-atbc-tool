import {
  MODES,
  OUTCOMES,
  LOCATION_TYPES,
  ESTIMATES,
  POWER_SAFETY_IN_NUMBERS,
} from '../constants.js';

// NO_mojk
// estimated new outcome
const calc = (EO, CRF, selectedInfrastructure) => {

  // TODO the middle part with
  // travel volume effects
  const blah = 12345;

  const NO = {};

  for(const m of MODES) {
    NO[m] = {};

    for(const o of OUTCOMES) {
      NO[m][o] = {};

      for(const j of LOCATION_TYPES) {
        NO[m][o][j] = {};

        for(const k of ESTIMATES) {

          // EO_moj
          // estimated existing outcome

          // CRF_mojk
          // fractional reduction in outcome o
          // caused by the project overall

          NO[m][o][j][k] = (
            EO[m][o][j] *
            Math.pow(1 + blah, POWER_SAFETY_IN_NUMBERS) *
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
