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

  // EO
  // estimated existing outcome
  const EO = calcEO(
    ways,
    intersections,
  );

  // CRF
  // fractional reduction in outcome o
  // caused by the project overall
  const CRF = calcCRF(
    selectedInfrastructure,
    project_length,
    num_intersections,
  );

  // NO
  // estimated new outcome
  const NO = calcNO();
};

export {
  calc as default,
};
