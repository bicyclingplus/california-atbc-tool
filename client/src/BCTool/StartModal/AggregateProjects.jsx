import React, {useState} from 'react';

const AggregateProjects = (props) => {

  const {
    onClickAggregateProjects,
  } = props;

  const [projectIds, setProjectIds] = useState('');

  const onChange = (e) => {
    setProjectIds(e.target.value);
  };

  const onClick = () => {
    onClickAggregateProjects(projectIds);
  };

  return (
    <>
    <p>Enter a list of project ids, one per line.</p>

    <div className="mb-3">
      <textarea
        className="form-control"
        onChange={onChange}
        value={projectIds}
      >
      </textarea>
    </div>
    <div>
      <button
        type="button"
        className="btn btn-secondary"
        onClick={onClick}
        disabled={projectIds === ""}
      >
        Aggregate
      </button>
    </div>
    </>
  );
};

export default AggregateProjects;
