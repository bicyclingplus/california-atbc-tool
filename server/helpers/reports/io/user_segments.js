import { writeOrAppendCSV } from '../../writeCSV.js';
import * as turf from "@turf/turf";

const FEET_PER_KM = 3280.84;

export default (project_id, segments) => {

  const headers = [
    'project_id',
    'length (ft)',
    'oneway',
    'effective length (ft)',
    'functional',
    'bicycle_exposure_class',
    'pedestrian_exposure_class',
    'pred_bike_vol',
    'pred_ped_vol',
  ];

  const data = [];

  for(const segment of segments) {

    const length_km = turf.length(segment);
    const effective_km = segment.properties.one_way_ca ? length_km : length_km * 2;

    data.push([
      project_id,
      length_km * FEET_PER_KM,  // feet
      segment.properties.one_way_ca,
      effective_km * FEET_PER_KM,  // feet
      segment.properties.functional,
      segment.properties.bicycle_exposure_class,
      segment.properties.pedestrian_exposure_class,
      segment.properties.pred_bike_vol,
      segment.properties.pred_ped_vol,
    ]);
  }

  writeOrAppendCSV('io', 'input_user_segments', headers, data);
};
