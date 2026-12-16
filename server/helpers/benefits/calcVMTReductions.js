import {
    ESTIMATES,
    TRANSIT_FACTOR,
    TRANSIT_WALK_FRACTION,
    DAYS_PER_YEAR,
} from './constants.js';

const _calcPed = (travel, transit) => {
  return (
    (
      travel *
      (1 - TRANSIT_WALK_FRACTION[transit])
    )
    +
    (
      travel *
      TRANSIT_WALK_FRACTION[transit] *
      TRANSIT_FACTOR
    )
  );
};

const calcVMTReductions = (travel, transit, population) => {

  const results = {
    reduction: {},
    capita: {},
  };

  for(const estimate of ESTIMATES) {
    const combined = (
      travel.bike.carShift[estimate] +
      _calcPed(travel.pedestrian.carShift[estimate], transit)
    );

    const reduction = combined * DAYS_PER_YEAR;
    const pop = population.increase.total[estimate];
    const capita = reduction / pop;

    results.reduction[estimate] = reduction;
    results.capita[estimate] = capita;
  }

  return results;
};

export default calcVMTReductions;
