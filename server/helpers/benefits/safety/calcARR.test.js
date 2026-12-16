import { expect, test } from 'vitest';

import calcReach from '../calcReach';
import calcEO from './calcEO';
import calcCRF from './calcCRF';
import calcNO from './calcNO';
import calcV_a from './calcV_a';
import calcV_b from './calcV_b';
import calcARR from './calcARR';

const selectedWayIds = [
  "356424595",
];

const selectedIntersectionIds = [
  "-155389.810562_61071.083461",
  "-155481.391413_61052.318327"
];

const selectedInfrastructure = {
    "crossing-island": {
        "new": 2,
        "upgrade": 0,
        "retrofit": 0,
    },
    "raised-crossing": {
        "new": 1,
        "upgrade": 0,
        "retrofit": 0,
    },
    "protected-bike-lane": {
        "new": 300,
        "upgrade": 0,
        "retrofit": 0,
    },
    "conventional-bike-lane": {
        "new": 300,
        "upgrade": 0,
        "retrofit": 0,
    },
    "lighting-intersection": {
        "new": 1,
        "upgrade": 0,
        "retrofit": 0,
    },
}

test('should return ARR object', async () => {

  const reach = await calcReach(
    selectedWayIds,
    selectedIntersectionIds,
    [],
    [],
  );

  const {
    selectedWays,
    selectedIntersections,
    totalLength,
    totalIntersections,
  } = reach;

  const EO = calcEO(
    selectedWays,
    selectedIntersections,
  );

  const CRF = calcCRF(
    selectedInfrastructure,
    totalLength,
    totalIntersections,
  );

  const NO = calcNO(
    EO,
    CRF,
    selectedInfrastructure,
    totalLength,
    totalIntersections,
  );

  const V_b = calcV_b(
    selectedWays,
    selectedIntersections,
  );

  const V_a = calcV_a(
    V_b,
    selectedInfrastructure,
    totalLength,
    totalIntersections,
  );

  const results = calcARR(EO, NO, V_b, V_a);

  expect(results).toBeDefined();
});
