import { MongoClient, ObjectId } from 'mongodb';
import dotenv from 'dotenv';

import calcAll from '../helpers/benefits/calcAll.js';

dotenv.config({ path: '../.env'});

let client;

try {

  client = new MongoClient(process.env.MONGO_URI);

  const db = client.db('bctool');


  const projects = await db
    .collection('projects')
    .find({})
    .toArray();

  for(const project of projects) {

    // if(String(project._id) !== "64b0338241e08c5dff327a1e") continue;

    console.log(`Recalculating ${String(project._id)} (${project.details.name})`);

    const {
      benefits,
    } = await calcAll(
      project.scope.segments,
      project.scope.intersections,
      project.scope.userSegments,
      project.scope.userIntersections,
      project.details.type,
      project.details.subtype,
      project.details.county,
      project.details.year,
      project.details.timeframe,
      project.details.transit,
      project.elements.infrastructure,
      project.elements.nonInfrastructure,
      project.details.safety,
      project.details.cost,
      project.details.costYear,
    );

    // update the project
    project.benefits = benefits;

    const result = await db
      .collection('projects')
      .replaceOne(
          {
            _id: project._id,
          },
          project,
        );

    console.log("Success");
  }
}
finally {
  await client?.close();
}
