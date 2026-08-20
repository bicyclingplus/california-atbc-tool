import React, {useState} from 'react';

const LoadProject = (props) => {

  const {
    onClickLoadProject,
  } = props;

  const [projectId, setProjectId] = useState('');

  const onChange = (e) => {
    setProjectId(e.target.value);
  };

  const onClick = async () => {
    await onClickLoadProject(projectId);
  };

  return (
    <>
    <p>Enter the id of an existing project.</p>
    <div className="mb-3">
      <input
        type="text"
        className="form-control"
        id="project-id"
        value={projectId}
        onChange={onChange}
      />
    </div>
    <div>
      <button
        type="button"
        className="btn btn-secondary"
        onClick={onClick}
        disabled={projectId === ""}
      >
        Load
      </button>
    </div>
    </>
  );

};

export default LoadProject;
