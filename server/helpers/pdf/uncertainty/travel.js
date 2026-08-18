import {
  doTable,
  numFmt,
  addHeading2,
  addHeading3,
} from '../common.js';

const projectedTable = (doc, project, modeProp) => {

  const headers = [
    "Lower",
    "Mean",
    "Upper",
  ];

  const data = [
    headers,
    [
      numFmt(project.benefits.travel.miles[modeProp].projected.lower),
      numFmt(project.benefits.travel.miles[modeProp].projected.mean),
      numFmt(project.benefits.travel.miles[modeProp].projected.upper),
    ],
  ];

  doTable(doc, data)

};

const percentTable = (doc, project, modeProp) => {

  const headers = [
    "Lower",
    "Mean",
    "Upper",
  ];

  const data = [
    headers,
    [
      `${numFmt(project.benefits.travel.percent[modeProp].lower)}%`,
      `${numFmt(project.benefits.travel.percent[modeProp].mean)}%`,
      `${numFmt(project.benefits.travel.percent[modeProp].upper)}%`,
    ],
  ];

  doTable(doc, data)

};

const increases = [
  "carShift",
  "routeShift",
  "inducedTravel",
  "otherShift",
  "total",
];

const increasesMap = {
  "carShift": "Car Shift",
  "routeShift": "Route Shift",
  "inducedTravel": "Induced Travel",
  "otherShift": "Shift from Other Modes",
  "total": "Total",
}

const travelTable = (doc, project, modeProp, prop, places) => {
  const headers = [
    "Source",
    "Lower",
    "Mean",
    "Upper",
  ];

  const { travel } = project.benefits;

  const data = [headers];

  for(const increase of increases) {
    data.push([
      increasesMap[increase],
      numFmt(travel[prop][modeProp][increase].lower, places),
      numFmt(travel[prop][modeProp][increase].mean, places),
      numFmt(travel[prop][modeProp][increase].upper, places),
    ])
  }

  doTable(doc, data);
};

const travel = (doc, project) => {

  addHeading2(doc, 'Travel Benefit Uncertainty');

  addHeading3(doc, 'Biking Projected Miles Traveled (miles)');
  projectedTable(doc, project, 'bike');

  addHeading3(doc, 'Biking Percent Increase in Miles Traveled');
  percentTable(doc, project, 'bike');

  addHeading3(doc, 'Biking Increases in Miles Traveled (miles)');
  travelTable(doc, project, 'bike', 'miles', 0);

  addHeading3(doc, 'Biking Increases in Miles Traveled per Person (miles)');
  travelTable(doc, project, 'bike', 'capita', 3);

  addHeading3(doc, 'Walking Projected Miles Traveled (miles)');
  projectedTable(doc, project, 'pedestrian');

  addHeading3(doc, 'Walking Percent Increase in Miles Traveled');
  percentTable(doc, project, 'pedestrian');

  addHeading3(doc, 'Walking Increases in Miles Traveled (miles)');
  travelTable(doc, project, 'pedestrian', 'miles', 0);

  addHeading3(doc, 'Walking Increases in Miles Traveled per Person (miles)');
  travelTable(doc, project, 'pedestrian', 'capita', 3);

};

export default travel;
