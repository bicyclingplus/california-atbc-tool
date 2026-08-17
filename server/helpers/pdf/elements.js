import {
  addHeading1,
  addHeading2,
  doTable,
  numFmt,
} from './common.js';

import infrastructure from '../../data/infrastructure.json' with { type: 'json' };
import nonInfrastructure from '../../data/non_infrastructure.json' with { type: 'json' };

const infrastructureValue = (val, unit) => {
  const fmt = numFmt(val);

  if(unit === 'count') return fmt;
  return `${fmt} ft`;
}

const infrastructureTable = (doc, project) => {

  const lookup = {};

  for(const category of infrastructure.categories) {
    for(const element of category.items) {
      lookup[element.shortname] = {
        name: element.label,
        category: category.label,
        units: element.units,
      }
    }
  }

  const headers = [
    "Category",
    "Element",
    "New",
    "Upgrade",
    "Retrofit",
  ];

  const data = [headers];

  for(const element in project.elements.infrastructure) {
    const details = lookup[element];
    data.push([
      details.category,
      details.name,
      infrastructureValue(project.elements.infrastructure[element].new, details.units),
      infrastructureValue(project.elements.infrastructure[element].upgrade, details.units),
      infrastructureValue(project.elements.infrastructure[element].retrofit, details.units),
    ])
  }

  doTable(doc, data);

};

const nonInfrastructureTable = (doc, project) => {

  const lookup = {};

  for(const element of nonInfrastructure.items) {
    lookup[element.shortname] = element.label;
  }

  const headers = [
    "Element",
  ];

  const data = [headers];

  for(const element of project.elements.nonInfrastructure) {
    data.push([lookup[element]]);
  }

  doTable(doc, data);
};

const elements = (doc, project) => {

  doc.addPage();
  addHeading1(doc, "Project Elements");

  // infrastructure
  if(Object.keys(project.elements.infrastructure).length) {
    addHeading2(doc, "Infrastructure");
    infrastructureTable(doc, project);
  }

  // non-infrastructure
  if(project.elements.nonInfrastructure.length) {
    addHeading2(doc, "Non Infrastructure");
    nonInfrastructureTable(doc, project);
  }

};

export default elements;
