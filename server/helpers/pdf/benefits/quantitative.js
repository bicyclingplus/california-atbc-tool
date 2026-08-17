import {
  addHeading2,
} from '../common.js';

import population from './quantitative/population.js';
import health from './quantitative/health.js';
import safety from './quantitative/safety.js';
import vmt from './quantitative/vmt.js';
import emissions from './quantitative/emissions.js';

const quantitative = (doc, project) => {
  doc.addPage();
  addHeading2(doc, "Section 3: Project-Level Quantitative Benefits");

  population(doc, project);
  health(doc, project);
  safety(doc, project);
  vmt(doc, project);
  emissions(doc, project);

};

export default quantitative;
