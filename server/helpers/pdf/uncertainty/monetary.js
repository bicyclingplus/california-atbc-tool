import {
  doTable,
  numFmt,
  moneyFmt,
  addHeading2,
  addHeading3,
} from '../common.js';

const ratioTable = (doc, project) => {

  const headers = [
    "Lower",
    "Mean",
    "Upper",
  ];

  const { monetary } = project.benefits;

  const data = [
    headers,
    [
      numFmt(monetary.ratio.lower, 3),
      numFmt(monetary.ratio.mean, 3),
      numFmt(monetary.ratio.upper, 3),
    ],
  ];

  doTable(doc, data);
};

// TODO DRY
const categoryTable = (doc, project) => {
  const headers = [
    "Category",
    "Lower",
    "Mean",
    "Upper",
  ];

  const { monetary } = project.benefits;

  const data = [
    headers,
    [
      "Physical activity: Health",
      moneyFmt(monetary.health.total.lower, 2),
      moneyFmt(monetary.health.total.mean, 2),
      moneyFmt(monetary.health.total.upper, 2),
    ],
    [
      "Safety: Crash & Fatality reduction",
      moneyFmt(monetary.safety.lower, 2),
      moneyFmt(monetary.safety.mean, 2),
      moneyFmt(monetary.safety.upper, 2),
    ],
    [
      "Greenhouse Gasses reduction",
      moneyFmt(monetary.emissions.ghg.lower, 2),
      moneyFmt(monetary.emissions.ghg.mean, 2),
      moneyFmt(monetary.emissions.ghg.upper, 2),
    ],
    [
      "Air Toxics reduction",
      moneyFmt(monetary.emissions.air_quality.lower, 2),
      moneyFmt(monetary.emissions.air_quality.mean, 2),
      moneyFmt(monetary.emissions.air_quality.upper, 2),
    ],
    [
      "Total",
      moneyFmt(project.benefits.monetary.total.lower, 2),
      moneyFmt(project.benefits.monetary.total.mean, 2),
      moneyFmt(project.benefits.monetary.total.upper, 2),
    ],
  ];

  doTable(doc, data);
};

const monetary = (doc, project) => {

  addHeading2(doc, 'Monetary Benefit Uncertainty');

  addHeading3(doc, 'Benefit Cost Ratio');
  ratioTable(doc, project);

  addHeading3(doc, 'Monetary Benefit by Category');
  categoryTable(doc, project);
};

export default monetary;
