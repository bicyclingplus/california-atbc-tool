// scale benefits for different levels
// of improvement for project elements
const SCALING_FACTORS = {
    new: 1,
    upgrade: 1,
    retrofit: 0.1,
};

// range of effect for benefits
const ESTIMATES = [
    'lower',
    'mean',
    'upper'
];

// discount rate for calculating benefits
// over the project time frame
const DISCOUNT_RATE = 0.04;

// EMISSIONS

// CO2 equivalents for different emission types
const GWPS = {
  CO2: 1,
  CH4: 28,
  N2O: 265,
};

// vehicle types in county fleets
const VEHICLE_TYPES = [
  'Diesel',
  'Gasoline',
  'Plug-in Hybrid',
];

// emission types of interest
const EMISSION_TYPES = [
  'NOx',
  'PM2.5',
  'PM10',
  'CO2',
  'CH4',
  'N2O',
  'NH3',
  'CO',
  'SOx',
];

// TRAVEL

const CAR_SHIFT = {
    bicycling: 10.0,
    walking: 6.0,
};

const ROUTE_SHIFT = {
    bicycling: 59.0,
    walking: 70.0,
};

const INDUCED_TRAVEL = {
    bicycling: 15.0,
    walking: 22.0,
};

const OTHER_SHIFT = {
    bicycling: 16.0,
    walking: 2.0,
};

// HEALTH

const WALK_SPEED = {
  lower: 1.5,
  mean: 3.0,
  upper: 4.5,
};

const BIKE_SPEED = {
  lower: 5.5,
  mean: 10.0,
  upper: 15.0,
};

const WALK_MMET = {
  lower: 2.0,
  mean: 2.5,
  upper: 7.0,
};

const BIKE_MMET = {
  lower: 2.5,
  mean: 4.8,
  upper: 9.0,
};

// VMT REDUCTIONS

const BIKE_FACTOR = 0.506;

const PED_FACTOR = 0.646;

const TRANSIT_FACTOR = 13.67;

const TRANSIT_WALK_FRACTION = {
  hubs: 0.5,
  stops: 0.1,
  none: 0.0,
};

// SAFETY

// p power representing the safety in numbers effect
const POWER_SAFETY_IN_NUMBERS = 0.4;
const FUNCTIONAL_CLASSES = ['major_road', 'minor_road', 'local'];
const COLUMNS = ['safety', 'capita', 'jobs'];
const MODES = ['bicycling', 'walking'];
const LOCATION_TYPES = ['intersection', 'roadway'];
const VOLUMES = ['low', 'medium', 'high'];
const OUTCOMES = ['crash', 'injury', 'death'];

// MONETARY

// USDOT 2025 (USD)
const VALUE_STATISTICAL_LIFE = 14_200_000;

const MMET_BASE = 2.43;
const MMET_CAP = 10;
const PROP_SUFF_ACTIVE = 0.163;
const PROP_INSUF_ACTIVE = 1 - PROP_SUFF_ACTIVE;
const SCC_GROWTH_RATE = 0.02;
const SCC_BASE_VALUE = 185;
const SCC_BASE_YEAR = 2020;
const TOOL_TARGET_YEAR = 2025;

const TRIP_SHARE_WITHIN_PROJECT = 0.3;
const AVG_BIKE_DIST = 1.94;
const AVG_WALK_DIST = 0.55;

const FEET_PER_KM = 3280.84;
const FEET_PER_MI = 5280;
const GRAMS_PER_METRIC_TON = 1E6;
const DAYS_PER_YEAR = 365;
const DAYS_PER_WEEK = 7;

export {
    SCALING_FACTORS,
    ESTIMATES,
    DISCOUNT_RATE,

    GWPS,
    VEHICLE_TYPES,
    EMISSION_TYPES,

    INDUCED_TRAVEL,
    ROUTE_SHIFT,
    CAR_SHIFT,
    OTHER_SHIFT,

    WALK_SPEED,
    BIKE_SPEED,
    WALK_MMET,
    BIKE_MMET,

    BIKE_FACTOR,
    PED_FACTOR,
    TRANSIT_FACTOR,
    TRANSIT_WALK_FRACTION,

    POWER_SAFETY_IN_NUMBERS,
    FUNCTIONAL_CLASSES,
    COLUMNS,
    MODES,
    LOCATION_TYPES,
    VOLUMES,
    OUTCOMES,

    VALUE_STATISTICAL_LIFE,
    MMET_BASE,
    MMET_CAP,
    PROP_INSUF_ACTIVE,
    SCC_BASE_VALUE,
    SCC_BASE_YEAR,
    SCC_GROWTH_RATE,
    TOOL_TARGET_YEAR,

    TRIP_SHARE_WITHIN_PROJECT,
    AVG_BIKE_DIST,
    AVG_WALK_DIST,

    FEET_PER_KM,
    FEET_PER_MI,
    GRAMS_PER_METRIC_TON,
    DAYS_PER_YEAR,
    DAYS_PER_WEEK,
};
