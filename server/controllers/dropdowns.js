import infrastructure from "../data/infrastructure.json" with { type: "json" };
import nonInfrastructure from "../data/non_infrastructure.json" with { type: "json" };
import counties from "../data/counties.json" with { type: "json" };

const getDropdowns = (req, res) => {
  return res.json({
    infrastructure,
    nonInfrastructure,
    counties,
  });
};

export {
  getDropdowns,
};
