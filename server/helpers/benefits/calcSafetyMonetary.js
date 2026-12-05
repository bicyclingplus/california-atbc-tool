import {
  VALUE_STATISTICAL_LIFE,
  ESTIMATES,
  MODES,
  MODE_SHARE_YLD_PER_INJURY,
} from './constants.js';

import calcDiscount from './calcDiscount.js';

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
) => {

  // Monetized value per mode m and outcome o
  // e.g. VOmo.bike.injury is USD per bike injury
  // Vdaly varies by county
  const VOmo = {
    bicycling: {
      injury: Vdaly * MODE_SHARE_YLD_PER_INJURY.bicycling,
      death: VALUE_STATISTICAL_LIFE,
    },
    walking: {
      injury: Vdaly * MODE_SHARE_YLD_PER_INJURY.walking,
      death: VALUE_STATISTICAL_LIFE,
    },
  };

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
