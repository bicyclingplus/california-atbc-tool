import {
  doTable,
  numFmt,
  addHeading2,
  addHeading3,
} from '../common.js';

const popTable = (doc, project) => {
  const headers = [
    "Mode",
    "Lower",
    "Mean",
    "Upper",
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
      numFmt(population.increase[mode].lower),
      numFmt(population.increase[mode].mean),
      numFmt(population.increase[mode].upper),
    ]);
  }

  doTable(doc, data);

};

const population = (doc, project) => {
  addHeading2(doc, 'Population Uncertainty');

  addHeading3(doc, 'Average Daily Increase in Users (people)');
  popTable(doc, project);
};

export default population;
