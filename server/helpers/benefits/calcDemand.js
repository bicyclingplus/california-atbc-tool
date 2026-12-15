import { MongoClient, ObjectId } from 'mongodb';
import util from 'util';
import * as turf from "@turf/turf";

import c from '../collector.js';
import {
  AVG_BIKE_DIST,
  AVG_WALK_DIST,
  TRIP_SHARE_WITHIN_PROJECT,
  FEET_PER_KM,
  FEET_PER_MI,
} from './constants.js';

// calculate N
// number of trips of mode m that
// use the project per day
// L, k are constants for the project
// V, d, Vint are mode dependent
const _calcN = (V, L, d, Vint, k) => {
  return (
    (
      V *
      (
        1 +
        (
          L /
          (TRIP_SHARE_WITHIN_PROJECT * d)
        )
      )
    ) +
    (
      Vint *
      (
        1 +
        (
          (k - 1) /
          2
        )
      )
    )
  );
};

const calcDemand = async (
  selectedWays,
  selectedIntersections,
) => {

  // physical project length
  // sum of selected segment lengths
  // (not doubled for two-way)
  let L = 0;

  // miles traveled by mode m within
  // the project per day
  const M = {
    walk: 0,
    bike: 0,
  };

  for(const way of selectedWays) {
    const {
      pred_bike_vol,
      pred_ped_vol,
    } = way.properties;

    // explicitly supposed to be
    // the one-way length (physical length)
    const length = turf.length(way) * FEET_PER_KM / FEET_PER_MI; // mi

    L += length;
    M.walk += pred_ped_vol * length;
    M.bike += pred_bike_vol * length;
  };

  // average daily volume of mode m
  // on the project reach
  // protect against division by zero
  const V = {
    walk: L > 0 ? M.walk / L : 0,
    bike: L > 0 ? M.bike / L : 0,
  }

  // get the isolated intersections
  // (selected, but not connected
  // to a selected way)

  // get a list of all the ids of intersections
  // connected to selected ways
  const selectedWayIntersectionIds = [];

  for(const way of selectedWays) {
    selectedWayIntersectionIds.push(way.properties.target);
    selectedWayIntersectionIds.push(way.properties.source);
  }

  // check all the selected intersections,
  // they're isolated if their id doesn't
  // appear in the above list
  const isolatedIntersections = [];

  for(const intersection of selectedIntersections) {
    if(!selectedWayIntersectionIds.includes(intersection.properties.node_id)) {
      isolatedIntersections.push(intersection);
    }
  }

  // average predicted volume of mode m
  // at those k intersections (zero if
  // there are none). For walking this is
  // the AADPT, for bicyling it is the
  // adjoining links AADBT as described
  // in section 6.4.1
  const Vint = {
    walk: 0,
    bike: 0,
  }

  for(const intersection of isolatedIntersections) {
    const {
      pred_ped_vol,
      pred_bike_vol,
    } = intersection.properties;

    Vint.walk += pred_ped_vol;
    Vint.bike += pred_bike_vol;
  }

  // number of selected intersections
  // that are not connected to selected
  // segments
  const k = isolatedIntersections.length;

  // protect against division by zero
  if(k > 0) {
    Vint.walk /= k;
    Vint.bike /= k;
  }

  // number of trips of mode m that
  // use the project per day
  const N = {
    walk: _calcN(
      V.walk,
      L,
      AVG_WALK_DIST,
      Vint.walk,
      k,
    ),
    bike: _calcN(
      V.bike,
      L,
      AVG_BIKE_DIST,
      Vint.bike,
      k,
    ),
  };

  // existing active travel of mode m
  // (miles per day): the end-to-end
  // distance of all trips that use
  // the project
  const AT = {
    walk: N.walk * AVG_WALK_DIST,
    bike: N.bike * AVG_BIKE_DIST,
  };

  // preserve previous interface
  return {
    pedestrian: AT.walk,
    bike: AT.bike,
  };
};

export {
  calcDemand as default,
};
