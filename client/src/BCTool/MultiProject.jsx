import React from 'react';

import Tab from 'react-bootstrap/Tab';
import Tabs from 'react-bootstrap/Tabs';

import { readableNumber, moneyFmt } from './helpers/formatting';

import Monetary from './Aggregate/Monetary';
import Travel from './Aggregate/Travel';
import Quantitative from './Aggregate/Quantitative';

import 'bootstrap-icons/font/bootstrap-icons.css';

const MultiProject = (props) => {

  const {
    data,
  } = props;

  const download = async () => {
    try {
      const res = await fetch(
        "/api/projects/aggregate/zip",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            projectIds: data.projectIds,
          }),
        }
      );

      if(!res.ok) {
        throw new Error("Download failed");
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "caltrans-bc-tool-aggregate.zip");
      document.body.appendChild(link);
      link.click();

      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
    }
    catch (e) {
      console.log(e)
    }
  };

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
    <div className="container-fluid mt-3">
      <button
        className="btn btn-secondary mb-1"
        onClick={download}
      >
        <i
          className="bi bi-download me-2"
          aria-hidden="true"
        />
        Download
      </button>
      <p>
        (zip archive containing one CSV file per table)
      </p>
    </div>
    </>
  );
};

export default MultiProject;
