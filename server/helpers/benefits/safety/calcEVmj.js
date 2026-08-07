import * as turf from "@turf/turf";

import {
  COLUMNS,
  MODES,
  LOCATION_TYPES,
} from '../constants.js';
import z from '../../collector.js';

const calcEVmj = (
  ways,
  intersections,
  userWays,
  userIntersections,
) => {

  const EVmj = {};

  for(const m of MODES) {
    EVmj[m] = {};

    for(const j of LOCATION_TYPES) {
      EVmj[m][j] = 0;
    }
  }

  // debug
  z.put('safety', 'exp_avg', [
    'way',
    'removed',
    'removed',
    'removed',
    'removed',
  ]);

  // for each selected way, selected intersection
  // add appropriate properties to corresponding Vmj_existing
  for(const way of [...ways, ...userWays]) {

    const {
      pred_bike_vol,
      pred_ped_vol,
    } = way.properties;

    EVmj.bicycling.roadway += pred_bike_vol;
    EVmj.walking.roadway += pred_ped_vol;

    // debug
    z.put('safety', 'exp_ways', [
      pred_bike_vol,
      pred_ped_vol,
      'removed',
      'removed',
      'removed',
      'removed',
      'removed',
    ]);
  }

  // debug
  z.put('safety', 'exp_avg', [
    'intersection',
    'removed',
    'removed',
    'removed',
    'removed',
  ]);

  for(const intersection of [...intersections, ...userIntersections]) {

    const {
      pred_bike_vol,
      pred_ped_vol,
    } = intersection.properties;

    EVmj.bicycling.intersection += pred_bike_vol;
    EVmj.walking.intersection += pred_ped_vol;

    // debug
    z.put('safety', 'exp_intersections', [
      pred_bike_vol,
      pred_ped_vol,
      'removed',
      'removed',
      'removed',
      'removed',
    ]);
  }

  // debug
  for(const m of MODES) {
    for(const j of LOCATION_TYPES) {
      z.put('safety', 'vmj_existing', [
        'removed',
        m,
        j,
        EVmj[m][j],
      ]);
    }
  }

  return EVmj;
}

export default calcEVmj;
