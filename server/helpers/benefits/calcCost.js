import gdp_deflator from "../../data/gdp_deflator.json" with { type: "json" };

// calculate the cost of the project in 2025 USD
export default function(costYear, cost) {

  // cost estimate year (user input)
  const S = costYear;

  // project cost entered by the user,
  // in dollars of the cost estimate year
  const CsubS = cost;

  // latest year of the annual deflator stored in the tool
  const T = Math.max(...Object.keys(gdp_deflator));

  // GDP implicit price deflator for year T
  const PIsubT = gdp_deflator[T];
  // GDP implicit price deflator for year T-1
  const PIsubTminus1 = gdp_deflator[T-1];
  // GDP implicit price deflator for year 2025
  const PIsub2025 = gdp_deflator[2025];
  // GDP implicit price deflator for year S
  let PIsubS = gdp_deflator[S];

  // if it is later than T, the tool extends the
  // index from T at the most recent annual rate
  // of change
  if(S > T) {
    PIsubS = PIsubT * Math.pow(PIsubT / PIsubTminus1, S-T);
  }

  // project cost in 2025 USD
  const Csub2025 = CsubS * (PIsub2025 / PIsubS);

  return Csub2025;
}
