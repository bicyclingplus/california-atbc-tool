import {
  numFmtRows,
  createCSV,
} from "./common.js";

const users = (data, archive) => {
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
};

const health = (data, archive) => {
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
};

const safety = (data, archive) => {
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
};

const vmt = (data, archive) => {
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
};

const ghg = (data, archive) => {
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
};

const air = (data, archive) => {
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
};

export default (data, archive) => {
  users(data, archive);
  health(data, archive);
  safety(data, archive);
  vmt(data, archive);
  ghg(data, archive);
  air(data, archive);
};
