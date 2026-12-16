import { expect, test } from 'vitest';

import calcReach from '../calcReach';
import calcCRF from './calcCRF';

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

test('should return CRFmojk object', async () => {

  const reach = await calcReach(
    selectedWayIds,
    selectedIntersectionIds,
    [],
    [],
  );

  const {
    totalLength,
    totalIntersections,
  } = reach;

  const results = calcCRF(
    selectedInfrastructure,
    totalLength,
    totalIntersections,
  );

  expect(results).toBeDefined();
});
