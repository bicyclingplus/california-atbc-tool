import {
  POWER_SAFETY_IN_NUMBERS
} from '../constants.js';
import c from '../../collector.js';

const calcCC = (A, L, V) => {
  return Math.exp(A) * L * Math.pow(V, POWER_SAFETY_IN_NUMBERS);
}

export {
  calcCC,
};
