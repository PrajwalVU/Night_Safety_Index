import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import axios from 'axios';
import './EmergencyMode.css';

// Fix for default marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const EmergencyMode = () => {
  const [safeSpots, setSafeSpots] = useState([]);
  const [helplines, setHelplines] = useState([]);
  const [userLocation, setUserLocation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [locationShared, setLocationShared] = useState(false);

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

  const handleHelpClick = async () => {
    setLoading(true);
    
    // Get user's current location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          setUserLocation({ lat, lng });
          
          try {
            const response = await axios.post('/api/emergency/nearby-safe-spots', {
              latitude: lat,
              longitude: lng,
              radius: 5
            });
            setSafeSpots(response.data);
          } catch (error) {
            console.error('Error fetching safe spots:', error);
            alert('Error fetching nearby safe spots. Please try again.');
          } finally {
            setLoading(false);
          }
        },
        (error) => {
          alert('Unable to get your location. Please enable location services.');
          setLoading(false);
        }
      );
    } else {
      alert('Geolocation is not supported by your browser.');
      setLoading(false);
    }
  };

  const handleShareLocation = () => {
    if (!userLocation) {
      alert('Location not available');
      return;
    }

    // Create a message with location
    const message = `Emergency! I need help. My location: https://www.google.com/maps?q=${userLocation.lat},${userLocation.lng}`;
    
    // Try to share via Web Share API
    if (navigator.share) {
      navigator.share({
        title: 'Emergency Location',
        text: message,
        url: `https://www.google.com/maps?q=${userLocation.lat},${userLocation.lng}`
      }).then(() => {
        setLocationShared(true);
        setTimeout(() => setLocationShared(false), 3000);
      }).catch((error) => {
        console.error('Error sharing:', error);
        // Fallback: copy to clipboard
        copyToClipboard(message);
      });
    } else {
      // Fallback: copy to clipboard
      copyToClipboard(message);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text).then(() => {
      setLocationShared(true);
      alert('Location copied to clipboard! Share it with emergency contacts.');
      setTimeout(() => setLocationShared(false), 3000);
    }).catch(() => {
      alert('Could not copy location. Please manually share your coordinates.');
    });
  };

  const getSpotIcon = (type) => {
    const colors = {
      police: '#ff0000',
      metro: '#0066cc',
      petrol_pump: '#ffaa00',
      shop: '#00aa00',
      medical: '#cc0000'
    };
    return colors[type] || '#666';
  };

  return (
    <div className="page-container">
      <Navbar />
      <div className="emergency-container">
        <h1>Emergency Mode</h1>
        
        <div className="help-buzzer-section">
          <button 
            className="help-buzzer"
            onClick={handleHelpClick}
            disabled={loading}
          >
            {loading ? 'Loading...' : '🚨 HELP 🚨'}
          </button>
          <p className="buzzer-label">Click the button above to find nearby safe spots</p>
        </div>

        {safeSpots.length > 0 && (
          <div className="safe-spots-section">
            <h2>Nearby Safe Spots</h2>
            <div className="safe-spots-grid">
              {safeSpots.map((spot) => (
                <div key={spot.id} className="safe-spot-card">
                  <div className="spot-type-badge" style={{ backgroundColor: getSpotIcon(spot.type) }}>
                    {spot.type.replace('_', ' ').toUpperCase()}
                  </div>
                  <h3>{spot.name}</h3>
                  {spot.address && <p className="spot-address">{spot.address}</p>}
                  {spot.phone && (
                    <a href={`tel:${spot.phone}`} className="spot-phone">
                      📞 {spot.phone}
                    </a>
                  )}
                  {spot.is_24_hours === 1 && (
                    <span className="spot-24hours">24/7 Available</span>
                  )}
                  <div className="spot-distance">
                    {spot.distance ? `${spot.distance.toFixed(2)} km away` : 'Nearby'}
                  </div>
                </div>
              ))}
            </div>

            {userLocation && (
              <div className="location-map">
                <MapContainer
                  center={[userLocation.lat, userLocation.lng]}
                  zoom={13}
                  style={{ height: '400px', width: '100%', borderRadius: '10px' }}
                >
                  <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  />
                  <Marker position={[userLocation.lat, userLocation.lng]}>
                    <Popup>Your Location</Popup>
                  </Marker>
                  {safeSpots.map((spot) => (
                    <Marker key={spot.id} position={[spot.latitude, spot.longitude]}>
                      <Popup>
                        <strong>{spot.name}</strong>
                        <br />
                        {spot.type.replace('_', ' ')}
                        {spot.phone && <><br />📞 {spot.phone}</>}
                      </Popup>
                    </Marker>
                  ))}
                </MapContainer>
              </div>
            )}
          </div>
        )}

        <div className="helplines-section">
          <h2>Emergency Helplines</h2>
          <div className="helplines-grid">
            {helplines.map((helpline, index) => (
              <div key={index} className="helpline-card-emergency">
                <h3>{helpline.name}</h3>
                <a href={`tel:${helpline.number}`} className="helpline-number-emergency">
                  {helpline.number}
                </a>
                <button 
                  className="call-button"
                  onClick={() => window.location.href = `tel:${helpline.number}`}
                >
                  Call Now
                </button>
              </div>
            ))}
          </div>
        </div>

        {userLocation && (
          <div className="share-location-section">
            <h2>Share Live Location</h2>
            <p>Share your current location with nearby police station or emergency contacts</p>
            <button 
              className="share-location-button"
              onClick={handleShareLocation}
            >
              {locationShared ? '✓ Location Shared!' : 'Share Live Location'}
            </button>
            <div className="location-coordinates">
              <small>
                Your coordinates: {userLocation.lat.toFixed(6)}, {userLocation.lng.toFixed(6)}
              </small>
            </div>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default EmergencyMode;
