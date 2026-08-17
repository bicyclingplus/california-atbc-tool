import {
  addHeading3,
  numFmt,
} from '../../common.js';

const vmt = (doc, project) => {
  addHeading3(doc, "VMT");
  doc.text(`Annual Vehicle Miles Traveled (VMT) reductions: ${numFmt(project.benefits.vmt.reduction.mean)}`);
  doc.text(`Annual VMT reductions per person: ${numFmt(project.benefits.vmt.capita.mean)}`);
};

export default vmt;
