import { expect, test } from 'vitest';

import calcVdaly from './calcVdaly.js';
import calcSafetyMonetary from './calcSafetyMonetary.js';

test('safety output matches R script', async () => {

  // inputs
  const project_time_frame = 20;
  const project_county = "Shasta";
  const safety_benefits = {
    bicycling: {
      injury: {
        lower: 0.02061346149,
        mean: 0.01485010175,
        upper: 0.009752962076,
      },
      death: {
        lower: -4.165289142e-06,
        mean: 0.0001343276592,
        upper: 0.0003952039026,
      },
    },
    walking: {
      injury: {
        lower: 0.03512342217,
        mean: 0.04077006138,
        upper: 0.04645986885,
      },
      death: {
        lower: 0.001138003597,
        mean: 0.00549492887,
        upper: 0.00982402593,
      },
    },
  };

  const Vdaly = calcVdaly(project_county);

  const result = calcSafetyMonetary(
    Vdaly,
    safety_benefits,
    project_time_frame,
  );

  expect(result.lower).toBeCloseTo(285506.168999227, 8);
  expect(result.mean).toBeCloseTo(1156416.86958574, 8);
  expect(result.upper).toBeCloseTo(2046175.90814247, 8);

});
