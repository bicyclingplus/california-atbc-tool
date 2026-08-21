import {
  ESTIMATES,
  EMISSION_TYPES,
} from '../../benefits/constants.js';

import { writeOrAppendCSV } from '../../writeCSV.js';

export default (project_id, benefits) => {

  const headers = [
    'project_id',
    'column',
    'item',
    'estimate',
    'value',
  ];

  const data = []

  for(const column of ['reductions', 'capita']) {
    for(const emission_type of EMISSION_TYPES) {
      for(const estimate of ESTIMATES) {
        data.push([
          project_id,
          column,
          emission_type,
          estimate,
          benefits[column][emission_type][estimate],
        ]);
      }
    }
  }

  for(const estimate of ESTIMATES) {
    data.push([
      project_id,
      'equivalent',
      '',
      estimate,
      benefits.equivalent[estimate],
    ]);
  }

  writeOrAppendCSV('io', 'output_emissions', headers, data);
};