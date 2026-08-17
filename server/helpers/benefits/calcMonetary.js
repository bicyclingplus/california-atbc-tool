import { createRequire } from "module";

import { ESTIMATES } from './constants.js';

import calcEmissionsMonetary from './calcEmissionsMonetary.js';
import calcHealthMonetary from './calcHealthMonetary.js';
import calcSafetyMonetary from './calcSafetyMonetary.js';
import calcTracts from './calcTracts.js';
import calcPopFactors from './calcPopFactors.js';

import util from 'util';

const require = createRequire(import.meta.url);
const life_expectancy = require('../../data/life_expectancy.json');

const calcMonetary = async (
  year,
  timeframe,
  county,
  userWays,
  userIntersections,
  reach,
  benefits,
  cost,
) => {

  const monetary = {};

  monetary.emissions = calcEmissionsMonetary(
    year,
    timeframe,
    benefits.emissions,
  );

  const county_life_expectancy = life_expectancy[county];
  const tracts = await calcTracts(userWays, userIntersections, reach);
  const bike_pop_factors = calcPopFactors(tracts.bike);
  const walk_pop_factors = calcPopFactors(tracts.walk);

  // uses travel and health benefits as inputs
  monetary.health = calcHealthMonetary(
    timeframe,
    county_life_expectancy,
    benefits.population,
    benefits.health.mmet,
    bike_pop_factors,
    walk_pop_factors,
  );

  monetary.safety = calcSafetyMonetary(
    timeframe,
    county_life_expectancy,
    benefits.safetyQuantitative.diff,
    bike_pop_factors,
    walk_pop_factors,
  );

  monetary.total = {};
  monetary.ratio = {};

  for(const estimate of ESTIMATES) {
    const total = (
      monetary.health.total[estimate] +
      monetary.safety[estimate] +
      monetary.emissions.ghg[estimate] +
      monetary.emissions.air_quality[estimate]
    );

    monetary.total[estimate] = total;
    monetary.ratio[estimate] = total / cost;
  }

  // console.log(util.inspect(monetary, { showHidden: true, depth: null, colors: true }));

  return monetary;
};

export default calcMonetary;
