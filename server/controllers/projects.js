import {
  MongoClient,
  ObjectId,
} from 'mongodb';
import Ajv from 'ajv';
import * as turf from "@turf/turf";

import schemas from '../schemas/schemas.js';

import calcReach from '../helpers/benefits/calcReach.js';
import calcAll from '../helpers/benefits/calcAll.js';
import create from '../helpers/pdf/create.js';

const postProject = async (req, res) => {
  const ajv = new Ajv({schemas});
  const validate = ajv.getSchema("schemas/project.schema.json");
  const valid = validate(req.body);

  if(!valid) {
    return res.status(400).json({
      'error': 'Bad post data',
    });
  }

  const {
    // details
    county,
    year,
    name,
    developer,
    cost,
    timeframe,
    type,
    subtype,
    transit,
    safety,

    // reach
    selectedWayIds,
    selectedIntersectionIds,
    userWays,
    userIntersections,

    //elements
    selectedInfrastructure,
    selectedNonInfrastructure,
  } = req.body;

  const {
    benefits,
    existingTravel,
    reach,
  } = await calcAll(
    selectedWayIds,
    selectedIntersectionIds,
    userWays,
    userIntersections,
    type,
    subtype,
    county,
    year,
    timeframe,
    transit,
    selectedInfrastructure,
    selectedNonInfrastructure,
    safety,
    cost,
  );

  const {
    selectedWays,
    selectedIntersections,
    totalLength,
    totalIntersections,
  } = reach;

  const features = {
    type: 'FeatureCollection',
    features: [
      ...selectedWays,
      ...selectedIntersections,
      ...userWays,
      ...userIntersections,
    ]
  };

  const bbox = turf.bbox(features);

  const bounds = [
    [bbox[1], bbox[0]],
    [bbox[3], bbox[2]],
  ];

  const date = new Date().toISOString();

  const project = {
    details: {
      county,
      year,
      name,
      date,
      developer,
      cost,
      timeframe,
      type,
      subtype,
      transit,
      safety,
    },
    scope: {
      segments: selectedWays.map(el => el.properties.edge_uid),
      intersections: selectedIntersections.map(el => el.properties.node_id),
      userSegments: userWays,
      userIntersections,
      totalLength,
      totalIntersections,
      bounds,
    },
    elements: {
      infrastructure: selectedInfrastructure,
      nonInfrastructure: selectedNonInfrastructure,
    },
    existingTravel,
    benefits,
  };

  const client = new MongoClient(process.env.MONGO_URI);

  try {
    const db = client.db('bctool');

    const result = await db
      .collection('projects')
      .insertOne(project);

    return res.json({
      message: 'Project added successfully',
      id: result.insertedId,
    });
  }
  finally {
    await client.close();
  }
};

const getProject = (req, res) => {
  return res.json(req.locals.project);
};

const getProjectPDF = (req, res) => {

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename="caltrans-bc-tool-export.pdf"');

  create(req.locals.project, res);
};

const postAggegate = async (req, res) => {

  const client = new MongoClient(process.env.MONGO_URI);

  try {

    const projects = [];

    for(const projectId of req.body.projectIds) {
      const project = await client
        .db('bctool')
        .collection('projects')
        .findOne({
          '_id': new ObjectId(projectId),
        });

      if(project) {
        projects.push(project);
      }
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
      data.monetary.push([
        project._id,
        project.benefits.monetary.total.mean,
        project.benefits.monetary.health.total.mean,
        project.benefits.monetary.safety.mean,
        project.benefits.monetary.emissions.ghg.mean,
        project.benefits.monetary.emissions.air_quality.mean,
      ]);

      data.travel_bike.push([
        project._id,
        project.benefits.travel.miles.bike.total.mean,
        project.benefits.travel.miles.bike.carShift.mean,
        project.benefits.travel.miles.bike.routeShift.mean,
        project.benefits.travel.miles.bike.inducedTravel.mean,
        project.benefits.travel.miles.bike.otherShift.mean,
      ]);

      data.travel_walk.push([
        project._id,
        project.benefits.travel.miles.pedestrian.total.mean,
        project.benefits.travel.miles.pedestrian.carShift.mean,
        project.benefits.travel.miles.pedestrian.routeShift.mean,
        project.benefits.travel.miles.pedestrian.inducedTravel.mean,
        project.benefits.travel.miles.pedestrian.otherShift.mean,
      ]);

      data.population.push([
        project._id,
        project.benefits.population.increase.total.mean,
        project.benefits.population.increase.bike.mean,
        project.benefits.population.increase.pedestrian.mean,
      ]);

      data.health.push([
        project._id,
        project.benefits.health.mmet.total.mean,
        project.benefits.health.mmet.bike.mean,
        project.benefits.health.mmet.pedestrian.mean,
      ]);

      data.safety.push([
        project._id,
        project.benefits.safetyQuantitative.diffRate.bicycling.crash.mean,
        project.benefits.safetyQuantitative.diffRate.bicycling.injury.mean,
        project.benefits.safetyQuantitative.diffRate.bicycling.death.mean,
        project.benefits.safetyQuantitative.diffRate.walking.crash.mean,
        project.benefits.safetyQuantitative.diffRate.walking.injury.mean,
        project.benefits.safetyQuantitative.diffRate.walking.death.mean,
      ]);

      data.vmt.push([
        project._id,
        project.benefits.vmt.reduction.mean,
      ]);

      data.ghg.push([
        project._id,
        project.benefits.emissions.equivalent.mean,
        project.benefits.emissions.reductions.CO2.mean,
        project.benefits.emissions.reductions.CH4.mean,
        project.benefits.emissions.reductions.N2O.mean,
      ]);

      data.air.push([
        project._id,
        project.benefits.emissions.reductions.NOx.mean,
        project.benefits.emissions.reductions['PM2.5'].mean,
        project.benefits.emissions.reductions.PM10.mean,
        project.benefits.emissions.reductions.NH3.mean,
        project.benefits.emissions.reductions.CO.mean,
        project.benefits.emissions.reductions.SOx.mean,
      ]);
    }

    for(const item of Object.keys(data)) {
      const totals = ['Total'];
      for(let i = 1; i < data[item][0].length; i++) {
        totals.push(data[item].reduce((sum, current) => sum + current[i], 0))
      }
      data[item].push(totals);
    }

    return res.json(data);

  }
  catch (e) {

    if(e.name === 'BSONError') {
      return res.status(400).json({
        'message': 'Invalid project id',
      });
    }

    throw(e);
  }
  finally {
    await client.close();
  }
};

export {
  postProject,
  getProject,
  getProjectPDF,
  postAggegate,
};
