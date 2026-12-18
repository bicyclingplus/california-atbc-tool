import React, { useState } from 'react';
import { Outlet, useNavigate } from "react-router-dom";

import {
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';

import Header from './Header/Header';
import Footer from './Footer/Footer';
import BCTool from './BCTool/BCTool';
import TechnicalDocumentation from './TechnicalDocumentation/TechnicalDocumentation';
import LiteratureReview from './LiteratureReview/LiteratureReview';
import About from './About/About';
import UserGuide from './UserGuide/UserGuide';
import Training from './Training/Training';

function App() {

  const [step, setStep] = useState('start');
  const [data, setData] = useState(null);

  const startOver = () => {
    setStep('start');
    setData(null);
  }

  const tool = <BCTool
    step={step}
    data={data}
    changeStep={setStep}
    changeData={setData}
  />;

  return (
    <div>
      <Header startNewProject={startOver} />

      <main role="main" className="main">
        <Routes>
          <Route index element={<Navigate to="/tool" replace />} />
          <Route path="tool" element={tool} />
          <Route path="technicaldocs" element={<TechnicalDocumentation />} />
          <Route path="litreview" element={<LiteratureReview />} />
          <Route path="about" element={<About />} />
          <Route path="userguide" element={<UserGuide />} />
          <Route path="training" element={<Training />} />
        </Routes>
        <Outlet />
      </main>

      <Footer />
    </div>
  );
}

export default App;
