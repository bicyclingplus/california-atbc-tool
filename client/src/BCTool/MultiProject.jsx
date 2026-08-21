import React from 'react';

import Tab from 'react-bootstrap/Tab';
import Tabs from 'react-bootstrap/Tabs';

import { readableNumber, moneyFmt } from './helpers/formatting';

import Monetary from './Aggregate/Monetary';
import Travel from './Aggregate/Travel';
import Quantitative from './Aggregate/Quantitative';

const MultiProject = (props) => {

  const {
    data,
  } = props;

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
          <Travel data={data} />
        </Tab>
        <Tab eventKey="section3" title="Section 3">
          <Quantitative data={data} />
        </Tab>
      </Tabs>
    </div>
    </>
  );
};

export default MultiProject;
