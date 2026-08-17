import {
  addHeading3,
  numFmt,
  doTable,
} from '../../common.js';

const healthTable = (doc, project) => {
  const headers = [
    "Mode",
    "Annual MMET increase",
    "Annual MMET increase per person",
  ];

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

  const data = [headers];

  const { health } = project.benefits;

  for(const mode of modes) {
    data.push([
      modeMap[mode],
      numFmt(health.mmet[mode].mean),
      numFmt(health.capita[mode].mean),
    ]);
  }

  doTable(doc, data);
};

const health = (doc, project) => {
  addHeading3(doc, "Physical Activity Benefits");
  healthTable(doc, project);
};

export default health;
