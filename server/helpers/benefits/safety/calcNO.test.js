import { expect, test } from 'vitest';

import calcReach from '../calcReach';
import calcEO from './calcEO';
import calcCRF from './calcCRF';
import calcNO from './calcNO';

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

test('should return NO object', async () => {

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

  const results = calcNO(
    EO,
    CRF,
    selectedInfrastructure,
    totalLength,
    totalIntersections,
  );

  expect(results).toBeDefined();
});
