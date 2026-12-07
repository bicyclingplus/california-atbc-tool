import {
  VALUE_STATISTICAL_LIFE,
  DISCOUNT_RATE,
} from './constants.js';

import life_expectancy from "../../data/life_expectancy.json" with { type: "json" };

const calcVdaly = (county) => {

	return (
		VALUE_STATISTICAL_LIFE
		/
		(
			(
				1 - Math.pow(1 + DISCOUNT_RATE, -(life_expectancy[county] - 40))
			)
			/
			DISCOUNT_RATE
		)
	);
};

export default calcVdaly;
