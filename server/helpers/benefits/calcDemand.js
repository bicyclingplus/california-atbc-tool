import { MongoClient, ObjectId } from 'mongodb';
import util from 'util';
import * as turf from "@turf/turf";

import c from '../collector.js';
import {
  BIKE_WEIGHT,
  PED_WEIGHT,
} from './constants.js';

import distribution from "../../data/volume_to_miles.json" with { type: "json" };

const FEET_PER_KM = 3280.84;
const FEET_PER_MI = 5280;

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
    total_miles,
  );
};

const _weightPed = (project_length, total_miles) => {
  return _weight(
    distribution.pedestrian,
    PED_WEIGHT,
    project_length,
    total_miles,
  );
};

const _connected_ways_avg_length = async (intersection) => {

  let client;

  try {

    client = new MongoClient(process.env.MONGO_URI);

    const database = client.db('bctool');
    const collection = database.collection('ways');
    const query = {
      "$or": [
        {
          "properties.source": intersection.properties.node_id,
        },
        {
          "properties.target": intersection.properties.node_id,
        },
      ],
    };

    const adjacentWays = await collection.find(query).toArray();

    if(!adjacentWays.length) return 0;

    const totalLength = adjacentWays.reduce((a, b) => a + turf.length(b), 0); // km

    // return average length
    return (totalLength * FEET_PER_KM) / adjacentWays.length; // ft

  }
  finally {
    await client?.close();
  }
};

const calcDemand = async (
  selectedWays,
  selectedIntersections,
  projectLength, // ft
) => {

  const projectLengthMiles = projectLength / FEET_PER_MI; // mi

  let bmt = 0;
  let wmt = 0;

  // network way contribution
  for(const way of selectedWays) {

    const {
      pred_bike_vol,
      pred_ped_vol,
    } = way.properties;

    // network ways are assumed to be two way
    const length = turf.length(way) * 2 * FEET_PER_KM; // ft

    // demand calcs all based on miles so convert feet -> miles here
    bmt += pred_bike_vol * (length / FEET_PER_MI);
    wmt += pred_ped_vol * (length / FEET_PER_MI);
  }

  // network intersection contribution
  // only consider isolated intersections
  // (none of the ways connected to the
  // intersection are selected)
  const selectedWayIntersectionIds = [];

  for(const way of selectedWays) {
    selectedWayIntersectionIds.push(way.properties.target);
    selectedWayIntersectionIds.push(way.properties.source);
  }

  const isolatedIntersections = [];

  for(const intersection of selectedIntersections) {
    if(!selectedWayIntersectionIds.includes(intersection.properties.node_id)) {
      isolatedIntersections.push(intersection);
    }
  }

  // add volume to total (multiply by the avg length of connected links)
  for(const intersection of isolatedIntersections) {
    const {
      pred_bike_vol,
      pred_ped_vol,
    } = intersection.properties;

    // network ways are assumed to be two way
    const length = await _connected_ways_avg_length(intersection) * 2; // ft

    // demand calcs all based on miles so convert feet -> miles here
    bmt += pred_bike_vol * (length / FEET_PER_MI);
    wmt += pred_ped_vol * (length / FEET_PER_MI);
  }

  bmt = _weightBike(projectLengthMiles, bmt);
  wmt = _weightPed(projectLengthMiles, wmt);

  return {
    bike: bmt,
    pedestrian: wmt,
  };
};

export {
  calcDemand as default,
};
