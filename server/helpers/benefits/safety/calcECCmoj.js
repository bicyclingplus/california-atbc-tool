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
const alpha_lookup = require('../../../data/alpha_lookup.json');

const FEET_PER_KM = 3280.84;
const FEET_PER_MI = 5280;

const _ECC_partial = (
  volume,
  alphas,
  ECC,
  mode,
  location_type,
  L,
) => {

  if(volume === null) {
    return;
  }

  for(const outcome of OUTCOMES) {
    const A = alphas[outcome];

    ECC[mode][outcome][location_type] += (
      Math.exp(A) * L * Math.pow(volume, POWER_SAFETY_IN_NUMBERS));
  }
};

const _ECC_partial_link = (
  mode,
  urban,
  functional,
  exposure,
  volume,
  ECC,
  L,
) => {

  const location_type = "roadway";

  const alphas = alpha_lookup
    [location_type]
    [mode]
    [urban]
    [functional]
    [exposure];

  _ECC_partial(
    volume,
    alphas,
    ECC,
    mode,
    location_type,
    L,
  );
};

const _ECC_partial_node = (
  mode,
  legs,
  urban,
  functional,
  exposure,
  volume,
  ECC,
  L,
) => {

  // "Empty means it's not an intersection
  // (a dead end or a bend), so it has no
  // intersection risk"
  // from "Safety baseline risk update.docx"
  if(legs !== "3" && legs !== "4+") {
    return;
  }

  const location_type = "intersection";

  const alphas = alpha_lookup
    [location_type]
    [mode]
    [legs]
    [urban]
    [functional]
    [exposure];

  _ECC_partial(
    volume,
    alphas,
    ECC,
    mode,
    location_type,
    L,
  );
};

// TODO ADD HANDLING OF USER WAYS/INTERSECTIONS
// THEIR ALPHA COMES FROM THE CONTEXT BLOCKS
// NOT THE LOOKUP TABLE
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

  for(const way of ways) {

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
    _ECC_partial_link(
      'bicycling',
      urban.toLowerCase(),
      functional.toLowerCase(),
      bicycle_exposure_class.toLowerCase(),
      pred_bike_vol,
      ECCmoj,
      length / FEET_PER_MI,
    )

    // ped
    _ECC_partial_link(
      'walking',
      urban.toLowerCase(),
      functional.toLowerCase(),
      pedestrian_exposure_class.toLowerCase(),
      pred_ped_vol,
      ECCmoj,
      length / FEET_PER_MI,
    )
  }

  for(const intersection of intersections) {

    const {
      bicycle_exposure_class,
      pred_bike_vol,
      pedestrian_exposure_class,
      pred_ped_vol,
      functional,
      urban,
      legs,
    } = intersection.properties;

    // bike
    _ECC_partial_node(
      'bicycling',
      legs,
      urban.toLowerCase(),
      functional.toLowerCase(),
      bicycle_exposure_class.toLowerCase(),
      pred_bike_vol,
      ECCmoj,
      1,
    );

    // ped
    _ECC_partial_node(
      'walking',
      legs,
      urban.toLowerCase(),
      functional.toLowerCase(),
      pedestrian_exposure_class.toLowerCase(),
      pred_ped_vol,
      ECCmoj,
      1,
    );
  }

  return ECCmoj;
}

export default calcECCmoj;
