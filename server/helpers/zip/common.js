import {
  moneyFmt,
  numFmt,
} from "../pdf/common.js";

const fmtRows = (rows, func, places=0) => {
  // skip first row (headers)
  for(let i = 1; i < rows.length; i++) {

    // skip first columns (project id)
    for(let j = 1; j < rows[i].length; j++) {
      rows[i][j] = func(rows[i][j], places);
    }
  }
}

const moneyFmtRows = (rows) => {
  fmtRows(rows, moneyFmt);
};

const numFmtRows = (rows, places=0) => {
  fmtRows(rows, numFmt, places);
};

const createCSV = (rows) => {
  // quote values
  // join columns with commas
  // join rows with newlines
  return rows.map(el => el.map(el => `"${el}"`).join(",")).join("\n");
};

export {
  moneyFmtRows,
  numFmtRows,
  createCSV,
};
