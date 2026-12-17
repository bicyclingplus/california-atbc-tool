import util from 'util';
import * as turf from "@turf/turf";

import {
  MODES,
  OUTCOMES,
  LOCATION_TYPES,
  FEET_PER_KM,
  FEET_PER_MI,
  POWER_SAFETY_IN_NUMBERS,
} from '../constants.js';

import alpha_lookup from "../../../data/alpha_lookup.json" with { type: "json" };

// a
// constant representing the expected
// outcomes (crashes, injuries, deaths)

// V_mi
// volume of average daily users of
// mode m at intersection i
const _calcEO_i = (a, V_mi) => {
  return Math.exp(a) * Math.pow(V_mi, POWER_SAFETY_IN_NUMBERS);
};

// a
// constant representing the expected
// outcomes (crashes, injuries, deaths)

// L_w
// length of individual project roadway

// V_mw
// volume of average daily users of
// mode m at roadway w
const _calcEO_w = (a, L_w, V_mw) => {
  return Math.exp(a) * L_w * Math.pow(V_mw, POWER_SAFETY_IN_NUMBERS);
};

// EO_moj
// estimated existing outcome
const calc = (ways, intersections) => {

  // init object to zero
  const EO = {};

  for(const m of MODES) {
    EO[m] = {};

    for(const o of OUTCOMES) {
      EO[m][o] = {};

      for(const j of LOCATION_TYPES) {
        EO[m][o][j] = 0;
      }
    }
  }

  for(const way of ways) {

    const {
      urban,
      functional,
      bicycle_exposure_class,
      pedestrian_exposure_class,

      pred_bike_vol,
      pred_ped_vol,
    } = way.properties;

    // the length (in miles) of the way (one-way distance)
    const L_w = turf.length(way) * FEET_PER_KM / FEET_PER_MI; // mi

    const bike_alphas = alpha_lookup
      .roadway
      .bicycling
      [urban.toLowerCase()]
      [functional.toLowerCase()]
      [bicycle_exposure_class.toLowerCase()];

    const walk_alphas = alpha_lookup
      .roadway
      .walking
      [urban.toLowerCase()]
      [functional.toLowerCase()]
      [pedestrian_exposure_class.toLowerCase()];

    for(const outcome of OUTCOMES) {

      EO.bicycling[outcome].roadway = _calcEO_w(
        bike_alphas[outcome],
        pred_bike_vol,
        L_w,
      );

      EO.walking[outcome].roadway = _calcEO_w(
        walk_alphas[outcome],
        pred_ped_vol,
        L_w,
      );
    }
  }

  for(const intersection of intersections) {

    const {
      legs,
      urban,
      functional,
      bicycle_exposure_class,
      pedestrian_exposure_class,

      pred_bike_vol,
      pred_ped_vol,
    } = intersection.properties;

    // "Empty means it's not an intersection
    // (a dead end or a bend), so it has no
    // intersection risk"
    // from "Safety baseline risk update.docx"
    // will be null for "empty"
    if(legs !== "3" && legs !== "4+") {
      continue;
    }

    const bike_alphas = alpha_lookup
      .intersection
      .bicycling
      [legs]
      [urban.toLowerCase()]
      [functional.toLowerCase()]
      [bicycle_exposure_class.toLowerCase()];

    const walk_alphas = alpha_lookup
      .intersection
      .walking
      [legs]
      [urban.toLowerCase()]
      [functional.toLowerCase()]
      [pedestrian_exposure_class.toLowerCase()];

    for(const outcome of OUTCOMES) {

      EO.bicycling[outcome].intersection = _calcEO_i(
        bike_alphas[outcome],
        pred_bike_vol,
      );

      EO.walking[outcome].intersection = _calcEO_i(
        walk_alphas[outcome],
        pred_ped_vol,
      );
    }
  }

  // console.log(util.inspect(EO, { showHidden: true, depth: null, colors: true }));

  return EO;
};

export {
  calc as default,
};
