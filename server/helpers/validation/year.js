const minYear = 2020;
const maxYear = 2030;

const validYear = (year) => {
	return year <= maxYear && year >= minYear;
};

export {
	validYear as default,
	minYear,
	maxYear,
}
