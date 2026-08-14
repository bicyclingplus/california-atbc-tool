// 6a7e4604f8d19ae524fb21cf

import fs from 'fs';
import pdfkit from 'pdfkit';
import { MongoClient, ObjectId } from 'mongodb';
import dotenv from 'dotenv';

import infrastructure from '../data/infrastructure.json' with { type: 'json' };
import nonInfrastructure from '../data/non_infrastructure.json' with { type: 'json' };

dotenv.config({ path: '../.env'});

const projectId = "6a7e6d34372a9854674d013d";

const addHeading1 = (doc, header, spaceBefore=true) => {
  if(spaceBefore) doc.moveDown(1);
  doc.fontSize(16);
  doc.font("Helvetica-Bold")
  doc.text(header);
  doc.font("Helvetica")
  doc.fontSize(12);
  doc.moveDown(1);
};

const addHeading2 = (doc, header, spaceBefore=true) => {
  if(spaceBefore) doc.moveDown(1);
  doc.fontSize(14);
  doc.font("Helvetica-Oblique")
  doc.text(header);
  doc.font("Helvetica")
  doc.fontSize(12);
  doc.moveDown(1);
};

const addHeading3 = (doc, header, spaceBefore=true) => {
  if(spaceBefore) doc.moveDown(1);
  doc.font("Helvetica-Bold")
  doc.text(header);
  doc.font("Helvetica")
  doc.moveDown(1);
};

const safetyTable = (doc, project) => {
  const headers = [
    "Mode",
    "Outcome",
    "Location",
    "Outcomes",
    "Years",
  ];

  const modes = [
    "bicycling",
    "walking",
  ];

  const outcomes = [
    "crash",
    "injury",
    "death",
  ];

  const locations = [
    "intersection",
    "roadway",
  ];

  const data = [headers];

  const modeMap = {
    "bicycling": "Bike",
    "walking": "Pedestrian",
  };

  const outcomeMap = {
    "crash": "Crashes",
    "injury": "Injuries",
    "death": "Deaths",
  };

  const locationMap = {
    "intersection": "Intersections",
    "roadway": "Roadways",
  };

  for(const mode of modes) {
    for(const outcome of outcomes) {
      for(const location of locations) {
        data.push([
          modeMap[mode],
          outcomeMap[outcome],
          locationMap[location],
          project.details.safety[mode][outcome][location],
          project.details.safety[mode].years[location],
        ]);
      }
    }
  }

  doc.fontSize(8);
  doc.table({
    rowStyles: (i) => {
      if(i === 0) {
        return {
          font: {
            src: "Helvetica-Bold",
          },
          border: [0, 0, 1, 0],
        };
      }

      return {
        font: {
          src: "Helvetica",
        },
        border: false,
      };
    },
    data,
  });
  doc.fontSize(12);
};

const infrastructureValue = (val, unit) => {
  if(unit === 'count') return val;
  return `${val} ft`;
}

const infrastructureTable = (doc, project) => {

  const lookup = {};

  for(const category of infrastructure.categories) {
    for(const element of category.items) {
      lookup[element.shortname] = {
        name: element.label,
        category: category.label,
        units: element.units,
      }
    }
  }

  const headers = [
    "Category",
    "Element",
    "New",
    "Upgrade",
    "Retrofit",
  ];

  const data = [headers];

  for(const element in project.elements.infrastructure) {
    const details = lookup[element];
    data.push([
      details.category,
      details.name,
      infrastructureValue(project.elements.infrastructure[element].new, details.units),
      infrastructureValue(project.elements.infrastructure[element].upgrade, details.units),
      infrastructureValue(project.elements.infrastructure[element].retrofit, details.units),
    ])
  }

  doc.table({
    rowStyles: (i) => {
      if(i === 0) {
        return {
          font: {
            src: "Helvetica-Bold",
          },
          border: [0, 0, 1, 0],
        };
      }

      return {
        font: {
          src: "Helvetica",
        },
        border: false,
      };
    },
    data,
  });

};

const nonInfrastructureTable = (doc, project) => {

  const lookup = {};

  for(const element of nonInfrastructure.items) {
    lookup[element.shortname] = element.label;
  }

  const headers = [
    "Element",
  ];

  const data = [headers];

  for(const element of project.elements.nonInfrastructure) {
    data.push([lookup[element]]);
  }

  doc.table({
    rowStyles: (i) => {
      if(i === 0) {
        return {
          font: {
            src: "Helvetica-Bold",
          },
          border: [0, 0, 1, 0],
        };
      }

      return {
        font: {
          src: "Helvetica",
        },
        border: false,
      };
    },
    data,
  });
};

const mapProjectType = {
  infrastructure: 'Infrastructure',
  'non-infrastructure': 'Non-Infrastructure',
  both: 'Infrastructure and Non-Infrastructure',
};

const mapProjectSubType = {
  'pedestrian-only': 'Pedestrian Only',
  'bike-only': 'Bicyclist Only',
  both: 'Pedestrian and Bicyclist',
};

const mapTransitType = {
  hubs: 'Connections to major transit hub(s)',
  stops: 'Connections to transit stops',
  none: 'No transit connections',
};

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

  const name_text = project.details.name || 'Not Provided';
  const developer_text = project.details.developer || 'Not Provided';
  const cost_text = project.details.cost > 0
    ?
    project.details.cost.toLocaleString('en-US', {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    })
    :
    'Not Provided';

  const timeframe_text_suffix = project.details.timeframe > 1 ? 'years' : 'year';
  const timeframe_text = `${project.details.timeframe} ${timeframe_text_suffix}`;
  const type_text = mapProjectType[project.details.type];
  const sub_type_text = mapProjectSubType[project.details.subtype];
  const transit_type = mapTransitType[project.details.transit]

  addHeading1(doc, "Project Details", false);

  doc.text(`Project ID: ${project["_id"]}`);
  doc.text(`Project Year: ${project.details.year} (created on: ${project.details.date})`);
  doc.text(`Project County: ${project.details.county}`);
  doc.text(`Project Name: ${name_text}`);
  doc.text(`Project Developer: ${developer_text}`);
  doc.text(`Project Cost: ${cost_text}`);
  doc.text(`Project Time Frame: ${timeframe_text}`);
  doc.text(`Project Type: ${type_text}`);

  if(project.details.type !== 'non-infrastructure') {

    doc.text(`Active Travel Type: ${sub_type_text}`);
    doc.text(`Transit Type: ${transit_type}`);
    doc.text('Safety:');
    safetyTable(doc, project);
  }

  addHeading1(doc, "Project Reach");

  const length_text_feet = project.scope.totalLength.toLocaleString('en-US', {
    style: "decimal",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });

  const length_text_miles = (project.scope.totalLength / 5280).toLocaleString('en-US', {
    style: "decimal",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  doc.text(`Number of Intersections: ${project.scope.totalIntersections}`);
  doc.text(`Total Length: ${length_text_feet} ft (${length_text_miles} mi)`);

  // project elements
  addHeading1(doc, "Project Elements");

  // infrastructure
  if(Object.keys(project.elements.infrastructure).length) {
    addHeading2(doc, "Infrastructure");
    infrastructureTable(doc, project);
  }

  // non-infrastructure
  if(project.elements.nonInfrastructure.length) {
    addHeading2(doc, "Non Infrastructure");
    nonInfrastructureTable(doc, project);
  }

  // project benefits
  addHeading1(doc, "Project Benefits");

  // project level monetary benefits
  addHeading2(doc, "Project-Level Monetary Benefits");

  const ratio_text = project.benefits.monetary.ratio.toLocaleString('en-US', {
    style: "decimal",
    minimumFractionDigits: 3,
    maximumFractionDigits: 3,
  });

  const total_text = project.benefits.monetary.total.toLocaleString('en-US', {
    style: "currency",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
    currency: "USD",
  });

  doc.text(`Benefit-cost ratio: ${ratio_text} : 1`);
  doc.text(`Total quantified benefit (${project.details.timeframe} yr): ${total_text}`)
  monetaryTable(doc, project);

  // project level active travel


  // project level quantitative
  //  population
  //  physical activity
  //  safety
  //  vmt
  //  emissions

  // general

  // element specific general

  doc.end();

}
finally {
  await client.close();
}

