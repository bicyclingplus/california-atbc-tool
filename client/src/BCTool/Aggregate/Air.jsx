import React from 'react';

import { readableNumber } from '../helpers/formatting';

const Air = (props) => {
  const {
    data,
  } = props;

  return (
    <>
    <div className="container-fluid mt-3">
      <h3>Annual Air Toxics Reductions (grams)</h3>
      <table className="table">
        <thead>
          <tr>
            <th>Project</th>
            <th>NO<sub>x</sub></th>
            <th>PM<sub>2.5</sub></th>
            <th>PM<sub>10</sub></th>
            <th>NH<sub>3</sub></th>
            <th>CO</th>
            <th>SO<sub>x</sub></th>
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

export default Air;
