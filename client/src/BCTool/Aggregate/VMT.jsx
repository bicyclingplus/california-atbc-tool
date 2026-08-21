import React from 'react';

import { readableNumber } from '../helpers/formatting';

const VMT = (props) => {
  const {
    data,
  } = props;

  return (
    <>
    <div className="container-fluid mt-3">
      <h3>Annual Vehicle Miles Traveled (VMT) Reductions (miles)</h3>
      <table className="table">
        <thead>
          <tr>
            <th>Project</th>
            <th>VMT Reduction</th>
          </tr>
        </thead>
        <tbody>
          {
            data.map((el, idx) => <tr key={idx}>
              <th>{el[0]}</th>
              <td>{readableNumber(el[1])}</td>
            </tr>)
          }
        </tbody>
      </table>
    </div>
    </>
  );
}

export default VMT;
