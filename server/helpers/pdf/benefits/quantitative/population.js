import {
  addHeading3,
  numFmt,
  doTable,
} from '../../common.js';

const popTable = (doc, project) => {

  const headers = [
    "Mode",
    "Average daily increase in users",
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

  const { population } = project.benefits;

  for(const mode of modes) {
    data.push([
      modeMap[mode],
      numFmt(population.increase[mode].mean),
    ]);
  }

  doTable(doc, data);
};

const population = (doc, project) => {
  addHeading3(doc, "Population");
  popTable(doc, project);
};

export default population;
