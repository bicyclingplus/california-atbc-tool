import React, {useRef, useEffect} from 'react';
import Modal from 'bootstrap/js/dist/modal';
import Tab from 'react-bootstrap/Tab';
import Tabs from 'react-bootstrap/Tabs';

import NewProject from './NewProject';
import LoadProject from './LoadProject';
import AggregateProjects from './AggregateProjects';

import './StartModal.css';

const StartModal = (props) => {

  const {
    counties,
    onClickStartProject,
    onClickLoadProject,
    onClickAggregateProjects,
    shown,
  } = props;

  const modalRef = useRef(null);

  // show/hide the modal based on the shown prop
  useEffect(() => {

    if(!modalRef.current) return;

    const modal = Modal.getInstance(modalRef.current);

    if(!modal) return;

    if(shown) {
      modal.show();
      return;
    }

    modal.hide();

  }, [modalRef.current, shown]);

  // create/destroy the modal
  useEffect(() => {
    if(!modalRef.current) return;

    const modal = new Modal(modalRef.current, {
      backdrop: 'static', // don't close when clicking outside
    });

    return () => {
      if(!modal) return;
      modal.dispose();
    };
  }, []);

  return (
    <>
    <div className="modal fade" ref={modalRef} id="bc-tool-start">
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header text-center">
            <h5 className="modal-title" id="startModalTitle">California Active Transportation Benefit-Cost Tool</h5>
          </div>
          <div className="modal-body">
            <p><strong><em>Note: this is a preview version of the tool from the current development cycle. Not everything is finished and functional.</em></strong></p>
            <p>This tool has been developed by the UC Davis <a href="https://bicyclingplus.ucdavis.edu/" target="_blank" rel="noreferrer">Bicycling<span className="fst-italic">Plus</span> Research Collaborative</a> to estimate expected benefits of proposed active transportation projects. It can help government agencies, practitioners, and community members understand project-specific cost effectiveness and explore options for improving project design.</p>
            <p><a href="/Caltrans ATP BC Tool Technical Documentation Final Draft (v2).pdf" target="_blank" rel="noreferrer">Technical Documentation</a></p>
            <p><a href="/Litreview.pdf" target="_blank" rel="noreferrer">Literature Review</a></p>

            <p className="mt-4">Last updated August 18, 2026</p>

            <Tabs
              defaultActiveKey="new"
              id="startModalTabs"
              className="mb-3"
            >
              <Tab eventKey="new" title="New Project">
                <NewProject
                  counties={counties}
                  onClickStartProject={onClickStartProject}
                />
              </Tab>
              <Tab eventKey="load" title="Load Project">
                <LoadProject
                  onClickLoadProject={onClickLoadProject}
                />
              </Tab>
              <Tab eventKey="aggregate" title="Aggregate Benefits">
                <AggregateProjects
                  onClickAggregateProjects={onClickAggregateProjects}
                />
              </Tab>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
    </>
  )

};

export default StartModal;
