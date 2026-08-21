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

  for(const mode of ['pedestrian', 'bike']) {
    for(const item of items) {
      for(const estimate of ESTIMATES) {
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

  for(const mode of ['pedestrian', 'bike']) {
    for(const item of items2) {
      for(const estimate of ESTIMATES) {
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

  for(const mode of ['pedestrian', 'bike']) {
    for(const estimate of ESTIMATES) {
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