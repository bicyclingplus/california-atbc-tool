import {
  numFmt,
  addHeading1,
} from './common.js';

import monetary from './uncertainty/monetary.js';
import travel from './uncertainty/travel.js';
import population from './uncertainty/population.js';
import health from './uncertainty/health.js';
import safety from './uncertainty/safety.js';
import vmt from './uncertainty/vmt.js';

const uncertainty = (doc, project) => {

  doc.addPage()
  addHeading1(doc, "Project Level Benefit Uncertainty");

  monetary(doc, project);
  travel(doc, project);
  population(doc, project);
  health(doc, project);
  safety(doc, project);
  vmt(doc, project);

  // vmt (vmt, capita)
  // ghg (total, reduction, capita)
  // air quality (reduction, capita)
};

export default uncertainty;
