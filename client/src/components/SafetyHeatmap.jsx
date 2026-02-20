import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import axios from 'axios';
import './SafetyHeatmap.css';

// Fix for default marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const SafetyHeatmap = () => {
  const [locations, setLocations] = useState([]);

  useEffect(() => {
    fetchLocations();
    const interval = setInterval(fetchLocations, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchLocations = async () => {
    try {
      const response = await axios.get('/api/locations');
      setLocations(response.data);
    } catch (error) {
      console.error('Error fetching locations:', error);
    }
  };

  const getColor = (score) => {
    if (score >= 80) return '#00ff00'; // Green
    if (score >= 60) return '#80ff00'; // Light green
    if (score >= 40) return '#ffff00'; // Yellow
    if (score >= 20) return '#ff8000'; // Orange
    return '#ff0000'; // Red
  };

  const getRadius = (score) => {
    return 8 + (score / 10); // Radius between 8-18
  };

  return (
    <div className="heatmap-container">
      <MapContainer
        center={[12.9716, 77.5946]} // Bengaluru center
        zoom={11}
        style={{ height: '500px', width: '100%', borderRadius: '10px' }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        {locations.map((location) => (
          <CircleMarker
            key={location.id}
            center={[location.latitude, location.longitude]}
            radius={getRadius(location.safety_score)}
            pathOptions={{
              color: getColor(location.safety_score),
              fillColor: getColor(location.safety_score),
              fillOpacity: 0.6,
              weight: 2
            }}
            className="blinking-marker"
          >
            <Popup>
              <div>
                <strong>{location.name}</strong>
                <br />
                Safety Score: {location.safety_score}/100
                <br />
                Lighting: {location.lighting_score}/10
                <br />
                Crowd: {location.crowd_score}/10
                <br />
                Past Incidents: {location.past_incidents}
                <br />
                Safe Spots: {location.nearby_safe_spots}
              </div>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
      <div className="heatmap-legend">
        <div className="legend-item">
          <span className="legend-color" style={{ background: '#00ff00' }}></span>
          <span>Safe (80-100)</span>
        </div>
        <div className="legend-item">
          <span className="legend-color" style={{ background: '#80ff00' }}></span>
          <span>Moderate (60-79)</span>
        </div>
        <div className="legend-item">
          <span className="legend-color" style={{ background: '#ffff00' }}></span>
          <span>Caution (40-59)</span>
        </div>
        <div className="legend-item">
          <span className="legend-color" style={{ background: '#ff8000' }}></span>
          <span>Unsafe (20-39)</span>
        </div>
        <div className="legend-item">
          <span className="legend-color" style={{ background: '#ff0000' }}></span>
          <span>Very Unsafe (0-19)</span>
        </div>
      </div>
    </div>
  );
};

export default SafetyHeatmap;
