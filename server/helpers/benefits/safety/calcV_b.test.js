import { expect, test } from 'vitest';

import calcReach from '../calcReach';
import calcV_b from './calcV_b';

const selectedWayIds = [
  "356424595",
];

const selectedIntersectionIds = [
  "-155389.810562_61071.083461",
  "-155481.391413_61052.318327"
];

test('should return V_b object', async () => {

  const reach = await calcReach(
    selectedWayIds,
    selectedIntersectionIds,
    [],
    [],
  );

  const {
    selectedWays,
    selectedIntersections,
  } = reach;

  const results = calcV_b(
    selectedWays,
    selectedIntersections,
  );

  expect(results).toBeDefined();
});
