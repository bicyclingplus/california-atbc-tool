import {
  addHeading2,
  numFmt,
  moneyFmt,
  doTable,
} from '../common.js';

const monetaryTable = (doc, project) => {

  const headers = [
    "Category",
    "Benefit",
  ];

  const { monetary } = project.benefits;

  const data = [
    headers,
    [
      "Physical activity: Health",
      moneyFmt(monetary.health.total.mean, 2),
    ],
    [
      "Safety: Crash & Fatality reduction",
      moneyFmt(monetary.safety.mean, 2),
    ],
    [
      "Greenhouse Gasses reduction",
      moneyFmt(monetary.emissions.ghg.mean, 2),
    ],
    [
      "Air Toxics reduction",
      moneyFmt(monetary.emissions.air_quality.mean, 2),
    ],
    [
      "Total",
      moneyFmt(project.benefits.monetary.total.mean, 2),
    ],
  ];

  doTable(doc, data);
};

const monetary = (doc, project) => {

  const ratio_text = numFmt(project.benefits.monetary.ratio.mean, 3);

  addHeading2(doc, "Section 1: Project-Level Monetary Benefits");
  doc.text(`Benefit-cost ratio: ${ratio_text} : 1`);

  monetaryTable(doc, project);
};

export default monetary;
