import { expect, test } from 'vitest';

import calc_pop_factors from './calcPopFactors.js';
import { _calc } from './calcSafetyMonetary.js';

import {
  MongoClient,
  ObjectId
} from 'mongodb';
import dotenv from 'dotenv';

import calcReach from './calcReach.js';
import calcTracts from './calcTracts.js';

import life_expectancy from "../../data/life_expectancy.json" with { type: "json" };

dotenv.config();

test('safety output matches R script', async () => {

  const project_id = '68f970810a24061d521af568';

  const client = new MongoClient(process.env.MONGO_URI);

  const project = await client
    .db('bctool')
    .collection('projects')
    .findOne({
      '_id': new ObjectId(project_id),
    });

  const {
    segments,
    intersections,
    userSegments,
    userIntersections,
  } = project.scope;

  const selectedWayIds = segments.map(el => el.properties.edge_uid);
  const selectedIntersectionIds = intersections.map(el => el.properties.node_id);

  const reach = await calcReach(
    selectedWayIds,
    selectedIntersectionIds,
    userSegments,
    userIntersections,
  );

  const tracts = await calcTracts(userSegments, userIntersections, reach);

  // inputs
  const project_time_frame = 20; // project details
  const project_county = "Shasta";
  const bike_injuries = 6;
  const walk_injuries = 4;
  const bike_fatalities = 0;
  const walk_fatalities = 0;

  const bike_pop_factors = calc_pop_factors(tracts.bike);
  const walk_pop_factors = calc_pop_factors(tracts.walk);

  const result = _calc(
    project_time_frame,
    life_expectancy[project_county],
    bike_injuries,
    walk_injuries,
    bike_fatalities,
    walk_fatalities,
    bike_pop_factors,
    walk_pop_factors,
  );

  expect(result).toBe(1318136.4859324922);

  client.close();
}, 20000);
