import {
  addHeading3,
  numFmt,
  doTable,
} from '../../common.js';

const safetyQuantitativeTable = (doc, project) => {
  const headers = [
    "Mode",
    "Outcome",
    "Annual reduction in relative risk (incidents/person)",
    "Annual reduction in absolute risk (incidents/100,000 people)",
  ];

  const data = [headers];

  const modes = ["bicycling", "walking"];
  const modeMap = {
    "bicycling": "Biking",
    "walking": "Walking",
  };

  const outcomes = ["crash", "injury", "death"];
  const outcomeMap = {
    "crash": "Crashes",
    "injury": "Injuries",
    "death": "Deaths",
  };

  const { safetyQuantitative } = project.benefits;

  for(const mode of modes) {
    for(const outcome of outcomes) {
      data.push([
        modeMap[mode],
        outcomeMap[outcome],
        numFmt(safetyQuantitative.relativeRisk[mode][outcome].mean, 3),
        numFmt(safetyQuantitative.absoluteRisk[mode][outcome].mean, 3),
      ]);
    }
  }

  doTable(doc, data);

};

const safety = (doc, project) => {
  addHeading3(doc, "Safety Benefits");
  safetyQuantitativeTable(doc, project);
};

export default safety;
