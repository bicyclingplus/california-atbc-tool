import React, {useState, useEffect} from 'react';

import StartModal from './StartModal/StartModal';
import SingleProject from './SingleProject';

// show start modal
// handle the selection
// single/load
// multi

const BCTool = (props) => {

  const {
    step,
    changeStep,
    data,
    changeData,
  } = props;

  const [dropdowns, setDropdowns] = useState(null);

  const startProject = (county) => {
    changeData(county);
    changeStep('new');
  };

  const loadProject = (projectId) => {
    changeData(projectId);
    changeStep('load');
  };

  const aggregateProjects = (projectIds) => {
    changeData(projectIds);
    changeStep('multi');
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

  if(step === 'start') {
    return (
      <>
      <StartModal
        onClickStartProject={startProject}
        onClickLoadProject={loadProject}
        onClickAggregateProjects={aggregateProjects}
      />
      </>
    );
  }
  else if(step === 'new') {
    return (
      <SingleProject
        dropdowns={dropdowns}
        county={data}
      />
    )
  }
  // else if(step === 'load') {
  //   return (
  //     <SingleProject projectId={projectId} />
  //   )
  // }
  // else if(step === 'multi') {
  //   return (
  //     <MultiProject projectIds={projectIds} />
  //   )
  // }

};

export default BCTool;
