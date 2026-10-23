import { createRequire } from "module";
import * as turf from "@turf/turf";

import {
  COLUMNS,
  MODES,
  LOCATION_TYPES,
  OUTCOMES,
  POWER_SAFETY_IN_NUMBERS,
} from '../constants.js';

const require = createRequire(import.meta.url);
const Amojvf = require('../../../data/alpha_lookup.json');

const FEET_PER_KM = 3280.84;
const FEET_PER_MI = 5280;
const map_functional = {
  "local road": "local",
  "minor road": "minor_road",
  "major road": "major_road",
};

const _ECC_partial = (
  ECC,
  m,
  j,
  v,
  f,
  L,
  exposure,
  u,
) => {

  if(exposure === null) {
    return;
  }

  for(const o of OUTCOMES) {
    const A = Amojvf[m][o][j][v][map_functional[f]][u];

    if(!A) {
      console.log(m)
      console.log(o)
      console.log(j)
      console.log(v)
      console.log(f)
      console.log(map_functional[f])
      console.log(u)
      console.log("ALPHA LOOKUP FAILED")
    }

    ECC[m][o][j] += Math.exp(A) * L * Math.pow(exposure, POWER_SAFETY_IN_NUMBERS);
  }
};

const calcECCmoj = (
  ways,
  intersections,
  userWays,
  userIntersections,
) => {
  // init object with zeroes
  const ECCmoj = {};

  for(const m of MODES) {
    ECCmoj[m] = {};

    for(const o of OUTCOMES) {
      ECCmoj[m][o] = {};

      for(const j of LOCATION_TYPES) {
        ECCmoj[m][o][j] = 0;
      }
    }
  }

  for(const way of [...ways, ...userWays]) {

    const {
      bicycle_exposure_class,
      pred_bike_vol,
      pedestrian_exposure_class,
      pred_ped_vol,
      functional,
      urban,
    } = way.properties;

    const length = turf.length(way) * FEET_PER_KM; // feet

    // bike
    _ECC_partial(
      ECCmoj,
      'bicycling',
      'roadway',
      bicycle_exposure_class.toLowerCase(),
      functional.toLowerCase(),
      length / FEET_PER_MI, // mi
      pred_bike_vol,
      urban.toLowerCase(),
    );

    // ped
    _ECC_partial(
      ECCmoj,
      'walking',
      'roadway',
      pedestrian_exposure_class.toLowerCase(),
      functional.toLowerCase(),
      length / FEET_PER_MI, // mi
      pred_ped_vol,
      urban.toLowerCase(),
    );
  }

  for(const intersection of [...intersections, ...userIntersections]) {

    const {
      bicycle_exposure_class,
      pred_bike_vol,
      pedestrian_exposure_class,
      pred_ped_vol,
      functional,
      urban,
    } = intersection.properties;

    // bike
    _ECC_partial(
      ECCmoj,
      'bicycling',
      'intersection',
      bicycle_exposure_class.toLowerCase(),
      functional.toLowerCase(),
      1,
      pred_bike_vol,
      urban.toLowerCase(),
    );

    // ped
    _ECC_partial(
      ECCmoj,
      'walking',
      'intersection',
      pedestrian_exposure_class.toLowerCase(),
      functional.toLowerCase(),
      1,
      pred_ped_vol,
      urban.toLowerCase(),
    );
  }

  return ECCmoj;
}

export default calcECCmoj;
