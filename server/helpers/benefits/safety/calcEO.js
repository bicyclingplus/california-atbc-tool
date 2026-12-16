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

const _calcEO_i = (a, V) => {
  return Math.exp(a) * Math.pow(V, POWER_SAFETY_IN_NUMBERS);
};

const _calcEO_w = (a, L, V) => {
  return Math.exp(a) * L * Math.pow(V, POWER_SAFETY_IN_NUMBERS);
};

const calc = (ways, intersections) => {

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

    const length = turf.length(way) * FEET_PER_KM / FEET_PER_MI; // mi

    const bike_alphas = alpha_lookup
      ["roadway"]
      ["bicycling"]
      [urban.toLowerCase()]
      [functional.toLowerCase()]
      [bicycle_exposure_class.toLowerCase()];

    const walk_alphas = alpha_lookup
      ["roadway"]
      ["walking"]
      [urban.toLowerCase()]
      [functional.toLowerCase()]
      [pedestrian_exposure_class.toLowerCase()];

    for(const outcome of OUTCOMES) {

      EO["bicycling"][outcome]["roadway"] = _calcEO_w(
        bike_alphas[outcome],
        pred_bike_vol,
        length,
      );

      EO["walking"][outcome]["roadway"] = _calcEO_w(
        walk_alphas[outcome],
        pred_ped_vol,
        length,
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
      ["intersection"]
      ["bicycling"]
      [legs]
      [urban.toLowerCase()]
      [functional.toLowerCase()]
      [bicycle_exposure_class.toLowerCase()];

    const walk_alphas = alpha_lookup
      ["intersection"]
      ["walking"]
      [legs]
      [urban.toLowerCase()]
      [functional.toLowerCase()]
      [pedestrian_exposure_class.toLowerCase()];

    for(const outcome of OUTCOMES) {

      EO["bicycling"][outcome]["intersection"] = _calcEO_i(
        bike_alphas[outcome],
        pred_bike_vol,
      );

      EO["walking"][outcome]["intersection"] = _calcEO_i(
        walk_alphas[outcome],
        pred_ped_vol,
      );
    }
  }

  return EO;
};

export {
  calc as default,
};
