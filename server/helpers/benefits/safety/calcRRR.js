import {
  MODES,
  OUTCOMES,
  LOCATION_TYPES,
  ESTIMATES,
} from '../constants.js';

const calc = (NO, EO, V_a, V_b) => {

  const RRR = {};

  for(const m of MODES) {
    RRR[m] = {};

    for(const o of OUTCOMES) {
      RRR[m][o] = {};

      for(const k of ESTIMATES) {

        let total_NO = 0;
        let total_EO = 0;

        for(const j of LOCATION_TYPES) {

          const V_a_mjk = V_a[m][j][k];

          if(V_a_mjk > 0) {
            total_NO += NO[m][o][j][k] / V_a_mjk;
          }

          const V_b_mj = V_b[m][j];

          if(V_b_mj > 0) {
            total_EO += EO[m][o][j] / V_b_mj;
          }
        }

        if(total_EO > 0) {
          RRR[m][o][k] = (1 - (total_NO / total_EO));
        }
        else {
          RRR[m][o][k] = 1;
        }
      }
    }
  }

  return RRR;
}

export {
  calc as default,
};
