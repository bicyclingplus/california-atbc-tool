import {
  addHeading2,
  doTable,
} from '../common.js';

const projectQualitativeTable = (doc, project) => {
  const headers = [
    "Theme",
    "Description",
  ];

  const data = [headers];

  for(const el of project.benefits.projectQualitative) {
    data.push([
      el.name,
      el.description,
    ]);
  }

  doTable(doc, data);
};

const projectQualitative = (doc, project) => {
  doc.addPage();
  addHeading2(doc, "Section 4: General Benefits");
  projectQualitativeTable(doc, project);
};

export default projectQualitative;
