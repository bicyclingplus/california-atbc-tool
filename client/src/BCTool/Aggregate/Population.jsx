import React from 'react';

import { readableNumber } from '../helpers/formatting';

const Population = (props) => {
  const {
    data,
  } = props;

  return (
    <>
    <div className="container-fluid mt-3">
      <h3>Daily Increase in Users (people)</h3>
      <table className="table">
        <thead>
          <tr>
            <th>Project</th>
            <th>Total</th>
            <th>Biking</th>
            <th>Walking</th>
          </tr>
        </thead>
        <tbody>
          {
            data.map((el, idx) => <tr key={idx}>
              <th>{el[0]}</th>
              <td>{readableNumber(el[1], 0, 0)}</td>
              <td>{readableNumber(el[2], 0, 0)}</td>
              <td>{readableNumber(el[3], 0, 0)}</td>
            </tr>)
          }
        </tbody>
      </table>
    </div>
    </>
  );
}

export default Population;
