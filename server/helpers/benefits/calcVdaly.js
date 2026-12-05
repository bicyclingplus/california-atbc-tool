import {
  VALUE_STATISTICAL_LIFE,
} from './constants.js';

import life_expectancy from "../../data/life_expectancy.json" with { type: "json" };

const calcVdaly = (county) => {
	return VALUE_STATISTICAL_LIFE / (life_expectancy[county] - 40);
};

export default calcVdaly;
