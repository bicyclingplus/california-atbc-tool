import util from 'util';

import {
  MODES,
  LOCATION_TYPES,
} from '../constants.js';

// V_b_mj
// volume of average daily users of mode m
// at baseline b averaged over the project's
// intersections
const calc = (ways, intersections) => {
  const V_b = {};

  // init totals to zero
  for(const m of MODES) {
    V_b[m] = {};

    for(const j of LOCATION_TYPES) {

      V_b[m][j] = 0;
    }
  }

  for(const way of ways) {
    const {
      pred_bike_vol,
      pred_ped_vol,
    } = way.properties;

    V_b.bicycling.roadway += pred_bike_vol;
    V_b.walking.roadway += pred_ped_vol;
  }

  if(ways.length) {
    V_b.bicycling.roadway /= ways.length;
    V_b.walking.roadway /= ways.length;
  }

  for(const intersection of intersections) {
    const {
      pred_bike_vol,
      pred_ped_vol,
    } = intersection.properties;

    V_b.bicycling.intersection += pred_bike_vol;
    V_b.walking.intersection += pred_ped_vol;
  }

  if(intersections.length) {
    V_b.bicycling.intersection /= intersections.length;
    V_b.walking.intersection /= intersections.length;
  }

  // console.log(util.inspect(ways, { showHidden: true, depth: null, colors: true }));
  // console.log(util.inspect(intersections, { showHidden: true, depth: null, colors: true }));
  // console.log(util.inspect(V_b, { showHidden: true, depth: null, colors: true }));

  return V_b;
};

export {
  calc as default,
};
