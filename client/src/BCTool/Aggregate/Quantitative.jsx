import React from 'react';

import Tab from 'react-bootstrap/Tab';
import Tabs from 'react-bootstrap/Tabs';

import Population from './Population';
import Health from './Health';
import Safety from './Safety';
import VMT from './VMT';
import GHG from './GHG';
import Air from './Air';

const Quantitative = (props) => {

  const { data } = props;

  return (
    <div className="container-fluid mt-3">
      <h2>Section 3: Project-Level Quantitative Benefits</h2>
      <Tabs
        defaultActiveKey="pop"
        id="aggregateQuantitativeTabs"
        className="mt-3"
      >
        <Tab eventKey="pop" title="Users">
          <Population data={data.population} />
        </Tab>
        <Tab eventKey="health" title="Physical Activity">
          <Health data={data.health} />
        </Tab>
        <Tab eventKey="safety" title="Safety">
          <Safety data={data.safety} />
        </Tab>
        <Tab eventKey="vmt" title="VMT">
          <VMT data={data.vmt} />
        </Tab>
        <Tab eventKey="ghg" title="GHG">
          <GHG data={data.ghg} />
        </Tab>
        <Tab eventKey="air" title="Air Toxics">
          <Air data={data.air} />
        </Tab>
      </Tabs>
    </div>
  );
};

export default Quantitative;
