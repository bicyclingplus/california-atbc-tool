import {
  addHeading2,
  doTable,
} from '../common.js';

const safetyQualitativeTable = (doc, project) => {
  const headers = [
    "Infrastructure Element",
    "Description",
    "Sources",
  ];

  const data = [headers];

  for(const el of project.benefits.safetyQualitative) {
    for(const benefit of el.benefits) {
      data.push([
        el.element,
        benefit.description,
        benefit.sources,
      ]);
    }
  }

  doTable(doc, data);
};

const safetyQualitative = (doc, project) => {
  doc.addPage();
  addHeading2(doc, "Section 5: Element Specific General Benefits");
  safetyQualitativeTable(doc, project);
};

export default safetyQualitative;
