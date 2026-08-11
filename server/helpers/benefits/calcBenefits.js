import calcProjectQualitative from './calcProjectQualitative.js';
import {
	calcTravelMiles,
	calcTravelCapita,
} from './calcTravel.js';
import calcVMTReductions from './calcVMTReductions.js';
import calcEmissions from './calcEmissions.js';
import calcHealth from './calcHealth.js';
import calcSafetyQualitative from './calcSafetyQualitative.js';
import calcSafetyQuantitative from './calcSafetyQuantitative.js';
import calcPopulation from './calcPopulation.js';

const calcBenefits = (
	project_type,
	project_subtype,
	project_county,
	project_year,
	project_time_frame,
	project_transit,
	project_length,
	num_intersections,
	existingTravel,
	selectedInfrastructure,
	selectedNonInfrastructure,
	hasOnlyUserMapSelections,
	selectedWays,
	selectedIntersections,
	safety,
	userWays,
	userIntersections,
) => {

	const benefits = {};

	benefits.projectQualitative = calcProjectQualitative(
		selectedInfrastructure, selectedNonInfrastructure);

	if(project_type === 'infrastructure' || project_type === 'both') {

		if(!hasOnlyUserMapSelections) {

      benefits.travel = calcTravelMiles(
      	selectedInfrastructure,
      	existingTravel,
      	project_length,
      	num_intersections);

      // project population by mode
      benefits.population = calcPopulation(benefits.travel.miles);

      benefits.travel.capita = calcTravelCapita(
      	benefits.travel.miles, benefits.population);

      benefits.vmt = calcVMTReductions(
      	benefits.travel.miles, project_transit, benefits.population);

      benefits.emissions = calcEmissions(
        project_county, project_year, benefits.vmt, benefits.population);

      benefits.health = calcHealth(benefits.travel.miles, benefits.population);

      benefits.safetyQuantitative = calcSafetyQuantitative(
      	selectedWays,
      	selectedIntersections,
      	selectedInfrastructure,
      	project_length,
      	num_intersections,
      	safety,
      	userWays,
				userIntersections,
				benefits.population,
      );
	  }

	  benefits.safetyQualitative = calcSafetyQualitative(
	  	selectedInfrastructure);

  }

  return benefits;
}

export default calcBenefits;
