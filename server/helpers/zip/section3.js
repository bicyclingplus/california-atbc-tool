import XLSX from "xlsx";
import {
  numFmtRows,
  createCSV,
} from "./common.js";

const users = (data, archive, workbook) => {
  const headers = [
    "Project",
    "Total",
    "Biking",
    "Walking",
  ];

  const rows = [
    headers,
    ...data.population,
  ];

  numFmtRows(rows);

  archive.append(createCSV(rows), {
    name: "caltrans-bc-tool-aggregate/quantitative_users.csv",
  });

  XLSX.utils.book_append_sheet(
    workbook,
    XLSX.utils.aoa_to_sheet(rows),
    "Quantitative Users",
  );
};

const health = (data, archive, workbook) => {
  const headers = [
    "Project",
    "Total",
    "Biking",
    "Walking",
  ];

  const rows = [
    headers,
    ...data.health,
  ];

  numFmtRows(rows);

  archive.append(createCSV(rows), {
    name: "caltrans-bc-tool-aggregate/quantitative_health.csv",
  });

  XLSX.utils.book_append_sheet(
    workbook,
    XLSX.utils.aoa_to_sheet(rows),
    "Quantitative Health",
  );
};

const safety = (data, archive, workbook) => {
  const headers = [
    "Project",
    "Biking Crashes Relative Risk (per person)",
    "Biking Injuries Relative Risk (per person)",
    "Biking Deaths Relative Risk (per person)",
    "Walking Crashes Relative Risk (per person)",
    "Walking Injuries Relative Risk (per person)",
    "Walking Deaths Relative Risk (per person)",

    "Biking Crashes Absolute Risk (per 100,000 people)",
    "Biking Injuries Absolute Risk (per 100,000 people)",
    "Biking Deaths Absolute Risk (per 100,000 people)",
    "Walking Crashes Absolute Risk (per 100,000 people)",
    "Walking Injuries Absolute Risk (per 100,000 people)",
    "Walking Deaths Absolute Risk (per 100,000 people)",
  ];

  const rows = [
    headers,
    ...data.safety,
  ];

  numFmtRows(rows, 3);

  archive.append(createCSV(rows), {
    name: "caltrans-bc-tool-aggregate/quantitative_safety.csv",
  });

  XLSX.utils.book_append_sheet(
    workbook,
    XLSX.utils.aoa_to_sheet(rows),
    "Quantitative Safety",
  );
};

const vmt = (data, archive, workbook) => {
  const headers = [
    "Project",
    "VMT Reduction",
  ];

  const rows = [
    headers,
    ...data.vmt,
  ];

  numFmtRows(rows);

  archive.append(createCSV(rows), {
    name: "caltrans-bc-tool-aggregate/quantitative_vmt.csv",
  });

  XLSX.utils.book_append_sheet(
    workbook,
    XLSX.utils.aoa_to_sheet(rows),
    "Quantitative VMT",
  );
};

const ghg = (data, archive, workbook) => {
  const headers = [
    "Project",
    "Total (CO2 Equivalent)",
    "CO2",
    "CH4",
    "N2O",
  ];

  const rows = [
    headers,
    ...data.ghg,
  ];

  numFmtRows(rows);

  archive.append(createCSV(rows), {
    name: "caltrans-bc-tool-aggregate/quantitative_ghg.csv",
  });

  XLSX.utils.book_append_sheet(
    workbook,
    XLSX.utils.aoa_to_sheet(rows),
    "Quantitative GHG",
  );
};

const air = (data, archive, workbook) => {
  const headers = [
    "Project",
    "NOx",
    "PM2.5",
    "PM10",
    "NH3",
    "CO",
    "SOx",
  ];

  const rows = [
    headers,
    ...data.air,
  ];

  numFmtRows(rows);

  archive.append(createCSV(rows), {
    name: "caltrans-bc-tool-aggregate/quantitative_air.csv",
  });

  XLSX.utils.book_append_sheet(
    workbook,
    XLSX.utils.aoa_to_sheet(rows),
    "Quantitative Air",
  );
};

export default (data, archive, workbook) => {
  users(data, archive, workbook);
  health(data, archive, workbook);
  safety(data, archive, workbook);
  vmt(data, archive, workbook);
  ghg(data, archive, workbook);
  air(data, archive, workbook);
};
