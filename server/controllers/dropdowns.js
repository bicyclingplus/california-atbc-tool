import infrastructure from "../data/infrastructure.json" with { type: "json" };
import nonInfrastructure from "../data/non_infrastructure.json" with { type: "json" };
import counties from "../data/counties.json" with { type: "json" };

import {minYear, maxYear} from "../helpers/validation/year.js";

const getDropdowns = (req, res) => {

  const years = [];

  for(let i = minYear; i <= maxYear; i++) {
    years.push(i);
  }

  return res.json({
    infrastructure,
    nonInfrastructure,
    counties,
    years,
  });
};

export {
  getDropdowns,
};
