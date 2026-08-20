import React, {useState, useEffect} from 'react';

const NewProject = (props) => {

  const {
    counties,
    onClickStartProject,
  } = props;

  const [county, setCounty] = useState('');

  const onChange = (e) => {
    setCounty(e.target.value);
  };

  const onClick = () => {
    if(county === "") return;

    onClickStartProject(county);
  };

  if(!counties) return;

  return (
    <>
    <p>Choose a county below to begin.</p>

    <div className="mb-3">
      <select
        id="county"
        className="form-select"
        value={county}
        onChange={onChange}>
        <option value='' disabled>Select County</option>
        {
          counties.map((county) => (
            <option
              key={county.name}
              value={county.name}
            >
              {county.name}
            </option>
          ))
        }
      </select>
    </div>
    <div>
      <button
        type="button"
        className="btn btn-secondary"
        onClick={onClick}
        disabled={county === ""}
      >
        Start
      </button>
    </div>
    </>
  );


};

export default NewProject;
