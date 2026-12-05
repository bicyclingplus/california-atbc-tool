import {
  ESTIMATES,
  VALUE_STATISTICAL_LIFE,
} from './constants.js';

import calcEmissionsMonetary from './calcEmissionsMonetary.js';
import calcHealthMonetary from './calcHealthMonetary.js';
import calcSafetyMonetary from './calcSafetyMonetary.js';
import calcTracts from './calcTracts.js';
import calcPopFactors from './calcPopFactors.js';

import util from 'util';

import life_expectancy from "../../data/life_expectancy.json" with { type: "json" };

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

  const Vdaly = VALUE_STATISTICAL_LIFE / (life_expectancy[county] - 40);

  const tracts = await calcTracts(userWays, userIntersections, reach);
  const bike_pop_factors = calcPopFactors(tracts.bike);
  const walk_pop_factors = calcPopFactors(tracts.walk);

  // uses travel and health benefits as inputs
  monetary.health = calcHealthMonetary(
    timeframe,
    Vdaly,
    benefits.population,
    benefits.health.mmet,
    bike_pop_factors,
    walk_pop_factors,
  );

  monetary.safety = calcSafetyMonetary(
    Vdaly,
    benefits.safetyQuantitative.diff,
    timeframe,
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
