import {
  addHeading2,
  addHeading3,
  numFmt,
  doTable,
} from '../common.js';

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

const travelTable = (doc, project, modeProp, modeHeading, modeAbbrev) => {

  const { travel } = project.benefits;

  const headers = [
    `Increase in ${modeHeading}`,
    `Daily ${modeAbbrev}`,
    `Daily ${modeAbbrev} per person`,
  ];

  const data = [headers];

  for(const increase of increases) {
    data.push([
      increasesMap[increase],
      numFmt(travel.miles[modeProp][increase].mean),
      numFmt(travel.capita[modeProp][increase].mean, 3),
    ])
  }

  doTable(doc, data);

};

const travelMode = (doc, project, modeProp, modeHeading, modeAbbrev) => {

  addHeading3(doc, `${modeHeading} Miles Traveled`);

  doc.text(`Existing Daily ${modeAbbrev}: ${numFmt(project.benefits.travel.miles[modeProp].existing.mean)}`);
  doc.text(`Existing + Increase Daily ${modeAbbrev}: ${numFmt(project.benefits.travel.miles[modeProp].projected.mean)}`);
  doc.text(`Daily ${modeAbbrev} Increase: ${numFmt(project.benefits.travel.percent[modeProp].mean)}%`);

  travelTable(doc, project, modeProp, modeHeading, modeAbbrev);
}

const travel = (doc, project) => {

  doc.addPage();
  addHeading2(doc, "Section 2: Project-level Active Travel");

  travelMode(doc, project, "bike", "Biking", "BMT");
  travelMode(doc, project, "pedestrian", "Walking", "WMT");
};

export default travel;
