const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'safety.db');
const db = new sqlite3.Database(dbPath);

// Initialize database tables
db.serialize(() => {
  // Locations table
  db.run(`CREATE TABLE IF NOT EXISTS locations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    latitude REAL NOT NULL,
    longitude REAL NOT NULL,
    safety_score INTEGER DEFAULT 50,
    lighting_score INTEGER DEFAULT 5,
    crowd_score INTEGER DEFAULT 5,
    past_incidents INTEGER DEFAULT 0,
    nearby_safe_spots INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Safe spots table
  db.run(`CREATE TABLE IF NOT EXISTS safe_spots (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    latitude REAL NOT NULL,
    longitude REAL NOT NULL,
    address TEXT,
    phone TEXT,
    is_24_hours INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Community reports table
  db.run(`CREATE TABLE IF NOT EXISTS community_reports (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    location_name TEXT NOT NULL,
    latitude REAL NOT NULL,
    longitude REAL NOT NULL,
    reason TEXT NOT NULL,
    reported_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    status TEXT DEFAULT 'active'
  )`);

  // Routes table
  db.run(`CREATE TABLE IF NOT EXISTS routes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    start_location TEXT NOT NULL,
    end_location TEXT NOT NULL,
    start_lat REAL NOT NULL,
    start_lng REAL NOT NULL,
    end_lat REAL NOT NULL,
    end_lng REAL NOT NULL,
    route_data TEXT,
    safety_score INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // User profiles table
  db.run(`CREATE TABLE IF NOT EXISTS user_profiles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    commute_time TEXT,
    gender TEXT,
    travel_alone INTEGER DEFAULT 1,
    preferences TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Insert sample Bengaluru locations
  const locations = [
    { name: 'MG Road', lat: 12.9716, lng: 77.5946, lighting: 8, crowd: 7, incidents: 2, safe_spots: 5 },
    { name: 'Indiranagar', lat: 12.9784, lng: 77.6408, lighting: 7, crowd: 6, incidents: 1, safe_spots: 4 },
    { name: 'Koramangala', lat: 12.9352, lng: 77.6245, lighting: 6, crowd: 7, incidents: 3, safe_spots: 6 },
    { name: 'Whitefield', lat: 12.9698, lng: 77.7499, lighting: 5, crowd: 5, incidents: 4, safe_spots: 3 },
    { name: 'Electronic City', lat: 12.8456, lng: 77.6633, lighting: 4, crowd: 4, incidents: 5, safe_spots: 2 },
    { name: 'Marathahalli', lat: 12.9592, lng: 77.6974, lighting: 6, crowd: 6, incidents: 2, safe_spots: 4 },
    { name: 'BTM Layout', lat: 12.9166, lng: 77.6101, lighting: 5, crowd: 6, incidents: 3, safe_spots: 5 },
    { name: 'HSR Layout', lat: 12.9141, lng: 77.6417, lighting: 7, crowd: 7, incidents: 1, safe_spots: 6 },
    { name: 'Jayanagar', lat: 12.9304, lng: 77.5834, lighting: 8, crowd: 8, incidents: 1, safe_spots: 7 },
    { name: 'Rajajinagar', lat: 12.9784, lng: 77.5533, lighting: 6, crowd: 7, incidents: 2, safe_spots: 5 },
    { name: 'Malleshwaram', lat: 13.0057, lng: 77.5693, lighting: 7, crowd: 8, incidents: 1, safe_spots: 6 },
    { name: 'Basavanagudi', lat: 12.9408, lng: 77.5646, lighting: 8, crowd: 7, incidents: 1, safe_spots: 6 },
    { name: 'Hebbal', lat: 13.0358, lng: 77.5970, lighting: 5, crowd: 5, incidents: 3, safe_spots: 3 },
    { name: 'Yeshwanthpur', lat: 13.0250, lng: 77.5394, lighting: 6, crowd: 6, incidents: 2, safe_spots: 4 },
    { name: 'Vijayanagar', lat: 12.9692, lng: 77.5489, lighting: 6, crowd: 7, incidents: 2, safe_spots: 5 }
  ];

  locations.forEach(loc => {
    const safetyScore = calculateSafetyScore(loc.lighting, loc.crowd, loc.incidents, loc.safe_spots);
    db.run(`INSERT OR IGNORE INTO locations (name, latitude, longitude, lighting_score, crowd_score, past_incidents, nearby_safe_spots, safety_score)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [loc.name, loc.lat, loc.lng, loc.lighting, loc.crowd, loc.incidents, loc.safe_spots, safetyScore]);
  });

  // Insert sample safe spots
  const safeSpots = [
    { name: 'MG Road Police Station', type: 'police', lat: 12.9716, lng: 77.5946, phone: '080-25588200', is24: 1 },
    { name: 'Indiranagar Police Station', type: 'police', lat: 12.9784, lng: 77.6408, phone: '080-25210100', is24: 1 },
    { name: '24/7 Medical Store - Koramangala', type: 'shop', lat: 12.9352, lng: 77.6245, phone: '080-25501234', is24: 1 },
    { name: 'BPCL Petrol Pump - Whitefield', type: 'petrol_pump', lat: 12.9698, lng: 77.7499, phone: '080-28412345', is24: 1 },
    { name: 'MG Road Metro Station', type: 'metro', lat: 12.9716, lng: 77.5946, phone: '080-22962296', is24: 0 },
    { name: 'Indiranagar Metro Station', type: 'metro', lat: 12.9784, lng: 77.6408, phone: '080-22962296', is24: 0 },
    { name: 'HSR Layout Police Station', type: 'police', lat: 12.9141, lng: 77.6417, phone: '080-25731000', is24: 1 },
    { name: 'Jayanagar Metro Station', type: 'metro', lat: 12.9304, lng: 77.5834, phone: '080-22962296', is24: 0 }
  ];

  safeSpots.forEach(spot => {
    db.run(`INSERT OR IGNORE INTO safe_spots (name, type, latitude, longitude, phone, is_24_hours)
      VALUES (?, ?, ?, ?, ?, ?)`,
      [spot.name, spot.type, spot.lat, spot.lng, spot.phone, spot.is24]);
  });
});

function calculateSafetyScore(lighting, crowd, incidents, safeSpots) {
  // Algorithm: Score out of 100
  // Lighting: 0-10 (weight: 30%)
  // Crowd: 0-10 (weight: 25%)
  // Past incidents: lower is better (weight: 25%)
  // Safe spots: more is better (weight: 20%)
  
  const lightingScore = (lighting / 10) * 30;
  const crowdScore = (crowd / 10) * 25;
  const incidentScore = Math.max(0, (10 - incidents) / 10) * 25;
  const safeSpotScore = Math.min(1, safeSpots / 10) * 20;
  
  return Math.round(lightingScore + crowdScore + incidentScore + safeSpotScore);
}

module.exports = db;
