import { MongoClient, ObjectId } from 'mongodb';
import util from 'util';
import * as turf from "@turf/turf";

const _getFeatureBlocks = async (features) => {

  if(!features.length) return [];

  const blocks = [];

  let client;

  try {

    client = new MongoClient(process.env.MONGO_URI);

    const database = client.db('bctool');
    const collection = database.collection('blocks');

    for(const feature of features) {
      const query = {
        geometry: {
          "$geoIntersects": {
            "$geometry": feature.geometry,
          },
        }
      };

      const feature_blocks = await collection.find(query).toArray();
      blocks.push(feature_blocks);
    }

    return blocks;

  }
  finally {
    await client?.close();
  }
}

const _lengthWeightedAverage = (way, blocks) => {

  const totals = Object.fromEntries(
    Object.entries(blocks[0].properties).map(el => [el[0], 0])
  );

  // add each block's value multiplied by
  // the length of the part of the way that
  // passes through it
  for(const block of blocks) {

    // split the LineString of the way by the
    // MultiPolygon of the block
    const splits = turf.lineSplit(way, block);

    // remove the segments that don't fall within
    // the block (midpoint is used because one or both
    // of the endpoints will always intersect with the
    // block)
    const within = splits.features.filter(split => {
      const length = turf.length(split);
      const midpoint = turf.along(split, length / 2);
      return turf.booleanWithin(midpoint, block);
    });

    // add each segment's effect to the total
    // (within should be length 1 here)
    for(const segment of within) {
      // (length units cancel so the default
      // unit is fine)
      const segmentLength = turf.length(segment);

      for(const[key, value] of Object.entries(block.properties)) {
        totals[key] += value * segmentLength;
      }
    }
  }

  // (length units cancel so the default
  // unit is fine)
  const wayLength = turf.length(way);

  // divide by the total length of the way
  Object.keys(totals).forEach(key => {
    totals[key] /= wayLength;
  });

  way.properties = {
    ...way.properties,
    ...totals,
  };
};

const _simpleAverage = (feature, blocks) => {
  const totals = Object.fromEntries(
    Object.entries(blocks[0].properties).map(el => [el[0], 0])
  );

  // add each block's value
  for(const block of blocks) {
    for(const[key, value] of Object.entries(block.properties)) {
      totals[key] += value;
    }
  }

  // divide by the number of blocks
  Object.keys(totals).forEach(key => {
    totals[key] /= blocks.length;
  });

  feature.properties = {
    ...feature.properties,
    ...totals,
  };
}

// decorate the user created ways and intersections
// with the properties necessary for the calculations
// that for network selections would come directly
// from the network properties
const calcBlocks = async (ways, intersections) => {

  // query for blocks
  const wayBlocks = await _getFeatureBlocks(ways);
  const intersectionBlocks = await _getFeatureBlocks(intersections);

  // first we set pred_bike_vol on ways
  // from pred_bike_vol_newpath on blocks
  for(const [index, way] of ways.entries()) {

    const currentWayBlocks = wayBlocks[index];

    // if the way is entirely within a single block
    // use that block's value directly
    if(currentWayBlocks.length === 1) {
      way.properties = {
        ...way.properties,
        ...currentWayBlocks[0].properties,
      };
    }

    // otherwise do a length weighted average of each block's
    // value that the way goes through
    else {
      _lengthWeightedAverage(way, currentWayBlocks);
    }

    // rename for downstream
    way.properties.pred_bike_vol = way.properties.pred_bike_vol_newpath;
  }

  // then we set pred_ped_vol on intersections
  // from pred_ped_vol_newpath on blocks
  for(const [index, intersection] of intersections.entries()) {
    const currentIntersectionBlocks = intersectionBlocks[index];

    // if the intersection is entirely within a single block
    // use that block's value directly
    if(currentIntersectionBlocks.length === 1) {
      intersection.properties = {
        ...intersection.properties,
        ...currentIntersectionBlocks[0].properties,
      };
    }

    // otherwise do a straight average of the blocks
    // this intersection intersects with
    // (this shouldn't really happen unless there's some
    // overlap between the block MultiPolygons and the
    // intersection is placed precisely there)
    else {
      _simpleAverage(intersection, currentIntersectionBlocks);
    }

    // rename for downstream
    intersection.properties.pred_ped_vol = intersection.properties.pred_ped_vol_newpath;
  }

  // then we need to set the intersection prop on ways
  // and vice versa
  // NOTE:
  // an intersection can only end up connected if it
  // was automatically added at the start/end of a user way
  // maybe there needs to be some sort of radius check to find
  // other ways that are close enough to consider connected?
  // what about connections to network intersections by distance?

  // set the walk value for ways to the average
  // of connected intersections
  for(const way of ways) {
    const connected = intersections.filter(el => el.properties.parent === way.properties.id);
    const total = connected.reduce((acc, cur) => acc + cur.properties.pred_ped_vol, 0);

    // can be zero for both if no connected intersections
    if(connected.length !== 0) {
      way.properties.pred_ped_vol = total / connected.length;
    }
    else {
      way.properties.pred_ped_vol = 0;
    }
  }

  // for intersections, avg of the prop of the
  // connected ways
  // NOTE:
  // currently there cannot be more than one connected user way
  // per user intersection
  for(const intersection of intersections) {

    if(!intersection.properties.parent) {
      console.log('standalone user intersection! ignoring!')
      continue;
    }

    const parent = ways.find(el => el.properties.id === intersection.properties.parent);
    intersection.properties.pred_bike_vol = parent.properties.pred_bike_vol;
  }

};

export default calcBlocks;
