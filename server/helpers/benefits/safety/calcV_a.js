import util from 'util';

import {
  MODES,
  LOCATION_TYPES,
  ESTIMATES,
  SCALING_FACTORS
} from '../constants.js';

import calcLength from './calcLength.js';
import calcShare from '../calcShare.js';
import getElement from '../getElement.js';

import travel_volume from "../../../data/travel_volume.json" with { type: "json" };

const _calc = (
  projectElementsWithTravelBenefits,
  selectedInfrastructure,
  m,
  k,
  V_b,
  L,
  num_intersections,
) => {

  let total = 0;

  for(const element in projectElementsWithTravelBenefits) {

    const elementSizes = selectedInfrastructure[element];
    const elementDetails = getElement(element);

    for(const mode in projectElementsWithTravelBenefits[element]) {

      // ignore this benefit if
      // it's not for this mode
      if(mode !== m) continue;

      const E_ek = projectElementsWithTravelBenefits[element][mode][k] / 100;

      for(const improvement_type in SCALING_FACTORS) {

        const N_e = elementSizes[improvement_type];

        // ignore this element for this
        // improvement type if
        // it has a size of zero
        if(N_e === 0) continue;

        const I_e = SCALING_FACTORS[improvement_type];

        const { share: N_e_over_L } = calcShare(
          elementDetails,
          N_e,
          L,
          num_intersections,
        );

        const summand = V_b * E_ek * N_e_over_L * I_e;

        // console.log("element", element)
        // console.log("V_b", V_b)
        // console.log("E_ek", E_ek)
        // console.log("N_e", N_e)
        // console.log("N_e_over_L", N_e_over_L)
        // console.log("I_e", I_e)
        // console.log("summand", summand)
        // console.log("===============================")

        total += summand;
      }
    }
  }

  return total;
}


const calc = (
  V_b,
  selectedInfrastructure,
  project_length,
  num_intersections,
) => {

  const L = calcLength(selectedInfrastructure, project_length);
  const projectElements = Object.keys(selectedInfrastructure);
  const projectElementsWithTravelBenefits = {};

  for(const element in travel_volume) {
    if(projectElements.includes(element)) {
      projectElementsWithTravelBenefits[element] = travel_volume[element];
    }
  }

  const V_a = {};

  for(const m of MODES) {
    V_a[m] = {};

    for(const j of LOCATION_TYPES) {

      V_a[m][j] = {};

      for(const k of ESTIMATES) {

        V_a[m][j][k] = V_b[m][j] + _calc(
          projectElementsWithTravelBenefits,
          selectedInfrastructure,
          m,
          k,
          V_b[m][j],
          L,
          num_intersections,
        );
      }
    }
  }

  // console.log(util.inspect(V_b, { showHidden: true, depth: null, colors: true }));
  // console.log(util.inspect(V_a, { showHidden: true, depth: null, colors: true }));

  return V_a;

};

export {
  calc as default,
};
