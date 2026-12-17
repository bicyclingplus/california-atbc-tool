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

    // if(String(project._id) !== "65b96b1151d4e1cea585c063") continue;

    console.log(`Migrating ${String(project._id)} (${project.details.name})`);

    // use the project year as the new costYear input
    project.details.costYear = project.details.year;

    const {
      benefits,
      existingTravel,
      reach,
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

    const {
      totalLength,
      totalIntersections,
    } = reach;

    // update the project
    project.benefits = benefits;
    project.existingTravel = existingTravel;
    project.scope.totalLength = totalLength;
    project.scope.totalIntersections = totalIntersections;

    for(const way of project.scope.userSegments) {
      delete way.properties.bicycle_exposure_class;
      delete way.properties.functional;
      delete way.properties.pedestrian_exposure_class;
      delete way.properties.length;
    }

    for(const intersection of project.scope.userIntersections) {
      delete intersection.properties.bicycle_exposure_class;
      delete intersection.properties.functional;
      delete intersection.properties.pedestrian_exposure_class;
    }

    delete project.details.safety.combined;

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
