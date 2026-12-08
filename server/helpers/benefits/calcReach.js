import { MongoClient } from 'mongodb';

import calcProjectLength from './calcProjectLength.js';

const calcReach = async (
  selectedWayIds,
  selectedIntersectionIds,
  userWays,
  userIntersections,
) => {

  let client;

  try {

    client = new MongoClient(process.env.MONGO_URI);

    const db = client.db('bctool');

    const waysQuery = {
      'properties.edge_uid': {
        '$in': selectedWayIds,
      },
    };

    const selectedWays = await db
      .collection('ways')
      .find(waysQuery)
      .toArray();

    const selectedIntersectionsQuery = {
      "properties.node_id": {
        "$in": selectedIntersectionIds,
      },
    };

    const selectedIntersections = await db
      .collection('intersections')
      .find(selectedIntersectionsQuery)
      .toArray();

    const adjacentIntersectionIds = [];

    for(const way of selectedWays) {

      if(!selectedIntersectionIds.includes(way.properties.source)) {
        adjacentIntersectionIds.push(way.properties.source);
      }

      if(!selectedIntersectionIds.includes(way.properties.target)) {
        adjacentIntersectionIds.push(way.properties.target);
      }
    }

    const uniqueAdjacentIntersectionIds = [
      ...new Set(adjacentIntersectionIds),
    ];

    const adjacentIntersectionsQuery = {
      "$and": [
        {
          "properties.node_id": {
            '$in': uniqueAdjacentIntersectionIds,
          },
        },
        {
          "properties.legs": {
            '$in': ["3", "4+"],
          },
        },
      ]
    };

    const adjacentIntersections = await db
      .collection('intersections')
      .find(adjacentIntersectionsQuery)
      .toArray();

    const totalLength = calcProjectLength(selectedWays, userWays);

    const totalIntersections = (
      selectedIntersections.length +
      adjacentIntersections.length +
      userIntersections.length
    );

    const hasOnlyUserMapSelections = Boolean(
      !selectedWays.length &&
      !selectedIntersections.length &&
      (userWays.length ||
      userIntersections.length)
    );

    return {
      selectedWays,
      selectedIntersections,
      totalLength,
      totalIntersections,
      hasOnlyUserMapSelections,
    };
  }
  finally {
    await client?.close();
  }
};

export default calcReach;
