import util from 'util';

import calcReach from './calcReach.js';
import calcDemand from './calcDemand.js';
import calcBenefits from './calcBenefits.js';
import calcMonetary from './calcMonetary.js';
import calcBlocks from './calcBlocks.js';

const calcAll = async (
  selectedWayIds,
  selectedIntersectionIds,
  userWays,
  userIntersections,
  type,
  subtype,
  county,
  year,
  timeframe,
  transit,
  selectedInfrastructure,
  selectedNonInfrastructure,
  safety,
  cost,
) => {

  const reach = await calcReach(
    selectedWayIds,
    selectedIntersectionIds,
    userWays,
    userIntersections,
  );

  const {
    selectedWays,
    selectedIntersections,
    totalLength,
    totalIntersections,
    hasOnlyUserMapSelections,
  } = reach;

  // decorate the user features with the same
  // properties as network features so they
  // can be included in benefit calculations
  await calcBlocks(
    userWays,
    userIntersections,
  );

  const existingTravel = await calcDemand(
    selectedWays,
    userWays,
    selectedIntersections,
    userIntersections,
    totalLength,
  );

  const benefits = calcBenefits(
    type,
    subtype,
    county,
    year,
    timeframe,
    transit,
    totalLength,
    totalIntersections,
    existingTravel,
    selectedInfrastructure,
    selectedNonInfrastructure,
    hasOnlyUserMapSelections,
    selectedWays,
    selectedIntersections,
    safety,
    userWays,
    userIntersections,
  );

  if(type === 'infrastructure' || type === 'both') {

    benefits.monetary = await calcMonetary(
      year,
      timeframe,
      county,
      userWays,
      userIntersections,
      reach,
      benefits,
      cost,
    );
  }

  return {
    reach,
    existingTravel,
    benefits,
  }

};

export default calcAll;
