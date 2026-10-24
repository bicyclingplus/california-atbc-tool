import { expect, test } from 'vitest';
import * as turf from "@turf/turf";

import calcECCmoj from './calcECCmoj.js';

const davis = turf.point([-121.7405, 38.5449]);
const endpoint = turf.destination(davis, 2640, 90, {units: "feet"});
const line = turf.lineString([
	davis.geometry.coordinates,
	endpoint.geometry.coordinates,
]);

line.properties = {
	bicycle_exposure_class: 'Medium',
	pred_bike_vol: 80,
	pedestrian_exposure_class: 'Medium',
	pred_ped_vol: 150,
	functional: 'Minor Road',
	urban: "Urban",
};

test('test 1', () => {

	const result = calcECCmoj(
		[line], // network ways
		[], // network intersections
		[], // user ways
		[], // user intersections
	);

	expect(result.bicycling.crash.roadway).toBeCloseTo(0.0341, 4);
});