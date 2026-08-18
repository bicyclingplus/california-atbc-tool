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

const diffRateTable = (doc, project) => {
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
        numFmt(safetyQuantitative.diffRate[mode][outcome].lower, 3),
        numFmt(safetyQuantitative.diffRate[mode][outcome].mean, 3),
        numFmt(safetyQuantitative.diffRate[mode][outcome].upper, 3),
      ]);
    }
  }

  doTable(doc, data);

};

const safety = (doc, project) => {
  addHeading2(doc, 'Safety Benefit Uncertainty');

  addHeading3(doc, "Annual Reduction in Relative Risk (incidents/person)")
  diffRateTable(doc, project);

  addHeading3(doc, "Annual Benefit per Person")
  doc.text("TODO")
};

export default safety;
