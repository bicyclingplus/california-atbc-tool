import {
  numFmt,
  addHeading1,
} from './common.js';

import monetary from './uncertainty/monetary.js';

const uncertainty = (doc, project) => {

  doc.addPage()
  addHeading1(doc, "Project Level Benefit Uncertainty");

  monetary(doc, project);

  // monetary (ratio, by category)
  // travel (projected, increase miles, increase capita for walk / bike)
  // population
  // health (mmet, capita)
  // safety (diffRate, TODO)
  // vmt (vmt, capita)
  // ghg (total, reduction, capita)
  // air quality (reduction, capita)
};

export default uncertainty;
