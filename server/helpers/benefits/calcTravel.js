import {
  SCALING_FACTORS,
  ESTIMATES,
  INDUCED_TRAVEL,
  ROUTE_SHIFT,
  CAR_SHIFT,
  OTHER_SHIFT,
} from './constants.js';

import calcShare from './calcShare.js';
import calcLength from "./safety/calcLength.js";
import getElement from './getElement.js';
import c from '../collector.js';

import travel_volume from "../../data/travel_volume.json" with { type: "json" };

const _calcPartial = (total, percent) => {

  const increase = {};

  for(let k of ESTIMATES) {
    increase[k] = (
      total[k] *
      (percent / 100)
    );
  }

  return increase;
};

const _calcTravelMode = (
  m,
  selectedInfrastructure,
  existingTravel,
  project_length,
  num_intersections) => {

  const length_to_use = calcLength(selectedInfrastructure, project_length);

  const travel = {};

  // the travel model was supposed to provide
  // lower, mean, and upper estimates, but it
  // doesn't yet, so take the mean value as
  // the starting point for all three for now
  travel.existing = {};

  for(let k of ESTIMATES) {
    travel.existing[k] = existingTravel;
  }

  // build a list of all increases for the selected
  // elements in the project
  const increases = [];

  for(let i in selectedInfrastructure) {

    // does element have travel benefits
    if(!(i in travel_volume)) {
      continue;
    }

    // does element have travel benefits for this mode
    if(!(m in travel_volume[i])) {
      continue;
    }

    const benefit = travel_volume[i][m];
    const element = getElement(i);
    const { calc_units, units } = element;

    // calculate the increase for each improvement
    // type for this element
    for(let T in SCALING_FACTORS) {

      const value = selectedInfrastructure[i][T];

      // skip if not filled in
      if(value === 0) {
        continue;
      }

      const share = calcShare(
        element, value, length_to_use, num_intersections);

      // calculate the increase in travel for this benefit
      // using the benefit percentage, the existing travel,
      // the project share, and the type of improvement
      const increase = {};

      for(let k of ESTIMATES) {
        increase[k] = (
          (benefit[k] / 100) *
          travel.existing[k] *
          share.share *
          SCALING_FACTORS[T]
        );

        // debug
        // todo add mode?
        c.put('travel', 'adjustments', [
          i,
          calc_units,
          units,
          T,
          value,
          share.Ni,
          share.L,
          k,
          travel.existing[k],
          (benefit[k] / 100),
          share.share,
          SCALING_FACTORS[T],
          increase[k],
        ]);
      }

      increases.push(increase);
    }
  }

  // total up the increases in travel
  travel.total = {};

  for(let k of ESTIMATES) {
    travel.total[k] = 0;
  }

  for(let increase of increases) {
    for(let k of ESTIMATES) {
      travel.total[k] += increase[k];
    }
  }

  // calculate specific increases as a fraction
  // of the total travel increase
  travel.inducedTravel = _calcPartial(travel.total, INDUCED_TRAVEL[m]);
  travel.routeShift = _calcPartial(travel.total, ROUTE_SHIFT[m]);
  travel.carShift = _calcPartial(travel.total, CAR_SHIFT[m]);
  travel.otherShift = _calcPartial(travel.total, OTHER_SHIFT[m]);

  // calculate the total projected travel for the project
  // with the selected benefits as the sum of the
  // estimated existing travel in the project and the
  // total increase in travel for the benefits
  travel.projected = {};

  for(let k of ESTIMATES) {
    travel.projected[k] = (
      travel.existing[k] +
      travel.total[k]
    );
  }

  // debug
  for(let k of ESTIMATES) {
    c.put('travel', 'projected', [
      k,
      travel.existing[k],
      travel.total[k],
      travel.inducedTravel[k],
      travel.routeShift[k],
      travel.carShift[k],
      travel.otherShift[k],
      travel.projected[k],
    ]);
  }

  return travel;
};

const _calc = (
  selectedInfrastructure,
  existingTravel,
  project_length,
  num_intersections) => {

  let travel = {};

  c.addPrepends('travel', 'projected', ['bicycling']);
  c.addPrepends('travel', 'adjustments', ['bicycling']);

  travel.bike = _calcTravelMode(
    'bicycling',
    selectedInfrastructure,
    existingTravel.bike,
    project_length,
    num_intersections);

  c.changePrepend('travel', 'projected', 1, 'walking');
  c.changePrepend('travel', 'adjustments', 1, 'walking');

  travel.pedestrian = _calcTravelMode(
    'walking',
    selectedInfrastructure,
    existingTravel.pedestrian,
    project_length,
    num_intersections);

  return travel;
};

const calcTravelMiles = (
  selectedInfrastructure,
  travel,
  project_length,
  num_intersections) => {

  const result = {};

  c.setPrepends('travel', 'projected', ['travel']);
  c.setPrepends('travel', 'adjustments', ['travel']);

  result.miles = _calc(selectedInfrastructure, travel,
            project_length, num_intersections);

  result.percent = {};

  for(const mode of ['bike', 'pedestrian']) {

    result.percent[mode] = {};

    for(const estimate of ESTIMATES) {

      const existing = result.miles[mode].existing[estimate];

      // protect against division by zero
      if(existing !== 0) {
        const projected = result.miles[mode].projected[estimate];

        // calculate percent of change
        result.percent[mode][estimate] = (
          ((projected - existing) / existing) * 100
        );
      }
      else {
        result.percent[mode][estimate] = 0;
      }
    }
  }

  return result;
};

const calcTravelCapita = (travel, population) => {
  const result = {};

  const modes = ['bike', 'pedestrian'];
  const columns = [
    'carShift',
    'routeShift',
    'inducedTravel',
    'otherShift',
    'total',
  ];

  for(const mode of modes) {
    result[mode] = {}

    for(const column of columns) {
      result[mode][column] = {};

      for(const estimate of ESTIMATES) {

        const pop = population.increase[mode][estimate];

        // protect against division by zero
        if(pop !== 0) {

          const miles = travel[mode][column][estimate];
          const capita = miles / pop;

          result[mode][column][estimate] = capita;
        }
        else {
          result[mode][column][estimate] = 0;
        }
      }
    }
  }

  return result;
};

export {
  calcTravelMiles as default,
  calcTravelMiles,
  calcTravelCapita,
  _calc,
};
