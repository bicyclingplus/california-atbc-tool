import util from 'util';

import calcEO from "./safety/calcEO";
import calcCRF from "./safety/calcCRF";
import calcNO from "./safety/calcNO";
import calcV_a from './safety/calcV_a';
import calcV_b from './safety/calcV_b';
import calcOC from './safety/calcOC';
import calcARR from './safety/calcARR';
import calcRRR from './safety/calcRRR';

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
  const NO = calcNO(
    EO,
    CRF,
    selectedInfrastructure,
    project_length,
    num_intersections,
  );

  // V_b_mj
  // volume of average daily users of mode m
  // at baseline b averaged over the project's
  // intersections
  const V_b = calcV_b(
    ways,
    intersections,
  );

  // V_a_mjk
  // volume of average daily users of mode m
  // after (a) project
  const V_a = calcV_a(
    V_b,
    selectedInfrastructure,
    project_length,
    num_intersections,
  );

  // outputs
  const OC = calcOC(EO, NO);
  const RRR = calcRRR(EO, NO, V_b, V_a);
  const ARR = calcARR(EO, NO, V_b, V_a);

  // preserve previous interface
  const benefts = {
    // needed for monetary benefits calculations
    diff: OC,
    // column in safety benefits table
    relativeRisk: RRR,
    // column in safety benefits table
    absoluteRisk: ARR,
  };

  // console.log(util.inspect(benefts, { showHidden: true, depth: null, colors: true }));

  return benefts;
};

export {
  calc as default,
};
