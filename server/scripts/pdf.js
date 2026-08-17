// 6a7e4604f8d19ae524fb21cf

// TODO HANDLE BIKE ONLY AND PED ONLY
// TODO HANDLE NON INFRASTRUCTURE

import fs from 'fs';
import pdfkit from 'pdfkit';
import { MongoClient, ObjectId } from 'mongodb';
import dotenv from 'dotenv';

import details from '../helpers/pdf/details.js';
import reach from '../helpers/pdf/reach.js';
import elements from '../helpers/pdf/elements.js';
import benefits from '../helpers/pdf/benefits.js';
import uncertainty from '../helpers/pdf/uncertainty.js';

dotenv.config({ path: '../.env'});

const projectId = "6a8391bf7bd4f587043d236f";

let client;

try {

  client = new MongoClient(process.env.MONGO_URI);

  const db = client.db('bctool');
  const projects = db.collection('projects');

  const project = await projects.findOne({
    '_id': new ObjectId(projectId),
  });

  if(project === null) {
    console.log(`Couldn't find project with id: ${projectId}`);
    process.exit();
  }

  const doc = new pdfkit();

  doc.pipe(fs.createWriteStream('output.pdf'));

  details(doc, project);
  reach(doc, project);
  elements(doc, project);
  benefits(doc, project);
  uncertainty(doc, project);

  doc.end();

}
finally {
  await client.close();
}

