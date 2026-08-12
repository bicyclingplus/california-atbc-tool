import util from 'util';

import {
  ESTIMATES,
  COLUMNS,
  MODES,
  LOCATION_TYPES,
  OUTCOMES,
} from './constants.js';

import z from '../collector.js';

// helpers
import calcDiscount from './calcDiscount.js';

// safety helpers
import calcECCmoj from './safety/calcECCmoj.js';
import calcNCmojk from './safety/calcNCmojk.js';
import {
  calcECmoj,
  calcECmoj_debug
} from './safety/calcECmoj.js';

const mapMode = {
  'bicycling': 'bike',
  'walking': 'pedestrian',
};

// per column safety benefits calculation
// columns are safety, capita, and jobs
// calculate existing crashes by mode, outcome, and location type
// calculate new crashes by mode, outcome, location type, and estimate
// calculate crash change by mode and outcome
// ECCmoj, existing crashes from model per m/o/j
// UI, user provided safety inputs
// (split by m/o/j, with years split by m/j)
// infrastructure, selected infrastructure elements
// project_time_frame, number of years to project benefits over
// project_length, total length of segments contained in project
// num_intersections, number of intersections contained in project
// population
const _calc = (
  ECCmoj,
  UI,
  infrastructure,
  project_length,
  num_intersections,
  population,
) => {

  // init objects
  // existing crashes split by m, o, j
  // new crashes split by m, o, j, k
  const ECmoj = {};
  const NCmojk = {};

  // calc existing crashes
  // calc new crashes
  for(const m of MODES) {
    ECmoj[m] = {};
    NCmojk[m] = {};

    for(const o of OUTCOMES) {
      ECmoj[m][o] = {};
      NCmojk[m][o] = {};

      for(const j of LOCATION_TYPES) {

        NCmojk[m][o][j] = {};

        // don't collect anything on this call
        // we'll use the separate debug call below
        z.off();
        const EC = calcECmoj(
          UI,
          ECCmoj,
          m,
          o,
          j
        );
        ECmoj[m][o][j] = EC;
        z.on();

        // do separate debugging for ECmoj / CCmojvf
        // to return numbers for all possibilities
        // as well as which number was used
        // also sends a single stream for CCmojvf
        if(z.enabled) {
          const d = calcECmoj_debug(
            UI,
            ECCmoj,
            m,
            o,
            j
          );

          z.put('safety', 'ECmoj', [
            m,
            o,
            j,
            d.user,
            d.split,
            d.model,
            d.used,
          ]);
        }

        // by estimate
        for(const k of ESTIMATES) {
          const NC = calcNCmojk(
            EC,
            m,
            o,
            j,
            k,
            infrastructure,
            project_length,
            num_intersections,
          );

          NCmojk[m][o][j][k] = NC;

          z.put('safety', 'NCmoj', [m, o, j, k, NC]);
        }
      }
    }
  }

  // console.log(util.inspect(ECmoj, { showHidden: true, depth: null, colors: true }));
  // console.log(util.inspect(NCmojk, { showHidden: true, depth: null, colors: true }));

  // we only need to display one number per outcome
  // per mode, so we need to rollup j
  const before = {}; // split by mode, outcome
  const after = {}; // split by mode, outcome, estimate

  for(const m of MODES) {
    before[m] = {};
    after[m] = {};

    for(const o of OUTCOMES) {
      before[m][o] = 0;
      after[m][o] = {};

      for(const k of ESTIMATES) {
        after[m][o][k] = 0;
      }

      for(const j of LOCATION_TYPES) {
        before[m][o] += ECmoj[m][o][j];

        for(const k of ESTIMATES) {
          after[m][o][k] += NCmojk[m][o][j][k];
        }
      }
    }
  }

  // console.log(util.inspect(before, { showHidden: true, depth: null, colors: true }));
  // console.log(util.inspect(after, { showHidden: true, depth: null, colors: true }));

  // need the before and after outcomes per person
  const beforeRate = {};
  const afterRate = {};

  for(const m of MODES) {
    beforeRate[m] = {};
    afterRate[m] = {};

    for(const o of OUTCOMES) {
      afterRate[m][o] = {};

      beforeRate[m][o] = before[m][o] / population.existing[mapMode[m]].mean;

      for(const k of ESTIMATES) {
        afterRate[m][o][k] = after[m][o][k] / population.projected[mapMode[m]][k];
      }
    }
  }

  // console.log(util.inspect(beforeRate, { showHidden: true, depth: null, colors: true }));
  // console.log(util.inspect(afterRate, { showHidden: true, depth: null, colors: true }));

  // difference in the rate (outcomes per person)
  // and difference in outcomes
  // monetary safety needs outcomes avoided
  const diff = {};
  const diffRate = {};

  for(const m of MODES) {
    diff[m] = {};
    diffRate[m] = {};

    for(const o of OUTCOMES) {
      diff[m][o] = {};
      diffRate[m][o] = {};

      for(const k of ESTIMATES) {
        diff[m][o][k] = before[m][o] - after[m][o][k];
        diffRate[m][o][k] = beforeRate[m][o] - afterRate[m][o][k];
      }
    }
  }

  // console.log(util.inspect(diff, { showHidden: true, depth: null, colors: true }));
  // console.log(util.inspect(diffRate, { showHidden: true, depth: null, colors: true }));

  return {
    diff,
    diffRate,
  };
};

const calcSafetyQuantitative = (
  ways,
  intersections,
  infrastructure,
  project_length,
  num_intersections,
  safety_inputs,
  userWays,
  userIntersections,
  population,
) => {

  // need a lookup of model crashes by c/m/o/j
  // mode, outcome, and location type
  const ECCmoj = calcECCmoj(
    ways,
    intersections,
    userWays,
    userIntersections,
  );

  const result = _calc(
    ECCmoj,
    safety_inputs,
    infrastructure,
    project_length,
    num_intersections,
    population,
  );

  return result;
}

export default calcSafetyQuantitative;
