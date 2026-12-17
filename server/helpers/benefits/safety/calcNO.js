import util from 'util';

import {
  MODES,
  OUTCOMES,
  LOCATION_TYPES,
  ESTIMATES,
  POWER_SAFETY_IN_NUMBERS,
  SCALING_FACTORS,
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

        // length (ft) or count of this improvement
        // type for this element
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

        const summand = E_ek * N_e_over_L * I_e;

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

// NO_mojk
// estimated new outcome
const calc = (
  EO,
  CRF,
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

  const NO = {};

  for(const m of MODES) {
    NO[m] = {};

    for(const o of OUTCOMES) {
      NO[m][o] = {};

      for(const j of LOCATION_TYPES) {
        NO[m][o][j] = {};

        for(const k of ESTIMATES) {

          const blah = _calc(
            projectElementsWithTravelBenefits,
            selectedInfrastructure,
            m,
            k,
            L,
            num_intersections,
          );

          // EO_moj
          // estimated existing outcome

          // CRF_mojk
          // fractional reduction in outcome o
          // caused by the project overall

          NO[m][o][j][k] = (
            EO[m][o][j] *
            Math.pow(1 + blah, POWER_SAFETY_IN_NUMBERS) *
            CRF[m][o][j][k]
          );
        }
      }
    }
  }

  // console.log(util.inspect(NO, { showHidden: true, depth: null, colors: true }));

  return NO;
};

export {
  calc as default,
};
