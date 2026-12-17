import {
  MongoClient,
  ObjectId,
} from 'mongodb';
import Ajv from 'ajv';
import * as turf from "@turf/turf";
import { ZipArchive } from "archiver";
import XLSX from "xlsx";

import schemas from '../schemas/schemas.js';

import calcReach from '../helpers/benefits/calcReach.js';
import calcAll from '../helpers/benefits/calcAll.js';
import createPDF from '../helpers/pdf/create.js';
import aggregate, {
  InvalidProjectIdError,
} from "../helpers/aggregate.js";
import section1 from "../helpers/zip/section1.js";
import section2 from "../helpers/zip/section2.js";
import section3 from "../helpers/zip/section3.js";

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
    costYear,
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
    costYear,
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
      costYear,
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

const stripProps = (list, valid) => {
  for(const item of list) {
    for(const prop in item.properties) {
      if(!valid.includes(prop)) {
        delete item.properties[prop];
      }
    }
  }
}

const getProject = (req, res) => {

  const wayProps = [
    "edge_uid",
    "source",
    "target",
  ];

  const intProps = [
    "node_id",
  ];

  const userWayProps = [
    "id",
    "one_way_ca",
  ];

  const userIntProps = [
    "id",
    "parent",
  ];

  // limit props to what's needed by the frontend
  stripProps(req.locals.project.scope.segments, wayProps);
  stripProps(req.locals.project.scope.intersections, intProps);
  stripProps(req.locals.project.scope.userSegments, userWayProps);
  stripProps(req.locals.project.scope.userIntersections, userIntProps);

  return res.json(req.locals.project);
};

const getProjectPDF = (req, res) => {

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename="caltrans-bc-tool-export.pdf"');

  createPDF(req.locals.project, res);
};

const postAggegate = async (req, res) => {

  try {
    const data = await aggregate(req.body.projectIds);

    if(!data) {
      return res.status(400).json({
        'message': "No projects with benefits to aggregate",
      });
    }

    return res.json(data);
  }
  catch (e) {
    if(e instanceof InvalidProjectIdError) {
      return res.status(400).json({
        'message': e.message,
      });
    }

    return res.status(500).json({
      'message': 'Internal server error',
    });
  }
};

const postAggegateZIP = async (req, res) => {
  try {
    const data = await aggregate(req.body.projectIds);

    if(!data) {
      return res.status(400).json({
        'message': "No valid projects to aggregate",
      });
    }

    res.attachment("caltrans-bc-tool-aggregate.zip");
    res.setHeader("Content-Type", "application/zip");

    const archive = new ZipArchive({
      zlib: { level: 9 }
    });

    const workbook = XLSX.utils.book_new();

    archive.on('warning', (err) => {
      console.log(err);
    });

    archive.on('error', (err) => {
      console.log(err);
      res.status(500).send({ message: "Internal server error" });
    });

    archive.pipe(res);

    section1(data, archive, workbook);
    section2(data, archive, workbook);
    section3(data, archive, workbook);

    const xlsxBuffer = XLSX.write(workbook, {
      type: 'buffer',
      bookType: 'xlsx',
    });

    archive.append(xlsxBuffer, {
      name: "caltrans-bc-tool-aggregate/benefits.xlsx",
    });

    archive.finalize();
  }
  catch (e) {
    if(e instanceof InvalidProjectIdError) {
      return res.status(400).json({
        'message': e.message,
      });
    }

    console.log(e);
    return res.status(500).json({
      'message': 'Internal server error',
    });
  }
};

export {
  postProject,
  getProject,
  getProjectPDF,
  postAggegate,
  postAggegateZIP,
};
