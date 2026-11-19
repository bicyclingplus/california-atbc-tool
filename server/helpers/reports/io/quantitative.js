import { writeOrAppendCSV } from '../../writeCSV.js';
import {
  COLUMNS,
  MODES,
  OUTCOMES,
  ESTIMATES,
} from '../../benefits/constants.js';

export default (project_id, benefits) => {

  const headers = [
    'project_id',
    'column',
    'item',
    'mode',
    'outcome',
    'estimate',
    'value',
  ];

  const data = [];

  for(const item of ['diff', 'relativeRisk', 'absoluteRisk']) {

    for(const mode of MODES) {
      for(const outcome of OUTCOMES) {
        for(const estimate of ESTIMATES) {
          data.push([
            project_id,
            'reduction',
            item,
            mode,
            outcome,
            estimate,
            benefits[item][mode][outcome][estimate],
          ]);
        }
      }
    }
  }

  writeOrAppendCSV('io', 'output_quantitative', headers, data);
};
