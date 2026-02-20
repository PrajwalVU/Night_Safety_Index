import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import axios from 'axios';
import './SafetyChecker.css';

const SafetyChecker = () => {
  const [locationName, setLocationName] = useState('');
  const [locations, setLocations] = useState([]);
  const [safetyData, setSafetyData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchLocations();
  }, []);

  const fetchLocations = async () => {
    try {
      const response = await axios.get('/api/locations');
      setLocations(response.data);
    } catch (error) {
      console.error('Error fetching locations:', error);
    }
  };

  const handleCalculate = async () => {
    if (!locationName.trim()) {
      alert('Please enter a location name');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post('/api/locations/calculate-score', {
        locationName: locationName
      });
      setSafetyData(response.data);
    } catch (error) {
      alert('Location not found. Please try another location.');
      console.error('Error calculating score:', error);
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return '#00ff00';
    if (score >= 60) return '#80ff00';
    if (score >= 40) return '#ffff00';
    if (score >= 20) return '#ff8000';
    return '#ff0000';
  };

  return (
    <div className="page-container">
      <Navbar />
      <div className="safety-checker-container">
        <h1>Safety Index Calculator</h1>
        
        <div className="input-section">
          <input
            type="text"
            list="locations"
            value={locationName}
            onChange={(e) => setLocationName(e.target.value)}
            placeholder="Enter area name (e.g., MG Road, Indiranagar)"
            className="location-input"
          />
          <datalist id="locations">
            {locations.map((loc) => (
              <option key={loc.id} value={loc.name} />
            ))}
          </datalist>
          <button 
            onClick={handleCalculate}
            className="calculate-button"
            disabled={loading}
          >
            {loading ? 'Calculating...' : 'Calculate'}
          </button>
        </div>

        {safetyData && (
          <div className="results-section">
            <div className="score-display">
              <h2>Safety Score for {safetyData.location}</h2>
              <div className="score-bar-container">
                <div 
                  className="score-bar"
                  style={{
                    width: `${safetyData.safety_score}%`,
                    backgroundColor: getScoreColor(safetyData.safety_score)
                  }}
                >
                  <span className="score-text">{safetyData.safety_score}/100</span>
                </div>
              </div>
            </div>

            <div className="features-container">
              <h3>Area Features</h3>
              <div className="features-grid">
                <div className="feature-item">
                  <div className="feature-label">Lighting Score</div>
                  <div className="feature-value">{safetyData.lighting_score}/10</div>
                  <div className="feature-bar">
                    <div 
                      className="feature-bar-fill"
                      style={{
                        width: `${(safetyData.lighting_score / 10) * 100}%`,
                        backgroundColor: '#ffd700'
                      }}
                    ></div>
                  </div>
                </div>
                <div className="feature-item">
                  <div className="feature-label">Crowd Density</div>
                  <div className="feature-value">{safetyData.crowd_score}/10</div>
                  <div className="feature-bar">
                    <div 
                      className="feature-bar-fill"
                      style={{
                        width: `${(safetyData.crowd_score / 10) * 100}%`,
                        backgroundColor: '#4CAF50'
                      }}
                    ></div>
                  </div>
                </div>
                <div className="feature-item">
                  <div className="feature-label">Past Incidents</div>
                  <div className="feature-value">{safetyData.past_incidents}</div>
                  <div className="feature-bar">
                    <div 
                      className="feature-bar-fill"
                      style={{
                        width: `${Math.max(0, (10 - safetyData.past_incidents) / 10) * 100}%`,
                        backgroundColor: '#2196F3'
                      }}
                    ></div>
                  </div>
                </div>
                <div className="feature-item">
                  <div className="feature-label">Nearby Safe Spots</div>
                  <div className="feature-value">{safetyData.nearby_safe_spots}</div>
                  <div className="feature-bar">
                    <div 
                      className="feature-bar-fill"
                      style={{
                        width: `${Math.min(100, (safetyData.nearby_safe_spots / 10) * 100)}%`,
                        backgroundColor: '#9C27B0'
                      }}
                    ></div>
                  </div>
                </div>
              </div>
              <div className="location-info">
                <p><strong>Coordinates:</strong> {safetyData.latitude.toFixed(4)}, {safetyData.longitude.toFixed(4)}</p>
              </div>
            </div>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default SafetyChecker;
