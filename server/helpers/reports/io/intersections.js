import { writeOrAppendCSV } from '../../writeCSV.js';

export default (project_id, intersections) => {

  const headers = [
    'project_id',
    'node_id',
    'functional',
    'bicycle_exposure_class',
    'pedestrian_exposure_class',
    'pred_bike_vol',
    'pred_ped_vol',
  ];

  const data = [];

  for(const intersection of intersections) {

    data.push([
      project_id,
      intersection.properties.node_id,
      intersection.properties.functional,
      intersection.properties.bicycle_exposure_class,
      intersection.properties.pedestrian_exposure_class,
      intersection.properties.pred_bike_vol,
      intersection.properties.pred_ped_vol,
    ]);
  }

  writeOrAppendCSV('io', 'input_intersections', headers, data);
};
