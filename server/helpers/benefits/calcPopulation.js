import {
  ESTIMATES,
  AVG_BIKE_DIST,
  AVG_WALK_DIST,
} from './constants.js';

const calcPopulation = (travel_benefits) => {

  const result = {};
  const pop_types = ['existing', 'increase', 'projected'];
  const pop_type_to_prop = {
    existing: 'existing',
    increase: 'total',
    projected: 'projected',
  };

  for(const pop_type of pop_types) {
    result[pop_type] = {
      bike: {},
      pedestrian: {},
      total: {},
    };

    const prop = pop_type_to_prop[pop_type];

    for(const estimate of ESTIMATES) {

      const bike_pop = travel_benefits.bike[prop][estimate] / AVG_BIKE_DIST;
      const walk_pop = travel_benefits.pedestrian[prop][estimate] / AVG_WALK_DIST;
      const total_pop = bike_pop + walk_pop;

      result[pop_type].bike[estimate] = bike_pop;
      result[pop_type].pedestrian[estimate] = walk_pop;
      result[pop_type].total[estimate] = total_pop;
    }
  }

  return result;
};

export default calcPopulation;
