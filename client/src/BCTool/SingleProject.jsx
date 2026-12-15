import React from 'react';

import 'bootstrap/js/dist/dropdown';
import 'bootstrap/js/dist/button';

import './BCTool.css';

import ProjectForm from './ProjectForm/ProjectForm';
import ProjectSummary from './ProjectSummary/ProjectSummary';
import ProjectMap from './ProjectMap/ProjectMap';
import ProjectMapForm from './ProjectMap/ProjectMapForm';
import ProjectElements from './ProjectElements/ProjectElements';
import SelectedInfrastructure from './SelectedInfrastructure/SelectedInfrastructure';
import ProjectBenefits from './ProjectBenefits/ProjectBenefits';
import BenefitsButton from './benefits-button';
import ExportButton from './export-button';

// const Modal = require('bootstrap/js/dist/modal');
import Modal from 'bootstrap/js/dist/modal';

class SingleProject extends React.Component {

  constructor(props) {
    super(props);

    const {
      dropdowns,
      data,
    } = props;

    const {
      infrastructure,
      nonInfrastructure,
      years,
    } = dropdowns;

    this.state = {
      infrastructure,
      nonInfrastructure,
      years,
      ...data,

      // interface default state
      mode: "existing",
      selection: "way",
      isAddingUserWay: false,
      numWaypoints: 0,
      shouldResetMap: false,
      shouldCancelWay: false,
      shouldFinishWay: 0,
      inputsChanged: false,
    };
  }

  componentDidMount() {
    this.warningModal = new Modal(document.getElementById('bc-tool-warning'), {
      backdrop: 'static',
    });

    // set initial statuses
    this.updateStatuses();
  }

  componentWillUnmount() {
    this.warningModal.dispose();
  }

  onInfrastructureChange = (shortname, value) => {

    const selectedInfrastructure = structuredClone(this.state.selectedInfrastructure);

    if(value) {
      if(!(shortname in selectedInfrastructure)) {
        selectedInfrastructure[shortname] = {
          new: 0,
          upgrade: 0,
          retrofit: 0,
        }
      }
    }
    else {
      delete selectedInfrastructure[shortname];
    }

    this.setState({
      selectedInfrastructure: selectedInfrastructure,
      inputsChanged: true,
    }, () => {
      this.updateStatuses();
    });
  }

  onNonInfrastructureChange = (shortname, value) => {

    let selectedNonInfrastructure = structuredClone(this.state.selectedNonInfrastructure);

    if(value) {
      if(!selectedNonInfrastructure.includes(shortname)) {
        selectedNonInfrastructure.push(shortname);
      }
    }
    else {
      selectedNonInfrastructure = selectedNonInfrastructure.filter(e => e !== shortname);
    }

    this.setState({
      selectedNonInfrastructure: selectedNonInfrastructure,
      inputsChanged: true,
    }, () => {
      this.updateStatuses();
    });
  }

  updateStatuses = () => {
    let hasMultiSelected = false;

    outer:
    for(const category of this.state.infrastructure.categories) {
      for(const item of category.items) {
        if(item.shortname in this.state.selectedInfrastructure && category.shortname === 'multi') {
          hasMultiSelected = true;
          break outer;
        }
      }
    }

    const hasMapSelections = Boolean(
      this.state.selectedIntersections.length ||
      this.state.selectedWays.length ||
      this.state.userWays.length ||
      this.state.userIntersections.length
    );

    const hasOnlyUserMapSelections = Boolean(
      !this.state.selectedIntersections.length &&
      !this.state.selectedWays.length &&
      (this.state.userWays.length ||
      this.state.userIntersections.length)
    );

    let canSelectElements = false;

    if(((this.state.type === 'infrastructure' || this.state.type === 'both') &&
        this.state.subtype &&
        this.state.transit &&
        this.state.cost &&
        hasMapSelections) ||
        this.state.type === 'non-infrastructure') {
      canSelectElements = true;
    }

    this.setState({
      hasSelectedInfrastructure: Object.keys(this.state.selectedInfrastructure).length > 0,
      hasSelectedNonInfrastructure: this.state.selectedNonInfrastructure.length > 0,
      canSelectElements: canSelectElements,
      hasMultiSelected: hasMultiSelected,
      showBenefits: Object.keys(this.state.benefits).length > 0,
      hasMapSelections: hasMapSelections,
      hasOnlyUserMapSelections: hasOnlyUserMapSelections,
    });
  }

  onInfrastructureValueChange = (shortname, type, value) => {

    const selectedInfrastructure = structuredClone(this.state.selectedInfrastructure);

    selectedInfrastructure[shortname][type] = value;

    this.setState({
      selectedInfrastructure: selectedInfrastructure,
      inputsChanged: true,
    });
  };

  exportBenefits = () => {

    const url = `/api/projects`;

    const {
      //details
      county,
      year,
      name,
      developer,
      cost,
      costYear,
      timeframe,
      type,
      subtype,
      transit,
      safety,

      //reach
      selectedWays,
      selectedIntersections,
      userWays,
      userIntersections,

      //elements
      selectedInfrastructure,
      selectedNonInfrastructure,
    } = this.state;

    fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        // details
        county,
        year,
        name,
        developer,
        cost,
        costYear,
        timeframe,
        type,
        subtype,
        transit,
        safety,

        // reach
        selectedWayIds: selectedWays.map(el => el.properties.edge_uid),
        selectedIntersectionIds: selectedIntersections.map(el => el.properties.node_id),
        userWays,
        userIntersections,

        //elements
        selectedInfrastructure,
        selectedNonInfrastructure,
      }),
    })
      .then((res) => res.json())
      .then(
        (result) => {
          const link = document.createElement('a');
          link.href = `/api/projects/pdf/${result.id}`;
          link.download = 'caltrans-bc-tool-export.pdf';
          link.target = '_blank';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        },
        (error) => {
          console.log(error);
        },
      );
  }

  updateBenefits = () => {

    const {
      //details
      county,
      year,
      timeframe,
      type,
      subtype,
      transit,
      safety,
      cost,
      costYear,

      //reach
      selectedWays,
      selectedIntersections,
      userWays,
      userIntersections,

      //elements
      selectedInfrastructure,
      selectedNonInfrastructure,
    } = this.state;

    const url = `/api/benefits`;

    fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        //details
        county,
        year,
        type,
        subtype,
        timeframe,
        transit,
        safety,
        cost,
        costYear,

        //reach
        selectedWayIds: selectedWays.map(el => el.properties.edge_uid),
        selectedIntersectionIds: selectedIntersections.map(el => el.properties.node_id),
        userWays,
        userIntersections,

        //elements
        selectedInfrastructure,
        selectedNonInfrastructure,
      })
    })
    .then((response) => {
      if(!response.ok) {
        throw new Error();
      }
      return response.json();
    })
    .then(result => {

        this.setState({
          inputsChanged: false,
          benefits: result.benefits,
        }, () => {
          this.updateStatuses();
        });
      }
    )
    .catch(error => {
      console.log('Error getting benefits');
    });
  }

  updateName = (e) => {
    this.setState({
      name: e.target.value,
    });
  };

  updateDeveloper = (e) => {
    this.setState({
      developer: e.target.value,
    });
  };

  updateCost = (e) => {
    this.setState({
      cost: parseFloat(e.target.value),
      inputsChanged: true,
    }, this.updateStatuses);
  };

  updateCostYear = (e) => {
    this.setState({
      costYear: parseInt(e.target.value),
      inputsChanged: true,
    }, this.updateStatuses);
  };

  updateYear = (e) => {
    this.setState({
      year: parseInt(e.target.value),
      inputsChanged: true,
    }, this.updateStatuses);
  };

  updateType = (e) => {

    const type = e.target.value;
    const stateUpdate = {
      type: type,
      inputsChanged: true,
    };

    // clear selections that are no longer applicable
    // so they aren't included in benefits calculations
    if(type === 'infrastructure') {
      stateUpdate.hasSelectedNonInfrastructure = false;
      stateUpdate.selectedNonInfrastructure = [];
    }

    if(type === 'non-infrastructure') {
      stateUpdate.hasSelectedInfrastructure = false;
      stateUpdate.selectedInfrastructure = {};
    }

    this.setState(stateUpdate, this.updateStatuses);
  };

  updateSubtype = (e) => {
    this.setState({
      subtype: e.target.value,
      inputsChanged: true,
    }, this.updateStatuses);
  };

  updateTransit = (e) => {
    this.setState({
      transit: e.target.value,
      inputsChanged: true,
    }, this.updateStatuses);
  }

  updateSelectedWaysAndIntersections = (selectedWays, selectedIntersections) => {
    this.setState({
      selectedWays: selectedWays,
      selectedIntersections: selectedIntersections,
    }, this.updateMapSelections);
  }

  updateUserWaysAndIntersections = (userWays, userIntersections) => {
    this.setState({
      userWays: userWays,
      userIntersections: userIntersections,
    }, this.updateMapSelections);
  }

  updateAllWaysAndIntersections = (selectedWays, selectedIntersections, userWays, userIntersections) => {
    this.setState({
      selectedWays: selectedWays,
      selectedIntersections: selectedIntersections,
      userWays: userWays,
      userIntersections: userIntersections,
    }, this.updateMapSelections);
  }

  updateMapSelections = () => {

    const {
      selectedWays,
      selectedIntersections,
      userWays,
      userIntersections,
    } = this.state;

    const url = `/api/reach`;

    fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        selectedWayIds: selectedWays.map(el => el.properties.edge_uid),
        selectedIntersectionIds: selectedIntersections.map(el => el.properties.node_id),
        userWays,
        userIntersections,
      })
    })
    .then((response) => {
      if(!response.ok) {
        throw new Error();
      }
      return response.json();
    })
    .then(result => {

        this.setState({
          totalLength: result.totalLength,
          totalIntersections: result.totalIntersections,
          inputsChanged: true,
        }, () => {
          this.updateStatuses();
        });
      }
    )
    .catch(error => {
      console.log('Error getting demand');
    });
  }

  updateUserWayStatus = (status) => {
    this.setState({
      isAddingUserWay: status,
    });
  }

  showUserWayWarning = () => {
    this.warningModal.show();
  }

  updateTimeFrame = (e) => {
    this.setState({
      timeframe: parseInt(e.target.value),
      inputsChanged: true,
    });
  };

  updateMapSelectionMode = () => {
    const {
      selection,
      isAddingUserWay,
    } = this.state;

    if(selection === 'way' && isAddingUserWay) {
      this.showUserWayWarning();
      return;
    }

    this.setState({
      selection: selection === 'way' ? 'intersection' : 'way',
    });
  };

  updateMapEditingMode = () => {
    const {
      mode,
      isAddingUserWay,
    } = this.state;

    if(mode === "add" && isAddingUserWay) {
      this.showUserWayWarning();
      return;
    }

    this.setState({
      mode: mode === 'existing' ? 'add' : 'existing',
    });
  };

  updateNumWaypoints = (num) => {
    this.setState({
      numWaypoints: num,
    })
  };

  resetMap = () => {
    this.setState({
      shouldResetMap: true,
      mode: 'existing',
      selection: 'way',
    })
  }

  mapResetFinished = () => {
    this.setState({
      shouldResetMap: false,
    })
  }

  cancelWay = () => {
    this.setState({
      shouldCancelWay: true,
    })
  }

  cancelWayFinished = () => {
    this.setState({
      shouldCancelWay: false,
    })
  }

  finishOneWay = () => {
    this.setState({
      shouldFinishWay: 1,
    });
  }

  finishTwoWay = () => {
    this.setState({
      shouldFinishWay: 2,
    });
  }

  wayFinished = () => {
    this.setState({
      shouldFinishWay: 0,
    });
  }

  updateProjectBounds = (bounds) => {

    if(bounds.isValid()) {

      this.setState({
        projectBounds: [
          [bounds.getSouth(), bounds.getWest()],
          [bounds.getNorth(), bounds.getEast()],
        ],
      });
    }
  };

  updateSafety = (mode, item, location_type, value) => {

    const safety = structuredClone(this.state.safety);
    const parsed = parseInt(value);

    if(!isNaN(parsed)) {

      safety[mode][item][location_type] = parsed;

      this.setState({
        safety: safety,
        inputsChanged: true,
      });
    }
  }

  aggregateProjects = (projectIds) => {
    console.log(projectIds);
  }

  render() {
    return (
      <>
      <div className="modal" tabIndex="-1" id="bc-tool-warning">
        <div className="modal-dialog">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">Warning</h5>
              <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div className="modal-body">
              <p>You currently have an unfinished user-defined way. Please finish or cancel this way before proceeding.</p>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" data-bs-dismiss="modal">Close</button>
            </div>
          </div>
        </div>
      </div>

      <div className="container-fluid">

        <div className="row justify-content-center mb-3 mt-3">
          <div className="col-sm-4">
            <ProjectForm name={this.state.name}
              developer={this.state.developer}
              cost={this.state.cost}
              costYear={this.state.costYear}
              timeframe={this.state.timeframe}
              type={this.state.type}
              subtype={this.state.subtype}
              transit={this.state.transit}
              safety={this.state.safety}
              updateName={this.updateName}
              updateDeveloper={this.updateDeveloper}
              updateCost={this.updateCost}
              updateCostYear={this.updateCostYear}
              updateType={this.updateType}
              updateSubtype={this.updateSubtype}
              updateTimeFrame={this.updateTimeFrame}
              updateTransit={this.updateTransit}
              updateSafety={this.updateSafety}
              years={this.state.years}
              year={this.state.year}
              updateYear={this.updateYear}
            />
            <ProjectMapForm
              selection={this.state.selection}
              changeSelection={this.updateMapSelectionMode}
              mode={this.state.mode}
              changeMode={this.updateMapEditingMode}
              finishOneWay={this.finishOneWay}
              finishTwoWay={this.finishTwoWay}
              cancel={this.cancelWay}
              reset={this.resetMap}
              numWayPoints={this.state.numWaypoints}
            />
          </div>
          <div className="col-sm-8">
            { this.state.county ?
            <ProjectMap
              bounds={this.state.initialBounds}
              updateMapSelections={this.updateMapSelections}
              isAddingUserWay={this.state.isAddingUserWay}
              updateUserWayStatus={this.updateUserWayStatus}
              showUserWayWarning={this.showUserWayWarning}
              selection={this.state.selection}
              mode={this.state.mode}
              updateNumWaypoints={this.updateNumWaypoints}
              shouldResetMap={this.state.shouldResetMap}
              mapResetFinished={this.mapResetFinished}
              shouldCancelWay={this.state.shouldCancelWay}
              cancelWayFinished={this.cancelWayFinished}
              shouldFinishWay={this.state.shouldFinishWay}
              wayFinished={this.wayFinished}
              updateProjectBounds={this.updateProjectBounds}

              selectedWays={this.state.selectedWays}
              selectedIntersections={this.state.selectedIntersections}
              userWays={this.state.userWays}
              userIntersections={this.state.userIntersections}

              updateUserWaysAndIntersections={this.updateUserWaysAndIntersections}
              updateSelectedWaysAndIntersections={this.updateSelectedWaysAndIntersections}
              updateAllWaysAndIntersections={this.updateAllWaysAndIntersections}
            />
            : null }
          </div>
        </div>
      </div>

      <div className="container-fluid">
        { (this.state.type === 'infrastructure' || this.state.type === 'both') && this.state.hasMapSelections ?
        <div className="row mb-3">
          <div className="col-sm-12">
            <ProjectSummary
              intersections={this.state.totalIntersections}
              length={this.state.totalLength} />
          </div>
        </div>
        : null }

        { this.state.canSelectElements ?
        <div className="row mb-3">
          <div className="col-sm-12">
            <ProjectElements
              type={this.state.type}
              infrastructure={this.state.infrastructure}
              nonInfrastructure={this.state.nonInfrastructure}
              onInfrastructureChange={this.onInfrastructureChange}
              onNonInfrastructureChange={this.onNonInfrastructureChange}
              isAddingUserWay={this.state.isAddingUserWay}
              showUserWayWarning={this.showUserWayWarning}
              selectedInfrastructure={this.state.selectedInfrastructure}
              selectedNonInfrastructure={this.state.selectedNonInfrastructure}
            />
          </div>
        </div>
        : null }

        { this.state.hasSelectedInfrastructure ?
        <div className="row mb-3">
          <div className="col-sm-12">
            <SelectedInfrastructure
              categories={this.state.infrastructure.categories}
              onChange={this.onInfrastructureValueChange}
              multi={this.state.hasMultiSelected}
              selections={this.state.selectedInfrastructure}
            />
          </div>
        </div>
        : null }

        { this.state.hasSelectedInfrastructure || this.state.hasSelectedNonInfrastructure ?
        <div className="row mb-3">
          <div className="col-sm-12 text-center">
            <BenefitsButton
              showBenefits={this.state.showBenefits}
              updateBenefits={this.updateBenefits}
              inputsChanged={this.state.inputsChanged}
            />

            <ExportButton
              showBenefits={this.state.showBenefits}
              exportBenefits={this.exportBenefits}
              inputsChanged={this.state.inputsChanged}
            />
          </div>

          <h4 className="text-center mt-2">IMPORTANT: BENEFIT CALCULATIONS ARE NOT SAVED UNTIL YOU SELECT Save Benefits (Export to PDF)</h4>
        </div>
        : null }

        { (this.state.hasSelectedInfrastructure || this.state.hasSelectedNonInfrastructure) && this.state.showBenefits ?
        <div className="row mb-3">
          <div className="col-sm-12">
            <ProjectBenefits
              benefits={this.state.benefits}
              name={this.state.name}
              cost={this.state.cost}
              type={this.state.type}
              timeframe={this.state.timeframe}
              subtype={this.state.subtype}
              hasOnlyUserMapSelections={this.state.hasOnlyUserMapSelections}
            />
          </div>
        </div>
        : null }

        { this.state.hasSelectedInfrastructure || this.state.hasSelectedNonInfrastructure ?
        <div className="row mb-3">
          <div className="col-sm-12 text-center">
            <ExportButton
              showBenefits={this.state.showBenefits}
              exportBenefits={this.exportBenefits}
              inputsChanged={this.state.inputsChanged}
            />
          </div>
        </div>
        : null }
      </div>
      </>
    );
  }
}

export default SingleProject;
