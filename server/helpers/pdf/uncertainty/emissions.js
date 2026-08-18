import {
  doTable,
  numFmt,
  addHeading2,
  addHeading3,
} from '../common.js';

const equivalentTable = (doc, project) => {
  const headers = [
    "Lower",
    "Mean",
    "Upper",
  ];

  const { equivalent } = project.benefits.emissions;

  const data = [
    headers,
    [
      numFmt(equivalent.lower),
      numFmt(equivalent.mean),
      numFmt(equivalent.upper),
    ],
  ];

  doTable(doc, data);
};

const ghgTable = (doc, project, prop, places) => {
  const headers = [
    "Gas",
    "Lower",
    "Mean",
    "Upper",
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
      numFmt(emissions[prop][gas].lower, places),
      numFmt(emissions[prop][gas].mean, places),
      numFmt(emissions[prop][gas].upper, places),
    ]);
  }

  doTable(doc, data);
};

const airQualityTable = (doc, project, prop, places) => {
  const headers = [
    "Pollutant",
    "Lower",
    "Mean",
    "Upper",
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
    const polluatantProp = pollutantPropMap[pollutant];
    data.push([
      pollutant,
      numFmt(emissions[prop][polluatantProp].lower, places),
      numFmt(emissions[prop][polluatantProp].mean, places),
      numFmt(emissions[prop][polluatantProp].upper, places),
    ])
  }

  doTable(doc, data);
};

const emissions = (doc, project) => {
  addHeading2(doc, 'Emissions Benefit Uncertainty');

  addHeading3(doc, "Total Annual GHG Reduction (CO2 equivalent in grams)");
  equivalentTable(doc, project);

  addHeading3(doc, "GHG Reductions (grams)");
  ghgTable(doc, project, "reductions", 0);

  addHeading3(doc, "GHG Reductions per Person (grams)");
  ghgTable(doc, project, "capita", 3);

  addHeading3(doc, "Air Toxics Reductions (grams)");
  airQualityTable(doc, project, "reductions", 0);

  addHeading3(doc, "Air Toxics Reductions per Person (grams)");
  airQualityTable(doc, project, "capita", 3);

};

export default emissions;
