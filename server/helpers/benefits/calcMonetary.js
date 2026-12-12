import {
  ESTIMATES,
} from './constants.js';

import calcEmissionsMonetary from './calcEmissionsMonetary.js';
import calcHealthMonetary from './calcHealthMonetary.js';
import calcSafetyMonetary from './calcSafetyMonetary.js';
import calcTracts from './calcTracts.js';
import calcPopFactors from './calcPopFactors.js';
import calcVdaly from './calcVdaly.js';

import gdp_deflator from "../../data/gdp_deflator.json" with { type: "json" };


import util from 'util';

const calcMonetary = async (
  year,
  timeframe,
  county,
  userWays,
  userIntersections,
  reach,
  benefits,
  cost,
  costYear,
) => {

  const monetary = {};

  monetary.emissions = calcEmissionsMonetary(
    year,
    timeframe,
    benefits.emissions,
  );

  const Vdaly = calcVdaly(county);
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
    bike_pop_factors,
    walk_pop_factors,
  );

  // calculate the cost of the project in 2025 USD

  // cost estimate year (user input)
  const S = costYear;

  // project cost entered by the user,
  // in dollars of the cost estimate year
  const Cs = cost;

  // latest year of the annual deflator stored in the tool
  const T = Math.max(...Object.keys(gdp_deflator));

  // GDP implicit price deflator for year T
  const PIt = gdp_deflator[T];
  // GDP implicit price deflator for year T-1
  const PItminus1 = gdp_deflator[T-1];
  // GDP implicit price deflator for year 2025
  const PI2025 = gdp_deflator[2025];

  // GDP implicit price deflator for year S
  let PIs;

  // if it is later than T, the tool extends the
  // index from T at the most recent annual rate
  // of change
  if(S > T) {
    PIs = PIt * Math.pow(PIt / PItminus1, S-T);
  }
  // if the cost estimate year is T or earlier
  // PIs is the published annual value
  else {
    PIs = PIt;
  }

  // project cost in 2025 USD
  const C2025 = Cs * (PI2025 / PIs);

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

    // BCRk
    // benefit-cost ratio for effect size k
    monetary.ratio[estimate] = total / C2025;
  }

  // console.log(util.inspect(monetary, { showHidden: true, depth: null, colors: true }));

  return monetary;
};

export default calcMonetary;
