import {
  addHeading1,
} from './common.js';

import monetary from './benefits/monetary.js';
import travel from './benefits/travel.js';
import quantitative from './benefits/quantitative.js';
import projectQualitative from './benefits/project_qualitative.js';
import safetyQualitative from './benefits/safety_qualitative.js';

const benefits = (doc, project) => {

  doc.addPage();
  addHeading1(doc, "Project Benefits");

  if(project.details.type !== 'non-infrastructure') {
    monetary(doc, project);
    travel(doc, project);
    quantitative(doc, project);
  }

  projectQualitative(doc, project);

  if(project.details.type !== 'non-infrastructure') {
    safetyQualitative(doc, project);
  }
};

export default benefits;
