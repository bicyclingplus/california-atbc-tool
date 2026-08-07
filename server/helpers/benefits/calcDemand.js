import { createRequire } from "module";
import { MongoClient, ObjectId } from 'mongodb';

import avgProp from './avgProp.js';
import c from '../collector.js';

import util from 'util';

import {
  BIKE_WEIGHT,
  PED_WEIGHT,
} from './constants.js';

import * as turf from "@turf/turf";

const FEET_PER_KM = 3280.84;
const FEET_PER_MI = 5280;

const require = createRequire(import.meta.url);
const distribution = require('../../data/volume_to_miles.json');

const _weight = (mode_distribution, mode_constant, project_length, total_miles) => {
  let mode_average = 0;
  let average_in_proj = 0;

  for(let dist in mode_distribution) {
    mode_average += mode_distribution[dist] * parseFloat(dist);
    const in_project = parseFloat(dist) * mode_constant;
    average_in_proj += mode_distribution[dist] * Math.min(in_project, project_length);
  }

  return average_in_proj > 0 ? mode_average * total_miles / average_in_proj : 0;
};

const _weightBike = (project_length, total_miles) => {
  return _weight(
    distribution.bike,
    BIKE_WEIGHT,
    project_length,
    total_miles
  );
};

const _weightPed = (project_length, total_miles) => {
  return _weight(
    distribution.pedestrian,
    PED_WEIGHT,
    project_length,
    total_miles
  );
};

const _adj_selected_segments_avg_length = async (intersection, selectedWays) => {

  // need to get ways adjacent to selected intersections
  // and intersections adjacent to selected ways
  const client = new MongoClient(process.env.MONGO_URI);

  try {

    const database = client.db('bctool');
    const collection = database.collection('ways');
    const query = {
      "$and": [
        {
          "properties.edge_uid": {
            "$in": selectedWays.map(el => el.properties.edge_uid),
          },
        },
        {
          "$or": [
            {
              "properties.source": intersection.properties.node_id,
            },
            {
              "properties.target": intersection.properties.node_id,
            },
          ],
        },
      ],
    };

    const adjacentSelectedWays = await collection.find(query).toArray();

    if(!adjacentSelectedWays.length) return 0;

    const totalLength = adjacentSelectedWays.reduce((a, b) => a + turf.length(b), 0); // km

    // return average length
    return (totalLength * FEET_PER_KM) / adjacentSelectedWays.length; // ft

  }
  finally {
    await client.close();
  }
};

const _calcPedDemand = async (
  selectedIntersections,
  userIntersections,
  selectedWays,
  userWays,
  projectLength,
) => {

  let result = 0;

  // network intersection contribution
  for(const intersection of selectedIntersections) {

    const {
      pred_ped_vol,
    } = intersection.properties;

    const adjacentSelectedWaysAvgLength = await _adj_selected_segments_avg_length(
      intersection, selectedWays); // ft

    // demand calcs all based on miles so convert feet -> miles here
    const wmt = pred_ped_vol * (adjacentSelectedWaysAvgLength / FEET_PER_MI); // mi

    result += wmt;
  }

  // user intersection contribution
  for(const intersection of userIntersections) {

    const {
      pred_ped_vol,
    } = intersection.properties;

    const adjUserWay = userWays.find(w => w.properties.id === intersection.properties.parent);

    if(!adjUserWay) {
      continue;
    }

    let length = turf.length(adjUserWay) * FEET_PER_KM; // ft

    if(!adjUserWay.properties.one_way_ca) {
      length *= 2;
    }

    const wmt = pred_ped_vol * (length / FEET_PER_MI); // mi

    result += wmt;
  }

  c.put('travel', 'existing', [
    'walking',
    result,
    'removed',
    'removed',
  ])

  // weighting
  const projectLengthMiles = projectLength / FEET_PER_MI;
  result = _weightPed(projectLengthMiles, result);

  c.append('travel', 'existing', [
    result,
    'removed',,
    'removed',
  ])

  return result;
}

const _calcBikeDemand = (
  selectedWays,
  userWays,
  projectLength,
) => {

  let result = 0;

  // network way contribution
  for(const way of selectedWays) {

    const {
      pred_bike_vol,
    } = way.properties;

    const length = turf.length(way) * FEET_PER_KM; // ft

    // demand calcs all based on miles so convert feet -> miles here
    const bmt = pred_bike_vol * (length / FEET_PER_MI);

    result += bmt;
  }

  // user way contribution
  for(const way of userWays) {

    const {
      pred_bike_vol,
    } = way.properties;

    let length = turf.length(way) * FEET_PER_KM; // feet

    if(!way.properties.one_way_ca) {
      length *= 2;
    }

    // demand calcs all based on miles so convert feet -> miles here
    const bmt = pred_bike_vol * (length / FEET_PER_MI);

    result += bmt;
  }

  c.put('travel', 'existing', [
    'bicycling',
    result,
    'removed',
    'removed',
  ]);

  // weighting
  const projectLengthMiles = projectLength / FEET_PER_MI;
  result = _weightBike(projectLengthMiles, result);

  c.append('travel', 'existing', [
    result,
    'removed',
    'removed',
  ]);

  return result;
}

const calcDemand = async (
  selectedWays,
  userWays,
  selectedIntersections,
  userIntersections,
  projectLength,
) => {

  const result = {};

  result.bike = _calcBikeDemand(
    selectedWays,
    userWays,
    projectLength,
  );

  result.pedestrian = await _calcPedDemand(
    selectedIntersections,
    userIntersections,
    selectedWays,
    userWays,
    projectLength,
  );

  return result;
};

export {
  calcDemand as default,
};
