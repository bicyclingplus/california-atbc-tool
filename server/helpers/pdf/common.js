const moneyFmt = (val, places=0) => {

  if(isNaN(val)) return 'ERR';

  return val.toLocaleString('en-US', {
    style: "currency",
    minimumFractionDigits: places,
    maximumFractionDigits: places,
    currency: "USD",
  });
};

const numFmt = (val, places=0) => {

  if(isNaN(val)) return 'ERR';

  return val.toLocaleString('en-US', {
    style: "decimal",
    minimumFractionDigits: places,
    maximumFractionDigits: places,
  });
};

const addHeading1 = (doc, header, spaceBefore=true) => {
  if(spaceBefore) doc.moveDown(1);
  doc.fontSize(16);
  doc.font("Helvetica-Bold")
  doc.text(header);
  doc.font("Helvetica")
  doc.fontSize(12);
  doc.moveDown(1);
};

const addHeading2 = (doc, header, spaceBefore=true) => {
  if(spaceBefore) doc.moveDown(1);
  doc.fontSize(14);
  doc.font("Helvetica-Oblique")
  doc.text(header);
  doc.font("Helvetica")
  doc.fontSize(12);
  doc.moveDown(1);
};

const addHeading3 = (doc, header, spaceBefore=true) => {
  if(spaceBefore) doc.moveDown(1);
  doc.font("Helvetica-Bold")
  doc.text(header);
  doc.font("Helvetica")
  doc.moveDown(1);
};

const doTable = (doc, data) => {
  doc.table({
    rowStyles: (i) => {
      if(i === 0) {
        return {
          font: {
            src: "Helvetica-Bold",
          },
          border: [0, 0, 1, 0],
        };
      }

      const opts = {
        font: {
          src: "Helvetica",
        },
        border: false,
      };

      if(i % 2 === 0) opts.backgroundColor = "#ccc";

      return opts;
    },
    data,
  });
};

export {
  moneyFmt,
  numFmt,
  addHeading1,
  addHeading2,
  addHeading3,
  doTable,
};
