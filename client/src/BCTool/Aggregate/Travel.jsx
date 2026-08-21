import React from 'react';

import Tab from 'react-bootstrap/Tab';
import Tabs from 'react-bootstrap/Tabs';

import { readableNumber } from '../helpers/formatting';

const TravelTable = (props) => {
  const {
    data,
    mode,
  } = props;

  return (
    <>
    <div className="container-fluid mt-3">
      <h3>Increase in {mode} Miles Traveled</h3>
      <table className="table">
        <thead>
          <tr>
            <th>Project</th>
            <th>Total</th>
            <th>Car Shift</th>
            <th>Route Shift</th>
            <th>Induced Travel</th>
            <th>Shift from Other Modes</th>
          </tr>
        </thead>
        <tbody>
          {
            data.map((el, idx) => <tr key={idx}>
              <th>{el[0]}</th>
              <td>{readableNumber(el[1], 0, 0)}</td>
              <td>{readableNumber(el[2], 0, 0)}</td>
              <td>{readableNumber(el[3], 0, 0)}</td>
              <td>{readableNumber(el[4], 0, 0)}</td>
              <td>{readableNumber(el[5], 0, 0)}</td>
            </tr>)
          }
        </tbody>
      </table>
    </div>
    </>
  );
}

const Travel = (props) => {

  const { data } = props;

  return (
    <>
    <div className="container-fluid mt-3">
      <h2>Section 2: Project-level Active Travel</h2>
      <Tabs
        defaultActiveKey="bike"
        id="aggregateTravelTabs"
        className="mt-3"
      >
        <Tab eventKey="bike" title="Biking Miles Traveled">
          <TravelTable data={data.travel_bike} mode="Biking" />
        </Tab>
        <Tab eventKey="walk" title="Walking Miles Traveled">
          <TravelTable data={data.travel_walk} mode="Walking" />
        </Tab>
      </Tabs>
    </div>
    </>
  );
};

export default Travel;
