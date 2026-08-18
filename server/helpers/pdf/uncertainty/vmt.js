import {
  doTable,
  numFmt,
  addHeading2,
  addHeading3,
} from '../common.js';

const vmtTable = (doc, project, prop) => {
  const headers = [
    "Lower",
    "Mean",
    "Upper",
  ];

  const data = [
    headers,
    [
      numFmt(project.benefits.vmt[prop].lower),
      numFmt(project.benefits.vmt[prop].mean),
      numFmt(project.benefits.vmt[prop].upper),
    ],
  ];

  doTable(doc, data);

};

const vmt = (doc, project) => {
  addHeading2(doc, 'VMT Benefit Uncertainty');

  addHeading3(doc, "Annual VMT Reductions (miles)")
  vmtTable(doc, project, 'reduction');

  addHeading3(doc, "Annual VMT Reductions per Person (miles)")
  vmtTable(doc, project, 'capita');
};

export default vmt;
