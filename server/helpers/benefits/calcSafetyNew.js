import util from 'util';

import calcEO from "./safety/calcEO";
import calcCRF from "./safety/calcCRF";
import calcNO from "./safety/calcNO";

const calc = (
  ways,
  intersections,
  selectedInfrastructure,
  project_length,
  num_intersections,
) => {

  // EO_moj
  // estimated existing outcome
  const EO = calcEO(
    ways,
    intersections,
  );

  // CRF_mojk
  // fractional reduction in outcome o
  // caused by the project overall
  const CRF = calcCRF(
    selectedInfrastructure,
    project_length,
    num_intersections,
  );

  // NO_mojk
  // estimated new outcome
  const NO = calcNO(EO, CRF);

  // V_b_mj
  // volume of average daily users of mode m
  // at baseline b averaged over the project's
  // intersections
  // const V_b = calcV_b();

  // V_a_mjk
  // volume of average daily users of mode m
  // after (a) project
  // const V_a = calcV_b();

  // outputs
  // const OC = calcOC(EO, NO);
  // const RRR = calcRRR(EO, NO, V_b, V_a);
  // const ARR = calcARR(EO, NO, V_b, V_a);

  // // preserve previous interface
  // return {
  //   // needed for monetary benefits calculations
  //   diff: OC,
  //   // column in safety benefits table
  //   relativeRisk: RRR,
  //   // column in safety benefits table
  //   absoluteRisk: ARR,
  // };
};

export {
  calc as default,
};
