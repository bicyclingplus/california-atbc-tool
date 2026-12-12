import { expect, test } from 'vitest';

import calcCost from './calcCost';

test('2025 dollars should be the same', async () => {
  const result = calcCost(2025, 12345);
  expect(result).toBe(12345);
});

test('2030 dollars should be less in 2025 dollars', async () => {
  const result = calcCost(2030, 12345);
  expect(result).toBeLessThan(12345);
});

test('2020 dollars should be more in 2025 dollars', async () => {
  const result = calcCost(2020, 12345);
  expect(result).toBeGreaterThan(12345);
});
