import {
  addHeading3,
  numFmt,
  doTable,
} from '../../common.js';

const airQualityTable = (doc, project) => {
  const headers = [
    "Pollutant",
    "Annual reductions (Grams)",
    "Annual reductions per person (Grams)",
  ];

  const { emissions } = project.benefits;

  const pollutants = [
    "NOX",
    "PM2.5",
    "PM10",
    "NH3",
    "CO",
    "SOX",
  ];

  const pollutantPropMap = {
    "NOX": "NOx",
    "PM2.5": "PM2.5",
    "PM10": "PM10",
    "NH3": "NH3",
    "CO": "CO",
    "SOX": "SOx",
  };

  const data = [headers];

  for(const pollutant of pollutants) {
    const prop = pollutantPropMap[pollutant];
    data.push([
      pollutant,
      numFmt(emissions.reductions[prop].mean),
      numFmt(emissions.capita[prop].mean, 3),
    ])
  }

  doTable(doc, data);
};

const ghgTable = (doc, project) => {
  const headers = [
    "Gas",
    "Annual reductions (Grams)",
    "Annual reductions per person (Grams)",
  ];

  const { emissions } = project.benefits;

  const gases = [
    "CO2",
    "CH4",
    "N2O",
  ];

  const data = [headers];

  for(const gas of gases) {
    data.push([
      gas,
      numFmt(emissions.reductions[gas].mean),
      numFmt(emissions.capita[gas].mean, 3),
    ]);
  }

  doTable(doc, data);
};

const emissions = (doc, project) => {
  addHeading3(doc, "Greenhouse Gasses");
  doc.text(`Total Annual Reduction (CO2 equivalent): ${numFmt(project.benefits.emissions.equivalent.mean)} grams`);
  ghgTable(doc, project);

  addHeading3(doc, "Air Toxics");
  airQualityTable(doc, project);
};

export default emissions;
