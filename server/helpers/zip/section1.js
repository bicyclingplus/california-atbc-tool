import {
  moneyFmtRows,
  createCSV,
} from "./common.js";

export default (data, archive) => {

  const headers = [
    "Project",
    "Total quantified benefit (20 yr)",
    "Physical activity: Health",
    "Safety: Crash & Fatality reduction",
    "Greenhouse Gasses reduction",
    "Air Toxins reduction",
  ];

  const rows = [
    headers,
    ...data.monetary,
  ];

  moneyFmtRows(rows);

  archive.append(createCSV(rows), {
    name: "caltrans-bc-tool-aggregate/monetary.csv",
  });
};
