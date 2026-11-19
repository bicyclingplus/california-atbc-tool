import React from 'react';

import { readableNumber } from '../helpers/formatting';

const Safety = (props) => {
  const {
    data,
  } = props;

  return (
    <>
    <div className="container-fluid mt-3">
      <h3>Annual Reduction in Risk</h3>
      <table className="table">
        <thead>
          <tr>
            <th>Project</th>
            <th>Biking Crashes Relative Risk (per person)</th>
            <th>Biking Injuries Relative Risk (per person)</th>
            <th>Biking Deaths Relative Risk (per person)</th>
            <th>Walking Crashes Relative Risk (per person)</th>
            <th>Walking Injuries Relative Risk (per person)</th>
            <th>Walking Deaths Relative Risk (per person)</th>

            <th>Biking Crashes Absolute Risk (per 100,000 people)</th>
            <th>Biking Injuries Absolute Risk (per 100,000 people)</th>
            <th>Biking Deaths Absolute Risk (per 100,000 people)</th>
            <th>Walking Crashes Absolute Risk (per 100,000 people)</th>
            <th>Walking Injuries Absolute Risk (per 100,000 people)</th>
            <th>Walking Deaths Absolute Risk (per 100,000 people)</th>
          </tr>
        </thead>
        <tbody>
          {
            data.map((el, idx) => <tr key={idx}>
              <th>{el[0]}</th>
              <td>{readableNumber(el[1])}</td>
              <td>{readableNumber(el[2])}</td>
              <td>{readableNumber(el[3])}</td>
              <td>{readableNumber(el[4])}</td>
              <td>{readableNumber(el[5])}</td>
              <td>{readableNumber(el[6])}</td>

              <td>{readableNumber(el[7])}</td>
              <td>{readableNumber(el[8])}</td>
              <td>{readableNumber(el[9])}</td>
              <td>{readableNumber(el[10])}</td>
              <td>{readableNumber(el[11])}</td>
              <td>{readableNumber(el[12])}</td>
            </tr>)
          }
        </tbody>
      </table>
    </div>
    </>
  );
}

export default Safety;
