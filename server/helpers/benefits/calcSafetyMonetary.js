import {
  VALUE_STATISTICAL_LIFE,
  ESTIMATES,
  MODES,
} from './constants.js';

import calcDiscount from './calcDiscount.js';

import bike_ped_burden from "../../data/bike_ped_burden.json" with { type: "json" };

const _calc = (
  OCmok,
  VOmo,
  project_time_frame,
) => {

  let total = 0;

  for(const mode of MODES) {

    // NOTE: safety monetary does not include crashes
    for(const outcome of ["injury", "death"]) {
      total += OCmok[mode][outcome] * VOmo[mode][outcome];
    }
  }

  // Total monetized safety benefit for effect size k in USD
  // total discounted over the project time frame
  const SBk = calcDiscount(total, project_time_frame);

  return SBk;
};

const calc = (
  Vdaly,
  safety_benefits,
  project_time_frame,
  bike_pop_factors,
  walk_pop_factors,
) => {

  const pop_factors = {
    bicycling: bike_pop_factors,
    walking: walk_pop_factors,
  };

  const mode_share_yld_per_injury = {};

  for(const mode of MODES) {
    mode_share_yld_per_injury[mode] = 0;

    for(const age in pop_factors[mode]) {
      for(const sex in pop_factors[mode][age]) {
        const pop_factor = pop_factors[mode][age][sex];
        const yld_per_case = bike_ped_burden[mode][age][sex];
        const current = pop_factor * yld_per_case;

        mode_share_yld_per_injury[mode] += current;
      }
    }
  }

  // Monetized value per mode m and outcome o
  // e.g. VOmo.bike.injury is USD per bike injury
  // Vdaly varies by county
  const VOmo = {};

  for(const mode of MODES) {
    VOmo[mode] = {
      injury: Vdaly * mode_share_yld_per_injury[mode],
      death: VALUE_STATISTICAL_LIFE,
    }
  }

  const monetary = {};

  for(const estimate of ESTIMATES) {

    // Change in annual outcome o for mode m and effect size k
    // e.g. OCmok.bike.injury is the change (difference between
    // after and before) in occurrences of bike injuries due to
    // the project
    const OCmok = {
      bicycling: {
        injury: safety_benefits.bicycling.injury[estimate],
        death: safety_benefits.bicycling.death[estimate],
      },
      walking: {
        injury: safety_benefits.walking.injury[estimate],
        death: safety_benefits.walking.death[estimate],
      },
    };

    monetary[estimate] = _calc(
      OCmok,
      VOmo,
      project_time_frame,
    );
  }

  return monetary;
};

export {
  calc as default,
  _calc,
}
