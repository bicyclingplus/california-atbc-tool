import { expect, test } from 'vitest';
import {
  _calc_air_quality_monetary,
  _calc_GHG_monetary,
} from './calcEmissionsMonetary.js';

test('ghg 1 year', () => {
  const result = _calc_GHG_monetary(
    2026,
    1,
    1000000,
  );

  expect(result).toBeCloseTo(254.83, 2);
});

test('ghg 20 year', () => {
  const result = _calc_GHG_monetary(
    2026,
    20,
    1000000,
  );

  expect(result).toBeCloseTo(4264.72, 2);
});

test('pm2.5 1 year', () => {
  const result = _calc_air_quality_monetary(
    2026,
    1,
    1000000,
  );

  expect(result).toBeCloseTo(760727, 0);
});

test('pm2.5 20 year', () => {
  const result = _calc_air_quality_monetary(
    2026,
    20,
    1000000,
  );

  expect(result).toBeCloseTo(11824091, 0);
});
