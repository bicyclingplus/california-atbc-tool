import util from 'util';

import {
  MODES,
  OUTCOMES,
  LOCATION_TYPES,
  ESTIMATES,
  SCALING_FACTORS,
} from '../constants.js';

import calcLength from './calcLength.js';
import calcShare from '../calcShare.js';
import getElement from '../getElement.js';

import quantitative from "../../../data/quantitative.json" with { type: "json" };

// CRF_mojk
// fractional reduction in outcome o
// caused by the project overall
const calc = (
  selectedInfrastructure,
  project_length,
  num_intersections,
) => {

  const CRF = {};

  // init object with all ones (no effect)
  for(const m of MODES) {
    CRF[m] = {};

    for(const o of OUTCOMES) {
      CRF[m][o] = {};

      for(const j of LOCATION_TYPES) {
        CRF[m][o][j] = {};

        for(const k of ESTIMATES) {
          CRF[m][o][j][k] = 1;
        }
      }
    }
  }

  // quantitative combined mode is removed
  // and replaced with 50/50 split for
  // bicycling and walking modes
  for(const element in quantitative) {
    const benefits = [];

    for(const benefit of quantitative[element]) {

      if(benefit.mode === "combined") {
        benefits.push({
          ...benefit,
          mode: "bicycling",
          lower: benefit.lower * 0.5,
          mean: benefit.mean * 0.5,
          upper: benefit.upper * 0.5,
        });
        benefits.push({
          ...benefit,
          mode: "walking",
          lower: benefit.lower * 0.5,
          mean: benefit.mean * 0.5,
          upper: benefit.upper * 0.5,
        });
      }
      else {
        benefits.push(benefit);
      }
    }

    quantitative[element] = benefits;
  }

  // console.log(util.inspect(quantitative, { showHidden: true, depth: null, colors: true }));

  // total project length or count
  const L = calcLength(selectedInfrastructure, project_length);

  const projectElements = Object.keys(selectedInfrastructure);
  const projectQuantitative = {};

  for(const element in quantitative) {
    if(projectElements.includes(element)) {
      projectQuantitative[element] = quantitative[element];
    }
  }

  for(const element in projectQuantitative) {

    const elementSizes = selectedInfrastructure[element];
    const elementDetails = getElement(element);

    for(const benefit of projectQuantitative[element]) {

      const {
        mode: m,
        outcome: o,
        location_type: j,
      } = benefit;

      // ignore old outcomes that
      // may still be present
      // (e.g. crime)
      if(!OUTCOMES.includes(o)) {
        continue;
      }

      // estimates (lower/mean/upper)
      for(const k of ESTIMATES) {

        // fractional reduction in outcome o
        // caused by the project element (e),
        // effect size k
        const S_ek = benefit[k] / 100;

        // improvement types (new/upgrade/retrofit)
        for(const improvementType in SCALING_FACTORS) {

          // length or count of the project element (e)
          const N_e = elementSizes[improvementType];

          // skip if there is no size
          // for this improvement type
          if(N_e === 0) {
            continue;
          }

          // improvement type for element (e)
          const I_e = SCALING_FACTORS[improvementType];

          const { share: N_e_over_L } = calcShare(
            elementDetails,
            N_e,
            L,
            num_intersections,
          );

          const CRFmojk = (1 - (S_ek * N_e_over_L * I_e));

          // console.log("element", element)
          // console.log("m", m)
          // console.log("o", o)
          // console.log("j", j)
          // console.log("k", k)
          // console.log("S_ek", S_ek)
          // console.log("N_e", N_e)
          // console.log("L", L)
          // console.log("I", I)
          // console.log("I_e", I_e)
          // console.log("N_e_divided_by_L", N_e_divided_by_L)
          // console.log("CRFmojk", CRFmojk)

          CRF[m][o][j][k] *= CRFmojk;
        }
      }
    }
  }

  // console.log(util.inspect(CRF, { showHidden: true, depth: null, colors: true }));

  return CRF;
};

export {
  calc as default,
};
