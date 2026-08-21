import React from 'react';

import { readableNumber } from '../helpers/formatting';

const Safety = (props) => {
  const {
    data,
  } = props;

  return (
    <>
    <div className="container-fluid mt-3">
      <h3>Annual Reduction in Relative Risk (incidents/person)</h3>
      <table className="table">
        <thead>
          <tr>
            <th>Project</th>
            <th>Biking Crashes</th>
            <th>Biking Injuries</th>
            <th>Biking Deaths</th>
            <th>Walking Crashes</th>
            <th>Walking Injuries</th>
            <th>Walking Deaths</th>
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
            </tr>)
          }
        </tbody>
      </table>
    </div>
    </>
  );
}

export default Safety;
