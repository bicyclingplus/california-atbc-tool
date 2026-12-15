import {
  MongoClient,
  ObjectId,
} from 'mongodb';

class InvalidProjectIdError extends Error {
  constructor(message, options={}) {
    super(message, options);
    this.name = this.constructor.name;
  }
}

const aggregate = async (projectIds) => {
  const client = new MongoClient(process.env.MONGO_URI);

  try {

    const projects = [];

    for(const projectId of projectIds) {
      const project = await client
        .db('bctool')
        .collection('projects')
        .findOne({
          '_id': new ObjectId(projectId),
        });

      if(project) {

        if(project.details.type !== "non-infrastructure") {
          projects.push(project);
        }
      }
      else {
        throw new InvalidProjectIdError("Invalid project id in list");
      }
    }

    if(!projects.length) {
      return null;
    }

    const data = {
      monetary: [],
      travel_bike: [],
      travel_walk: [],
      population: [],
      health: [],
      safety: [],
      vmt: [],
      ghg: [],
      air: [],
    };

    for(const project of projects) {

      // xlsx library can't serialize the BSON type
      // so convert to string explicitly here
      const project_id = String(project._id);

      data.monetary.push([
        project_id,
        project.benefits.monetary.total.mean,
        project.benefits.monetary.health.total.mean,
        project.benefits.monetary.safety.mean,
        project.benefits.monetary.emissions.ghg.mean,
        project.benefits.monetary.emissions.air_quality.mean,
      ]);

      data.travel_bike.push([
        project_id,
        project.benefits.travel.miles.bike.total.mean,
        project.benefits.travel.miles.bike.carShift.mean,
        project.benefits.travel.miles.bike.routeShift.mean,
        project.benefits.travel.miles.bike.inducedTravel.mean,
        project.benefits.travel.miles.bike.otherShift.mean,
      ]);

      data.travel_walk.push([
        project_id,
        project.benefits.travel.miles.pedestrian.total.mean,
        project.benefits.travel.miles.pedestrian.carShift.mean,
        project.benefits.travel.miles.pedestrian.routeShift.mean,
        project.benefits.travel.miles.pedestrian.inducedTravel.mean,
        project.benefits.travel.miles.pedestrian.otherShift.mean,
      ]);

      data.population.push([
        project_id,
        project.benefits.population.increase.total.mean,
        project.benefits.population.increase.bike.mean,
        project.benefits.population.increase.pedestrian.mean,
      ]);

      data.health.push([
        project_id,
        project.benefits.health.mmet.total.mean,
        project.benefits.health.mmet.bike.mean,
        project.benefits.health.mmet.pedestrian.mean,
      ]);

      data.safety.push([
        project_id,
        project.benefits.safetyQuantitative.relativeRisk.bicycling.crash.mean,
        project.benefits.safetyQuantitative.relativeRisk.bicycling.injury.mean,
        project.benefits.safetyQuantitative.relativeRisk.bicycling.death.mean,
        project.benefits.safetyQuantitative.relativeRisk.walking.crash.mean,
        project.benefits.safetyQuantitative.relativeRisk.walking.injury.mean,
        project.benefits.safetyQuantitative.relativeRisk.walking.death.mean,
        project.benefits.safetyQuantitative.absoluteRisk.bicycling.crash.mean,
        project.benefits.safetyQuantitative.absoluteRisk.bicycling.injury.mean,
        project.benefits.safetyQuantitative.absoluteRisk.bicycling.death.mean,
        project.benefits.safetyQuantitative.absoluteRisk.walking.crash.mean,
        project.benefits.safetyQuantitative.absoluteRisk.walking.injury.mean,
        project.benefits.safetyQuantitative.absoluteRisk.walking.death.mean,
      ]);

      data.vmt.push([
        project_id,
        project.benefits.vmt.reduction.mean,
      ]);

      data.ghg.push([
        project_id,
        project.benefits.emissions.equivalent.mean,
        project.benefits.emissions.reductions.CO2.mean,
        project.benefits.emissions.reductions.CH4.mean,
        project.benefits.emissions.reductions.N2O.mean,
      ]);

      data.air.push([
        project_id,
        project.benefits.emissions.reductions.NOx.mean,
        project.benefits.emissions.reductions['PM2.5'].mean,
        project.benefits.emissions.reductions.PM10.mean,
        project.benefits.emissions.reductions.NH3.mean,
        project.benefits.emissions.reductions.CO.mean,
        project.benefits.emissions.reductions.SOx.mean,
      ]);
    }

    for(const item of Object.keys(data)) {
      if(!data[item].length) continue;
      const totals = ['Total'];
      for(let i = 1; i < data[item][0].length; i++) {
        totals.push(data[item].reduce((sum, current) => sum + current[i], 0))
      }
      data[item].push(totals);
    }

    data.projectIds = projectIds;

    return data;

  }
  catch (e) {
    if(e.name === 'BSONError') {
      throw new InvalidProjectIdError("Invalid project id in list");
    }
    else {
      throw(e);
    }
  }
  finally {
    await client.close();
  }
};

export {
  aggregate as default,
  InvalidProjectIdError,
};
