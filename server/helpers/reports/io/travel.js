import {
  ESTIMATES,
} from '../../benefits/constants.js';

import { writeOrAppendCSV } from '../../writeCSV.js';

export default (project_id, benefits) => {

  const headers = [
    'project_id',
    'column',
    'mode',
    'item',
    'estimate',
    'value',
  ];

  const items = [
    'existing',
    'carShift',
    'routeShift',
    'inducedTravel',
    'otherShift',
    'total',
    'projected',
  ];

  const data = []

  for(let mode of ['pedestrian', 'bike']) {
    for(let item of items) {
      for(let estimate of ESTIMATES) {
        data.push([
          project_id,
          'miles',
          mode,
          item,
          estimate,
          benefits.miles[mode][item][estimate],
        ]);
      }
    }
  }

  const items2 = [
    'carShift',
    'routeShift',
    'inducedTravel',
    'otherShift',
    'total',
  ];

  for(let mode of ['pedestrian', 'bike']) {
    for(let item of items2) {
      for(let estimate of ESTIMATES) {
        data.push([
          project_id,
          'capita',
          mode,
          item,
          estimate,
          benefits.capita[mode][item][estimate],
        ]);
      }
    }
  }

  for(let mode of ['pedestrian', 'bike']) {
    for(let estimate of ESTIMATES) {
      data.push([
        project_id,
        'percent',
        mode,
        '',
        estimate,
        benefits.percent[mode][estimate],
      ]);
    }
  }

  writeOrAppendCSV('io', 'output_travel', headers, data);
};