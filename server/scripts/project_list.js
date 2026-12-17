import { writeFile } from 'node:fs/promises';
import { MongoClient, ObjectId } from 'mongodb';
import dotenv from 'dotenv';

import { createCSV } from "../helpers/zip/common.js";

dotenv.config({ path: '../.env'});

let client;

try {

  client = new MongoClient(process.env.MONGO_URI);

  const db = client.db('bctool');


  const projects = await db
    .collection('projects')
    .find({})
    .toArray();

  const data = [
    ["Project Name", "Project ID"],
  ];

  for(const project of projects) {

    const name = project.details.name !== "" ? project.details.name : "Not Provided";

    data.push([
      String(project._id),
      name,
    ])
  }

  const csvContent = data
    .map(row =>
      row.map(cell => {
        // Escape double quotes and wrap cells containing commas, quotes, or newlines
        const str = String(cell ?? '');
        return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
      }).join(',')
    )
    .join('\n');

  await writeFile('../projects.csv', createCSV(data), 'utf8');
}
finally {
  await client?.close();
}