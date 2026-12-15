import XLSX from "xlsx";
import {
  moneyFmtRows,
  createCSV,
} from "./common.js";

export default (data, archive, workbook) => {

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

  XLSX.utils.book_append_sheet(
    workbook,
    XLSX.utils.aoa_to_sheet(rows),
    "Monetary",
  );
};
