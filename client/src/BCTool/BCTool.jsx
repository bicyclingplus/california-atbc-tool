import React, {useState, useEffect} from 'react';

import StartModal from './StartModal/StartModal';
import SingleProject from './SingleProject';
import MultiProject from './MultiProject';

import {
  MODES,
  LOCATION_TYPES,
  OUTCOMES,
} from './helpers/constants';

const BCTool = (props) => {

  const {
    step,
    changeStep,
    data,
    changeData,
  } = props;

  const [dropdowns, setDropdowns] = useState(null);

  const startProject = (county) => {

    // build the object for the user safety
    // inputs with all zeroes
    const safety = {};

    for(const mode of MODES) {
      safety[mode] = {};

      for(const item of [...OUTCOMES, 'years']) {

        safety[mode][item] = {}

        for(const location_type of LOCATION_TYPES) {
          safety[mode][item][location_type] = 0;
        }
      }
    }

    // the initial map bounds will be the bounding box
    // of the selected county
    const currentCounty = dropdowns.counties.counties.find(el => el.name === county);
    const countyBounds = [
      [currentCounty.ymin, currentCounty.xmin],
      [currentCounty.ymax, currentCounty.xmax],
    ];

    // defaults for a new project
    const project = {
      projectID: '',
      name: '',
      developer: '',
      cost: '',
      costYear: new Date().getFullYear(),
      type: '',
      subtype: '',
      county,
      timeframe: 20,
      year: new Date().getFullYear(),
      transit: '',
      safety,

      selectedInfrastructure: {},
      selectedNonInfrastructure: [],

      selectedWays: [],
      selectedIntersections: [],
      userWays: [],
      userIntersections: [],
      totalLength: 0,
      totalIntersections: 0,
      initialBounds: countyBounds,
      projectBounds: null,

      benefits: {},
    };

    changeData(project);
    changeStep('single');
  };

  const loadProject = async (projectId) => {

    const url = `/api/projects/${projectId}`;

    try {
      const results = await fetch(url);
      const data = await results.json();

      const project = {
        projectID: projectId,
        name: data.details.name,
        developer: data.details.developer,
        cost: data.details.cost,
        costYear: data.details.costYear,
        type: data.details.type,
        subtype: data.details.subtype,
        county: data.details.county,
        timeframe: data.details.timeframe,
        year: data.details.year,
        transit: data.details.transit,
        safety: data.details.safety,

        selectedNonInfrastructure: data.elements.nonInfrastructure,
        selectedInfrastructure: data.elements.infrastructure,

        selectedWays: data.scope.segments,
        selectedIntersections: data.scope.intersections,
        userWays: data.scope.userSegments,
        userIntersections: data.scope.userIntersections,
        totalLength: data.scope.totalLength,
        totalIntersections: data.scope.totalIntersections,
        initialBounds: data.scope.bounds,
        projectBounds: data.scope.bounds,

        benefits: data.benefits,
      };

      changeData(project);
      changeStep('single');
    }
    catch {
      console.log('Bad project id');
    }
  };

  const aggregateProjects = async (projectIds) => {

    const split = projectIds.split('\n');
    const parsedProjectIds = [...new Set(split.map(el => el.trim()))];

    const url = `/api/projects/aggregate`;

    try {
      const result = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          projectIds: parsedProjectIds,
        }),
      });

      if(!result.ok) {
        throw new Error();
      }

      const data = await result.json();

      changeData(data);
      changeStep('multi');
    }
    catch {
      console.log('Bad project ids');
    }
  };

  const loadCountiesAsync = async () => {
    const url = `/api/dropdowns`;

    try {
      const result = await fetch(url);
      const data = await result.json();

      setDropdowns(data);
    }
    catch {
      console.log('Error loading dropdowns');
    }
  };

  useEffect(() => {
    loadCountiesAsync();
  }, []);

  if(!dropdowns) return;

  if(step === 'start') {
    return (
      <>
      <StartModal
        onClickStartProject={startProject}
        onClickLoadProject={loadProject}
        onClickAggregateProjects={aggregateProjects}
        counties={dropdowns.counties.counties}
      />
      </>
    );
  }
  else if(step === 'single') {
    return (
      <SingleProject
        dropdowns={dropdowns}
        data={data}
      />
    )
  }
  else if(step === 'multi') {
    return (
      <MultiProject data={data} />
    )
  }

};

export default BCTool;
