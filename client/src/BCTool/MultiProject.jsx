import React from 'react';

import Tab from 'react-bootstrap/Tab';
import Tabs from 'react-bootstrap/Tabs';

import { readableNumber, moneyFmt } from './helpers/formatting';

import Monetary from './Aggregate/Monetary';

const MultiProject = (props) => {

  const {
    data,
  } = props;

  console.log(data);

  return (
    <>
    <div className="container-fluid mt-3">
      <h1>Multiple Project Aggregated Benefits</h1>
      <Tabs
        defaultActiveKey="section1"
        id="aggregateTabs"
        className="mt-3"
      >
        <Tab eventKey="section1" title="Section 1">
          <Monetary data={data.monetary} />
        </Tab>
        <Tab eventKey="section2" title="Section 2">
          
        </Tab>
      </Tabs>
    </div>
    </>
  );
};

export default MultiProject;
