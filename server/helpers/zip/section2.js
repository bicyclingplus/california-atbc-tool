import {
  numFmtRows,
  createCSV,
} from "./common.js";

export default (data, archive) => {

  const headers = [
    "Project",
    "Total",
    "Car Shift",
    "Route Shift",
    "Induced Travel",
    "Shift from Other Modes",
  ];

  const rows_bike = [
    headers,
    ...data.travel_bike,
  ];

  numFmtRows(rows_bike);

  archive.append(createCSV(rows_bike), {
    name: "caltrans-bc-tool-aggregate/active_travel_bike.csv",
  });

  const rows_walk = [
    headers,
    ...data.travel_walk,
  ];

  numFmtRows(rows_walk);

  archive.append(createCSV(rows_walk), {
    name: "caltrans-bc-tool-aggregate/active_travel_walk.csv",
  });
};
