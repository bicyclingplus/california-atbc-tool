import { writeOrAppendCSV } from '../../writeCSV.js';

import {
  ESTIMATES,
} from '../../benefits/constants.js';

export default (project_id, benefits) => {

  const headers = [
    'project_id',
    'column',
    'item',
    'estimate',
    'value'
  ];

  const data = [];

  for(const item of ['air_quality', 'ghg']) {
    for(const estimate of ESTIMATES) {
      data.push([
        project_id,
        'emissions',
        item,
        estimate,
        benefits.emissions[item][estimate],
      ])
    }
  }

  for(const item of ['bike', 'pedestrian', 'total']) {
    for(const estimate of ESTIMATES) {
      data.push([
        project_id,
        'health',
        item,
        estimate,
        benefits.health[item][estimate],
      ])
    }
  }

  for(const column of ['ratio', 'safety', 'total']) {
    for(const estimate of ESTIMATES) {
      data.push([
        project_id,
        column,
        '',
        estimate,
        benefits[column][estimate],
      ])
    }
  }

  writeOrAppendCSV('io', 'output_monetary', headers, data);
};
