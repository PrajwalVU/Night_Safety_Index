import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import SafetyChecker from './pages/SafetyChecker';
import RouteAdvisor from './pages/RouteAdvisor';
import CommunityReports from './pages/CommunityReports';
import EmergencyMode from './pages/EmergencyMode';
import PersonalisedSafetyProfile from './pages/PersonalisedSafetyProfile';
import './App.css';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/safety-checker" element={<SafetyChecker />} />
        <Route path="/route-advisor" element={<RouteAdvisor />} />
        <Route path="/community-reports" element={<CommunityReports />} />
        <Route path="/emergency-mode" element={<EmergencyMode />} />
        <Route path="/personalised-profile" element={<PersonalisedSafetyProfile />} />
      </Routes>
    </Router>
  );
}

export default App;
