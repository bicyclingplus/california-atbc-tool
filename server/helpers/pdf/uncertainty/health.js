import {
  doTable,
  numFmt,
  addHeading2,
  addHeading3,
} from '../common.js';

const modes = [
  "bike",
  "pedestrian",
  "total",
];

const modeMap = {
  "bike": "Biking",
  "pedestrian": "Walking",
  "total": "Total",
};

const mmetTable = (doc, project) => {
  const headers = [
    "Mode",
    "Lower",
    "Mean",
    "Upper",
  ];

  const data = [headers];

  const { health } = project.benefits;

  for(const mode of modes) {
    data.push([
      modeMap[mode],
      numFmt(health.mmet[mode].lower),
      numFmt(health.mmet[mode].mean),
      numFmt(health.mmet[mode].upper),
    ]);
  }

  doTable(doc, data);
};

const capitaTable = (doc, project) => {
  const headers = [
    "Mode",
    "Lower",
    "Mean",
    "Upper",
  ];

  const data = [headers];

  const { health } = project.benefits;

  for(const mode of modes) {
    data.push([
      modeMap[mode],
      numFmt(health.capita[mode].lower),
      numFmt(health.capita[mode].mean),
      numFmt(health.capita[mode].upper),
    ]);
  }

  doTable(doc, data);
};

const health = (doc, project) => {
  addHeading2(doc, 'Physical Activity Benefit Uncertainty');

  addHeading3(doc, 'Annual Increase (MMETs)');
  mmetTable(doc, project);

  addHeading3(doc, 'Annual Increase per Person (MMETs)');
  capitaTable(doc, project);
};

export default health;