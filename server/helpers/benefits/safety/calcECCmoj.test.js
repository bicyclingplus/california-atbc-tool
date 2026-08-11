import { expect, test } from 'vitest';
import * as turf from "@turf/turf";

import calcECCmoj from './calcECCmoj.js';

const davis = turf.point([-121.7405, 38.5449]);
const endpoint = turf.destination(davis, 0.160934, 90);
const line = turf.lineString([
	davis.geometry.coordinates,
	endpoint.geometry.coordinates,
]);

line.properties = {
	bicycle_exposure_class: 'Medium',
	pred_bike_vol: 50,
	pedestrian_exposure_class: 'Medium',
	pred_ped_vol: 100,
	functional: 'Minor Road',
};

test('test 1', () => {

	const result = calcECCmoj(
		[line], // network ways
		[], // network intersections
		[], // user ways
		[], // user intersections
	);

	expect(result.bicycling.crash.roadway).toBe(0.003678222259354256);
});