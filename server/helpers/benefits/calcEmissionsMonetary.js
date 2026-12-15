import {
  DISCOUNT_RATE,
  VALUE_STATISTICAL_LIFE,
  ESTIMATES,
  SCC_GROWTH_RATE,
  GRAMS_PER_METRIC_TON,
  SCC_BASE_VALUE,
  SCC_BASE_YEAR,
  TOOL_TARGET_YEAR,
} from './constants.js';

import air_quality_monetary from "../../data/air_quality_monetary.json" with { type: "json" };
import gdp_deflator from "../../data/gdp_deflator.json" with { type: "json" };

const _calc_air_quality_monetary = (
  project_year,
  project_time_frame,
  pm25_reduction_grams,
) => {

  // rename for consistency with equations
  const O = project_year;
  const Y = project_time_frame;
  // also convert grams -> metric tons
  const EsubPM25 = pm25_reduction_grams / GRAMS_PER_METRIC_TON;

  let total = 0;

  for(let y = 1; y <= Y; y++) {

    // current calendar year
    const tsuby = O + y - 1;

    // PM 2.5 mortality factor for current year
    const Csubtsuby = air_quality_monetary[tsuby];

    total += (
      (EsubPM25 * Csubtsuby * VALUE_STATISTICAL_LIFE)
      /
      Math.pow(1 + DISCOUNT_RATE, y - 1)
    );
  }

  return total;
};

const _calc_GHG_monetary = (
  project_year,
  project_time_frame,
  co2e_reduction_grams,
) => {

  // ratio of tool target year gdp deflator
  // to SCC base year gdp deflator
  const D = gdp_deflator[TOOL_TARGET_YEAR] / gdp_deflator[SCC_BASE_YEAR];

  // rename for consistency with equations
  const O = project_year;
  const Y = project_time_frame;
  // also convert grams -> metric tons
  const EsubCO2e = co2e_reduction_grams / GRAMS_PER_METRIC_TON;

  let total = 0;

  for(let y = 1; y <= Y; y++) {

    // current calendar year
    const tsuby = O + y - 1;

    // increase the SCC by a set growth rate per year
    // and convert from base year dollars to target
    // year dollars
    const SCCsubtsuby = (
      SCC_BASE_VALUE *
      D *
      Math.pow(1 + SCC_GROWTH_RATE, tsuby - SCC_BASE_YEAR)
    );

    total += (
      (EsubCO2e * SCCsubtsuby)
      /
      Math.pow(1 + DISCOUNT_RATE, y - 1)
    );
  }

  return total;
};

const calc = (
  project_year,
  project_time_frame,
  benefits,
) => {

  const air_quality = {};
  const ghg = {}

  const {
    "PM2.5": pm25_reduction_grams,
  } = benefits.reductions;

  const {
    equivalent: co2e_reduction_grams,
  } = benefits;

  for(const estimate of ESTIMATES) {
    air_quality[estimate] = _calc_air_quality_monetary(
      project_year,
      project_time_frame,
      pm25_reduction_grams[estimate],
    );

    ghg[estimate] = _calc_GHG_monetary(
      project_year,
      project_time_frame,
      co2e_reduction_grams[estimate],
    );
  }

  return {
    air_quality,
    ghg,
  };
}

export {
  calc as default,
  _calc_air_quality_monetary,
  _calc_GHG_monetary,
};
