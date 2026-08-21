// load csv

// project_id
// type (link/node)
// new_ids (split by ';')

// create this structure:
// {
//   "id": {
//     "ways": [
//       123, // these are strings!
//       456,
//     ],
//     "intersections": [
//       12,
//       34, // these are strings!
//     ],
//   },
// }

// for each project id in the mapping
// get the project from projects_old

// replace project.scope.segments
// and project.scope.intersections
// with the list of new ids

// calc all

// insert (same id???)

import fs from 'fs';
import { parse } from 'csv-parse';
import { MongoClient, ObjectId } from 'mongodb';
import dotenv from 'dotenv';
import * as turf from "@turf/turf";
import util from 'util';

import calcAll from '../helpers/benefits/calcAll.js';

dotenv.config({ path: '../.env'});

const filename = '/home/matthew/Downloads/new_project_links_and_nodes.csv';
let records = [];

// Create a readable stream and pipe it to the parser
const parser = fs.createReadStream(filename).pipe(
  parse({

  })
);

for await (const record of parser) {
  records.push(record);
}

const headers = records[0];
records = records.slice(1);

const projects = {};
for(const record of records) {
  const project_id = record[0];
  const feature_type = record[2];
  const new_ids = record[4].split(';').filter(el => el !== "");

  if(!(project_id in projects)) {
    projects[project_id] = {
      segments: [],
      intersections: [],
    };
  }

  if(feature_type === "link") {
    projects[project_id].segments.push(...new_ids);
  }
  else if(feature_type === "node") {
    projects[project_id].intersections.push(...new_ids);
  }
}

for(const project_id in projects) {
  const {
    segments,
    intersections,
  } = projects[project_id];

  projects[project_id].segments = [...new Set(segments)];
  projects[project_id].intersections = [...new Set(intersections)];
}

let client;

try {

  client = new MongoClient(process.env.MONGO_URI);

  const db = client.db('bctool');

  for(const project_id of Object.keys(projects)) {

    console.log(`STARTING ${project_id}`)

    const existing_project = await db.collection('projects').findOne({
      '_id': new ObjectId(project_id),
    });


    if(existing_project) {
      continue;
    }

    const old_project = await db.collection('projects_old').findOne({
      '_id': new ObjectId(project_id),
    });

    if(old_project === null) {
      console.log(`Couldn't find project with id: ${projectId}`);
      process.exit();
    }

    if(!projects[project_id].segments.length &&
        !projects[project_id].intersections.length &&
        !old_project.scope.userSegments.length &&
        !old_project.scope.userIntersections.length
    ) {
      console.log('no project scope!');
      continue;
    }

    const {
      benefits,
      existingTravel,
      reach,
    } = await calcAll(
      projects[project_id].segments,
      projects[project_id].intersections,
      old_project.scope.userSegments,
      old_project.scope.userIntersections,
      old_project.details.type,
      old_project.details.subtype,
      old_project.details.county,
      old_project.details.year,
      old_project.details.timeframe,
      old_project.details.transit,
      old_project.elements.infrastructure,
      old_project.elements.nonInfrastructure,
      old_project.details.safety,
      old_project.details.cost,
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
        ...old_project.scope.userSegments,
        ...old_project.scope.userIntersections,
      ]
    };

    const bbox = turf.bbox(features);

    const bounds = [
      [bbox[1], bbox[0]],
      [bbox[3], bbox[2]],
    ];

    const new_project = {
      '_id': new ObjectId(project_id),
      details: {
        county: old_project.details.county,
        year: old_project.details.year,
        name: old_project.details.name,
        date: old_project.details.date,
        developer: old_project.details.developer,
        cost: old_project.details.cost,
        timeframe: old_project.details.timeframe,
        type: old_project.details.type,
        subtype: old_project.details.subtype,
        transit: old_project.details.transit,
        safety: old_project.details.safety,
      },
      scope: {
        segments: selectedWays.map(el => el.properties.edge_uid),
        intersections: selectedIntersections.map(el => el.properties.node_id),
        userSegments: old_project.scope.userSegments,
        userIntersections: old_project.scope.userIntersections,
        totalLength,
        totalIntersections,
        bounds,
      },
      elements: {
        infrastructure: old_project.elements.infrastructure,
        nonInfrastructure: old_project.elements.nonInfrastructure,
      },
      existingTravel,
      benefits,
    };

    // console.log(util.inspect(new_project, { showHidden: true, depth: null, colors: true }));
    // process.exit();

    const result = await db.collection('projects').insertOne(new_project);

  }
}
finally {
  await client.close();
}

