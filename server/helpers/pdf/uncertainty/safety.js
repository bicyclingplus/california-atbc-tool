import {
  doTable,
  numFmt,
  addHeading2,
  addHeading3,
} from '../common.js';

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

const riskTable = (doc, project, prop) => {
  const headers = [
    "Mode",
    "Outcome",
    "Lower",
    "Mean",
    "Upper",
  ];

  const data = [headers];

  const { safetyQuantitative } = project.benefits;

  for(const mode of modes) {
    for(const outcome of outcomes) {
      data.push([
        modeMap[mode],
        outcomeMap[outcome],
        numFmt(safetyQuantitative[prop][mode][outcome].lower, 3),
        numFmt(safetyQuantitative[prop][mode][outcome].mean, 3),
        numFmt(safetyQuantitative[prop][mode][outcome].upper, 3),
      ]);
    }
  }

  doTable(doc, data);

};

const safety = (doc, project) => {
  addHeading2(doc, 'Safety Benefit Uncertainty');

  addHeading3(doc, "Annual Reduction in Relative Risk (incidents/person)")
  riskTable(doc, project, "relativeRisk");

  addHeading3(doc, "Annual Reduction in Absolute Risk (incidents/100,000 people)")
  riskTable(doc, project, "absoluteRisk");
};

export default safety;
