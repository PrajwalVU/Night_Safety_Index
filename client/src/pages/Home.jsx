import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import SafetyHeatmap from '../components/SafetyHeatmap';
import axios from 'axios';
import './Home.css';

const Home = () => {
  const navigate = useNavigate();
  const [helplines, setHelplines] = useState([]);

  useEffect(() => {
    fetchHelplines();
  }, []);

  const fetchHelplines = async () => {
    try {
      const response = await axios.get('/api/emergency/helplines');
      setHelplines(response.data);
    } catch (error) {
      console.error('Error fetching helplines:', error);
    }
  };

  return (
    <div className="home-container">
      <Navbar isHomePage={true} />
      
      <header className="home-header">
        <h1>Night Safety Index</h1>
        <p className="subtitle">Stay Safe, Stay Informed</p>
      </header>

      <div className="home-content">
        <div className="safety-score-button-container">
          <button 
            className="safety-score-button"
            onClick={() => navigate('/safety-checker')}
          >
            Safety Score
          </button>
        </div>

        <section className="about-section">
          <h2>About Our Website</h2>
          <div className="features-grid">
            <div className="feature-card">
              <h3>🔍 Safety Checker</h3>
              <p>Check the safety score of any area in Bengaluru before you travel. Get detailed information about lighting, crowd density, past incidents, and nearby safe spots.</p>
            </div>
            <div className="feature-card">
              <h3>🗺️ Route Advisor</h3>
              <p>Plan your route with safety in mind. Our intelligent route advisor suggests the safest paths between locations.</p>
            </div>
            <div className="feature-card">
              <h3>👥 Community Reports</h3>
              <p>Share and view community-reported safety concerns. Help others stay informed about unsafe areas.</p>
            </div>
            <div className="feature-card">
              <h3>🚨 Emergency Mode</h3>
              <p>Quick access to emergency services, nearby safe spots, and location sharing in critical situations.</p>
            </div>
            <div className="feature-card">
              <h3>👤 Personalised Profile</h3>
              <p>Get customized safety recommendations based on your commute time, gender, and travel preferences.</p>
            </div>
          </div>
        </section>

        <section className="helplines-section">
          <h2>Emergency Helplines - Karnataka, India</h2>
          <div className="helplines-grid">
            {helplines.map((helpline, index) => (
              <div key={index} className="helpline-card">
                <h3>{helpline.name}</h3>
                <a href={`tel:${helpline.number}`} className="helpline-number">
                  {helpline.number}
                </a>
                <span className="helpline-type">{helpline.type}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="heatmap-section">
          <h2>Safety Heatmap - Bengaluru</h2>
          <SafetyHeatmap />
        </section>
      </div>

      <Footer />
    </div>
  );
};

export default Home;
