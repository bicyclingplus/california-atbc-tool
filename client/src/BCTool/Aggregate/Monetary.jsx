import React from 'react';

import { moneyFmt } from '../helpers/formatting';

const Monetary = (props) => {

  const { data } = props;

  return (
    <>
    <div className="container-fluid mt-3">
      <h2>Section 1: Project-Level Monetary Benefits</h2>
      <table className="table">
        <thead>
          <tr>
            <th>Project</th>
            <th>Total quantified benefit (20 yr)</th>
            <th>Physical activity: Health</th>
            <th>Safety: Crash & Fatality reduction</th>
            <th>Greenhouse Gasses reduction</th>
            <th>Air Toxins reduction</th>
          </tr>
        </thead>
        <tbody>
          {
            data.map((el, idx) => <tr key={idx}>
              <th>{el[0]}</th>
              <td>{moneyFmt(el[1], 0)}</td>
              <td>{moneyFmt(el[2])}</td>
              <td>{moneyFmt(el[3])}</td>
              <td>{moneyFmt(el[4])}</td>
              <td>{moneyFmt(el[5])}</td>
            </tr>)
          }
        </tbody>
      </table>
    </div>
    </>
  );
};

export default Monetary;
