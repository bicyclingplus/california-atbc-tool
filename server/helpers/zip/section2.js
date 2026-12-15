import XLSX from "xlsx";
import {
  numFmtRows,
  createCSV,
} from "./common.js";

export default (data, archive, workbook) => {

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

  XLSX.utils.book_append_sheet(
    workbook,
    XLSX.utils.aoa_to_sheet(rows_bike),
    "Active Travel Bike",
  );

  const rows_walk = [
    headers,
    ...data.travel_walk,
  ];

  numFmtRows(rows_walk);

  archive.append(createCSV(rows_walk), {
    name: "caltrans-bc-tool-aggregate/active_travel_walk.csv",
  });

  XLSX.utils.book_append_sheet(
    workbook,
    XLSX.utils.aoa_to_sheet(rows_walk),
    "Active Travel Walk",
  );
};
