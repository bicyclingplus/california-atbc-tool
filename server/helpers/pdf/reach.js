import {
  numFmt,
  addHeading1,
} from './common.js';

const reach = (doc, project) => {

  const length_text_feet = numFmt(project.scope.totalLength);
  const length_text_miles = numFmt(project.scope.totalLength / 5280, 2);

  addHeading1(doc, "Project Reach");
  doc.text(`Number of Intersections: ${project.scope.totalIntersections}`);
  doc.text(`Total Length: ${length_text_feet} ft (${length_text_miles} mi)`);

};

export default reach;
