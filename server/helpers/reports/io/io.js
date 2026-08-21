import { MongoClient, ObjectId } from 'mongodb';
import { BSONError } from 'bson';

import calcAll from '../../benefits/calcAll.js';

// inputs
import IO_Project from './project.js';
import IO_Safety from './safety.js';
import IO_Segments from './segments.js';
import IO_Intersections from './intersections.js';
import IO_User_Segments from './user_segments.js';
import IO_User_Intersections from './user_intersections.js';
import IO_Infrastructure from './infrastructure.js';
import IO_Non_Infrastructure from './non_infrastructure.js';

// outputs
import IO_Reach from './reach.js';
import IO_Travel from './travel.js';
import IO_Quantitative from './quantitative.js';
import IO_VMT from './vmt.js';
import IO_Emissions from './emissions.js';
import IO_Physical from './physical.js';
import IO_General from './general.js';
import IO_Qualitative from './qualitative.js';
import IO_Population from './population.js';
import IO_Monetary from './monetary.js';

const io = async (ids) => {

  console.log('Starting I/O report');

  let client;

  try {

    client = new MongoClient(process.env.MONGO_URI, {
      // directConnection: true,
    });

    const db = client.db('bctool');
    const projects = db.collection('projects');
    const ways = db.collection('ways');
    const intersections = db.collection('intersections');

    for(const projectId of ids) {

      console.log(`starting project ${projectId}`);

      try {
        const project = await projects.findOne({
          '_id': new ObjectId(projectId),
        });

        if(project === null) {
          console.log(`Couldn't find project with id: ${projectId}`);
          continue;
        }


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
        );

        // INPUTS
        IO_Project(
          projectId,
          project.details,
        );

        IO_Safety(
          projectId,
          project.details.safety,
        );

        IO_Segments(
          projectId,
          reach.selectedWays,
        );

        IO_Intersections(
          projectId,
          reach.selectedIntersections,
        );

        IO_User_Segments(
          projectId,
          project.scope.userSegments,
        );

        IO_User_Intersections(
          projectId,
          project.scope.userIntersections,
        );

        IO_Infrastructure(
          projectId,
          project.elements.infrastructure,
        );

        IO_Non_Infrastructure(
          projectId,
          project.elements.nonInfrastructure,
        );

        // OUTPUTS
        IO_Reach(
          projectId,
          reach.totalLength,
          reach.totalIntersections,
        );

        // we require some selections from the network
        // for these because they all rely on properties
        // from network features
        if(!reach.hasOnlyUserMapSelections) {

          IO_Monetary(
            projectId,
            benefits.monetary
          );

          IO_Travel(
            projectId,
            benefits.travel
          );

          IO_Population(
            projectId,
            benefits.population
          );

          IO_Physical(
            projectId,
            benefits.health,
          );

          IO_Quantitative(
            projectId,
            benefits.safetyQuantitative,
          );

          IO_VMT(
            projectId,
            benefits.vmt,
          );

          IO_Emissions(
            projectId,
            benefits.emissions,
          );
        }

        IO_General(
          projectId,
          benefits.projectQualitative,
        );

        IO_Qualitative(
          projectId,
          benefits.safetyQualitative,
        );
      }
      catch (e) {
        if(BSONError.isBSONError(e)) {
          console.log(`Invalid project id: ${projectId}`);
        }
        else {
          throw e;
        }
      }
    }
  }
  finally {
    await client?.close();
  }
}

export default io;
