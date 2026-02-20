import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import axios from 'axios';
import './CommunityReports.css';

const CommunityReports = () => {
  const [locationName, setLocationName] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [reason, setReason] = useState('');
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const response = await axios.get('/api/reports');
      setReports(response.data);
    } catch (error) {
      console.error('Error fetching reports:', error);
    }
  };

  const handleGetLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLatitude(position.coords.latitude.toString());
          setLongitude(position.coords.longitude.toString());
        },
        (error) => {
          alert('Unable to get your location. Please enter coordinates manually.');
        }
      );
    } else {
      alert('Geolocation is not supported by your browser.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!locationName.trim() || !reason.trim()) {
      alert('Please fill in all required fields');
      return;
    }

    if (!latitude || !longitude) {
      alert('Please provide location coordinates');
      return;
    }

    setLoading(true);
    try {
      await axios.post('/api/reports', {
        locationName,
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        reason
      });
      
      setSubmitted(true);
      setLocationName('');
      setLatitude('');
      setLongitude('');
      setReason('');
      fetchReports();
      
      setTimeout(() => setSubmitted(false), 3000);
    } catch (error) {
      alert('Error submitting report. Please try again.');
      console.error('Error submitting report:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <Navbar />
      <div className="reports-container">
        <h1>Community Reports</h1>
        
        <div className="report-form-section">
          <h2>Report Unsafe Spot</h2>
          <form onSubmit={handleSubmit} className="report-form">
            <div className="form-group">
              <label htmlFor="location-name">Location Name *</label>
              <input
                type="text"
                id="location-name"
                value={locationName}
                onChange={(e) => setLocationName(e.target.value)}
                placeholder="e.g., MG Road, Indiranagar"
                className="form-input"
                required
              />
            </div>

            <div className="coordinates-group">
              <div className="form-group">
                <label htmlFor="latitude">Latitude *</label>
                <input
                  type="number"
                  id="latitude"
                  value={latitude}
                  onChange={(e) => setLatitude(e.target.value)}
                  placeholder="12.9716"
                  step="any"
                  className="form-input"
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="longitude">Longitude *</label>
                <input
                  type="number"
                  id="longitude"
                  value={longitude}
                  onChange={(e) => setLongitude(e.target.value)}
                  placeholder="77.5946"
                  step="any"
                  className="form-input"
                  required
                />
              </div>
              <button
                type="button"
                onClick={handleGetLocation}
                className="get-location-button"
              >
                Use My Location
              </button>
            </div>

            <div className="form-group">
              <label htmlFor="reason">Reason for Reporting *</label>
              <textarea
                id="reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Describe why this location is unsafe (e.g., poor lighting, suspicious activity, past incidents)"
                className="form-textarea"
                rows="4"
                required
              />
            </div>

            {submitted && (
              <div className="success-message">
                Report submitted successfully! Thank you for helping keep the community safe.
              </div>
            )}

            <button 
              type="submit"
              className="submit-button"
              disabled={loading}
            >
              {loading ? 'Submitting...' : 'Submit Report'}
            </button>
          </form>
        </div>

        <div className="reports-list-section">
          <h2>Previously Reported Issues</h2>
          {reports.length === 0 ? (
            <div className="no-reports">
              <p>No reports yet. Be the first to report an unsafe spot!</p>
            </div>
          ) : (
            <div className="reports-grid">
              {reports.map((report) => (
                <div key={report.id} className="report-card">
                  <div className="report-header">
                    <h3>{report.location_name}</h3>
                    <span className="report-date">
                      {new Date(report.reported_at).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="report-reason">{report.reason}</p>
                  <div className="report-coordinates">
                    <small>
                      Coordinates: {report.latitude.toFixed(4)}, {report.longitude.toFixed(4)}
                    </small>
                  </div>
                  <span className={`report-status ${report.status}`}>
                    {report.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default CommunityReports;
