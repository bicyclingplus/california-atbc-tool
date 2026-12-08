import { expect, test } from 'vitest';

import calcReach from './calcReach';
import calcDemand from './calcDemand';

const selectedWayIds = [
  "356424595",
];

const selectedConnectedIntersectionIds = [
  "-155389.810562_61071.083461",
];

const selectedIsolatedIntersectionIds = [
  "-155473.805671_60915.659022",
];

// currently failing because of the weighting
test('project with only selected intersections is greater than 0', async () => {

  const reach = await calcReach(
    [],
    selectedConnectedIntersectionIds,
    [],
    [],
  );

  const {
    selectedWays,
    selectedIntersections,
    totalLength,
  } = reach;

  const demand = await calcDemand(
    selectedWays,
    selectedIntersections,
    totalLength,
  );

  expect(demand.bike).toBeGreaterThan(0);
  expect(demand.pedestrian).toBeGreaterThan(0);
});

test('project with only selected ways is greater than 0', async () => {

  const reach = await calcReach(
    selectedWayIds,
    [],
    [],
    [],
  );

  const {
    selectedWays,
    selectedIntersections,
    totalLength,
  } = reach;

  const demand = await calcDemand(
    selectedWays,
    selectedIntersections,
    totalLength,
  );

  expect(demand.bike).toBeGreaterThan(0);
  expect(demand.pedestrian).toBeGreaterThan(0);
});

test('selected, connected intersections DO NOT contribute', async () => {
  const reach1 = await calcReach(
    selectedWayIds,
    [],
    [],
    [],
  );

  const {
    selectedWays: selectedWays1,
    selectedIntersections: selectedIntersections1,
    totalLength: totalLength1,
  } = reach1;

  const demand1 = await calcDemand(
    selectedWays1,
    selectedIntersections1,
    totalLength1,
  );

  const reach2 = await calcReach(
    selectedWayIds,
    selectedConnectedIntersectionIds,
    [],
    [],
  );

  const {
    selectedWays: selectedWays2,
    selectedIntersections: selectedIntersections2,
    totalLength: totalLength2,
  } = reach2;

  const demand2 = await calcDemand(
    selectedWays2,
    selectedIntersections2,
    totalLength2,
  );

  expect(demand2.bike).toEqual(demand1.bike);
  expect(demand2.pedestrian).toEqual(demand1.pedestrian);
});

test('selected, isolated intersections DO contribute', async () => {
  const reach1 = await calcReach(
    selectedWayIds,
    [],
    [],
    [],
  );

  const {
    selectedWays: selectedWays1,
    selectedIntersections: selectedIntersections1,
    totalLength: totalLength1,
  } = reach1;

  const demand1 = await calcDemand(
    selectedWays1,
    selectedIntersections1,
    totalLength1,
  );

  const reach2 = await calcReach(
    selectedWayIds,
    selectedIsolatedIntersectionIds,
    [],
    [],
  );

  const {
    selectedWays: selectedWays2,
    selectedIntersections: selectedIntersections2,
    totalLength: totalLength2,
  } = reach2;

  const demand2 = await calcDemand(
    selectedWays2,
    selectedIntersections2,
    totalLength2,
  );

  expect(demand2.bike).toBeGreaterThan(demand1.bike);
  expect(demand2.pedestrian).toBeGreaterThan(demand1.pedestrian);
});

test('user ways affect project length', async () => {
  const reach1 = await calcReach(
    selectedWayIds,
    [],
    [],
    [],
  );

  const {
    selectedWays: selectedWays1,
    selectedIntersections: selectedIntersections1,
    totalLength: totalLength1,
  } = reach1;

  const demand1 = await calcDemand(
    selectedWays1,
    selectedIntersections1,
    totalLength1,
  );

  const reach2 = await calcReach(
    selectedWayIds,
    [],
    [
      {
        "type": "Feature",
        "geometry": {
          "type": "LineString",
          "coordinates": [
            [
              -121.7864298883058,
              38.55264262533291,
            ],
            [
              -121.7850673090393,
              38.552936286444925,
            ],
          ],
        },
        "properties": {
          "id": "dcf229d3-d729-4d41-a383-df23b0ea25d1",
          "one_way_ca": false,
        },
      }
    ],
    [],
  );

  const {
    selectedWays: selectedWays2,
    selectedIntersections: selectedIntersections2,
    totalLength: totalLength2,
  } = reach2;

  const demand2 = await calcDemand(
    selectedWays2,
    selectedIntersections2,
    totalLength2,
  );

  expect(demand2.bike).toBeLessThan(demand1.bike);
  expect(demand2.pedestrian).toBeLessThan(demand1.pedestrian);
});
