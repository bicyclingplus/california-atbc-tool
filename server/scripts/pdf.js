// 6a7e4604f8d19ae524fb21cf

// TODO HANDLE BIKE ONLY AND PED ONLY
// TODO HANDLE NON INFRASTRUCTURE

import fs from 'fs';
import { MongoClient, ObjectId } from 'mongodb';
import dotenv from 'dotenv';

import create from '../helpers/pdf/create.js';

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

  const stream = fs.createWriteStream('output.pdf');

  create(project, stream);
}
finally {
  await client.close();
}

