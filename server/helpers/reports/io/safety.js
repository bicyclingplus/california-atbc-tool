import { writeOrAppendCSV } from '../../writeCSV.js';
import {
  MODES,
  OUTCOMES,
  LOCATION_TYPES,
} from '../../benefits/constants.js';

export default (project_id, safety) => {

  const headers = [
    'project_id',
    'mode',
    'outcome',
    'location',
    'value',
  ];

  const data = [];

  for(const mode of MODES) {
    for(const outcome of OUTCOMES) {
      for(const location of LOCATION_TYPES) {
        data.push([
          project_id,
          mode,
          outcome,
          location,
          safety[mode][outcome][location],
        ])
      }
    }
  }

  writeOrAppendCSV('io', 'input_safety', headers, data);
};
