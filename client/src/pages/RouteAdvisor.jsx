import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import axios from 'axios';
import './RouteAdvisor.css';

// Fix for default marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const RouteAdvisor = () => {
  const [start, setStart] = useState('');
  const [destination, setDestination] = useState('');
  const [locations, setLocations] = useState([]);
  const [routeData, setRouteData] = useState(null);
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

  const handleSuggestRoute = async () => {
    if (!start.trim() || !destination.trim()) {
      alert('Please enter both start and destination');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post('/api/routes/suggest', {
        start: start,
        destination: destination
      });
      setRouteData(response.data);
    } catch (error) {
      alert('Could not find route. Please check location names.');
      console.error('Error suggesting route:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRouteColor = (score) => {
    if (score >= 70) return '#00ff00';
    if (score >= 50) return '#ffff00';
    return '#ff0000';
  };

  const getRoutePositions = () => {
    if (!routeData) return [];
    const positions = [[routeData.start.lat, routeData.start.lng]];
    routeData.intermediate.forEach(loc => {
      positions.push([loc.lat, loc.lng]);
    });
    positions.push([routeData.destination.lat, routeData.destination.lng]);
    return positions;
  };

  return (
    <div className="page-container">
      <Navbar />
      <div className="route-advisor-container">
        <h1>Route Advisor</h1>
        
        <div className="route-input-section">
          <div className="input-group">
            <label>Start</label>
            <input
              type="text"
              list="start-locations"
              value={start}
              onChange={(e) => setStart(e.target.value)}
              placeholder="Enter starting location"
              className="route-input"
            />
            <datalist id="start-locations">
              {locations.map((loc) => (
                <option key={loc.id} value={loc.name} />
              ))}
            </datalist>
          </div>
          <div className="input-group">
            <label>Destination</label>
            <input
              type="text"
              list="dest-locations"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder="Enter destination"
              className="route-input"
            />
            <datalist id="dest-locations">
              {locations.map((loc) => (
                <option key={loc.id} value={loc.name} />
              ))}
            </datalist>
          </div>
          <button 
            onClick={handleSuggestRoute}
            className="suggest-button"
            disabled={loading}
          >
            {loading ? 'Calculating...' : 'Suggest Safer Route'}
          </button>
        </div>

        {routeData && (
          <div className="route-results">
            <div className="route-info-card">
              <h2>Route Details</h2>
              <div className="safety-score-badge" style={{ backgroundColor: getRouteColor(routeData.overall_safety_score) }}>
                Safety Score: {routeData.overall_safety_score}/100
              </div>
              <p className="route-suggestion">{routeData.suggestion}</p>
              
              <div className="route-steps">
                <div className="route-step">
                  <span className="step-number">1</span>
                  <div className="step-content">
                    <strong>Start:</strong> {routeData.start.name}
                    <br />
                    <small>Safety Score: {routeData.start.safety_score}/100</small>
                  </div>
                </div>
                {routeData.intermediate.map((loc, index) => (
                  <div key={index} className="route-step">
                    <span className="step-number">{index + 2}</span>
                    <div className="step-content">
                      <strong>Via:</strong> {loc.name}
                      <br />
                      <small>Safety Score: {loc.safety_score}/100</small>
                    </div>
                  </div>
                ))}
                <div className="route-step">
                  <span className="step-number">{routeData.intermediate.length + 2}</span>
                  <div className="step-content">
                    <strong>Destination:</strong> {routeData.destination.name}
                    <br />
                    <small>Safety Score: {routeData.destination.safety_score}/100</small>
                  </div>
                </div>
              </div>
            </div>

            <div className="route-map">
              <MapContainer
                center={[routeData.start.lat, routeData.start.lng]}
                zoom={12}
                style={{ height: '500px', width: '100%', borderRadius: '10px' }}
              >
                <TileLayer
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                />
                <Marker position={[routeData.start.lat, routeData.start.lng]}>
                  <Popup>Start: {routeData.start.name}</Popup>
                </Marker>
                {routeData.intermediate.map((loc, index) => (
                  <Marker key={index} position={[loc.lat, loc.lng]}>
                    <Popup>Via: {loc.name}</Popup>
                  </Marker>
                ))}
                <Marker position={[routeData.destination.lat, routeData.destination.lng]}>
                  <Popup>Destination: {routeData.destination.name}</Popup>
                </Marker>
                <Polyline
                  positions={getRoutePositions()}
                  color={getRouteColor(routeData.overall_safety_score)}
                  weight={4}
                  opacity={0.7}
                />
              </MapContainer>
            </div>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default RouteAdvisor;
