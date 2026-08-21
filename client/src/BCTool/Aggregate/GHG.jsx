import React from 'react';

import { readableNumber } from '../helpers/formatting';

const GHG = (props) => {
  const {
    data,
  } = props;

  return (
    <>
    <div className="container-fluid mt-3">
      <h3>Annual Greenhouse Gasses Reductions (grams)</h3>
      <table className="table">
        <thead>
          <tr>
            <th>Project</th>
            <th>Total (CO<sub>2</sub> Equivalent)</th>
            <th>CO<sub>2</sub></th>
            <th>CH<sub>4</sub></th>
            <th>N<sub>2</sub>O</th>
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
            </tr>)
          }
        </tbody>
      </table>
    </div>
    </>
  );
}

export default GHG;
