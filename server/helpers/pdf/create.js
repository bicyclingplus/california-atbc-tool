import pdfkit from 'pdfkit';

import details from './details.js';
import reach from './reach.js';
import elements from './elements.js';
import benefits from './benefits.js';
import uncertainty from './uncertainty.js';

const create = (project, stream) => {
  const doc = new pdfkit();

  doc.pipe(stream);

  details(doc, project);
  reach(doc, project);
  elements(doc, project);
  benefits(doc, project);

  if(project.details.type !== 'non-infrastructure') {
    uncertainty(doc, project);
  }

  doc.end();
};

export default create;
