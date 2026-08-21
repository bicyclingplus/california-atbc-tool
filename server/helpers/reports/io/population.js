import { writeOrAppendCSV } from '../../writeCSV.js';

import {
  ESTIMATES,
} from '../../benefits/constants.js';

export default (project_id, benefits) => {

  const headers = [
    'project_id',
    'column',
    'mode',
    'estimate',
    'value'
  ];

  const data = [];

  for(const column of ['existing', 'increase', 'projected']) {
    for(const mode of ['bike', 'pedestrian', 'total']) {
      for(const estimate of ESTIMATES) {
        data.push([
          project_id,
          column,
          mode,
          estimate,
          benefits[column][mode][estimate],
        ])
      }
    }
  }

  writeOrAppendCSV('io', 'output_population', headers, data);
};
