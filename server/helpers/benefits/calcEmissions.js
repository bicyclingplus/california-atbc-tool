import {
  GWPS,
  VEHICLE_TYPES,
  EMISSION_TYPES,
  ESTIMATES,
} from './constants.js';

import fleet_makeup from '../../data/fleet_makeup.json' with { type: 'json' };
import emission_rates from '../../data/emission_rates.json' with { type: 'json' };

const _calc = (county, year, vmtReductions) => {

  // Check if we have the necessary data in the lookup tables
  if(! (county in fleet_makeup)) {
    console.log(`Missing fleet makeup for: ${county}`);
    return null;
  }

  if(! (year in fleet_makeup[county])) {
    console.log(`Missing fleet makeup for start year ${year} for county ${county}`);
    return null;
  }

  if(! (county in emission_rates)) {
    console.log(`Missing emission rates for: ${county}`);
    return null;
  }

  if(! (year in emission_rates[county])) {
    console.log(`Missing emission rates for start year ${year} for county ${county}`);
    return null;
  }

  const benefits = {};

  // calculate the share of vmt reductions per vehicle type
  // taking into account the fraction of that vehicle
  // type of the total vehicles in the county
  const vehVMTReductions = {};

  for(const vehType of VEHICLE_TYPES) {

    vehVMTReductions[vehType] = {};

    for(const k of ESTIMATES) {
      vehVMTReductions[vehType][k] = (
        fleet_makeup[county][year][vehType] * vmtReductions[k]);
    }
  }

  // calculate the reductions for each emission type
  // by totaling the reductions for each vehicle type
  // taking into account the share of vmt reductions
  // per vehicle type calculated above and the
  // emission rate for that emission type and vehicle
  // type for the project county and project year
  benefits.reductions = {};

  for(const emissionType of EMISSION_TYPES) {

    benefits.reductions[emissionType] = {};

    for(const k of ESTIMATES) {
      benefits.reductions[emissionType][k] = 0;
    }

    for(const vehType of VEHICLE_TYPES) {

      for(const k of ESTIMATES) {
        benefits.reductions[emissionType][k] += (
          vehVMTReductions[vehType][k] *
          emission_rates[county][year][vehType][emissionType]
        );
      }
    }
  }

  // calculate the CO2 equivalent for CO2, CH4, and N2O combined
  benefits.equivalent = {};

  for(const k of ESTIMATES) {
    benefits.equivalent[k] = 0;
  }

  for(const equivalent in GWPS) {

    for(const k of ESTIMATES) {
      benefits.equivalent[k] += (
        benefits.reductions[equivalent][k] * GWPS[equivalent]
      );
    }
  }

  return benefits;
};

const calcEmissions = (county, year, vmt, population) => {

  const results = _calc(county, year, vmt.reduction);

  results.capita = {};

  for(const item in results.reductions) {
    results.capita[item] = {};
    for(const estimate of ESTIMATES) {
      const reduction = results.reductions[item][estimate];
      const pop = population.increase.total[estimate];
      const capita = reduction / pop;
      results.capita[item][estimate] = capita;
    }
  }

  return results;
};

export default calcEmissions;
