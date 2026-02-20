const express = require('express');
const router = express.Router();
const db = require('../database/db');

// Get all locations
router.get('/', (req, res) => {
  db.all('SELECT * FROM locations ORDER BY name', (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

// Get location by name
router.get('/:name', (req, res) => {
  const name = req.params.name;
  db.get('SELECT * FROM locations WHERE name LIKE ?', [`%${name}%`], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!row) {
      return res.status(404).json({ error: 'Location not found' });
    }
    res.json(row);
  });
});

// Calculate safety score for a location
router.post('/calculate-score', (req, res) => {
  const { locationName } = req.body;
  
  db.get('SELECT * FROM locations WHERE name LIKE ?', [`%${locationName}%`], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!row) {
      return res.status(404).json({ error: 'Location not found' });
    }
    
    // Calculate score
    const lightingScore = (row.lighting_score / 10) * 30;
    const crowdScore = (row.crowd_score / 10) * 25;
    const incidentScore = Math.max(0, (10 - row.past_incidents) / 10) * 25;
    const safeSpotScore = Math.min(1, row.nearby_safe_spots / 10) * 20;
    const totalScore = Math.round(lightingScore + crowdScore + incidentScore + safeSpotScore);
    
    res.json({
      location: row.name,
      safety_score: totalScore,
      lighting_score: row.lighting_score,
      crowd_score: row.crowd_score,
      past_incidents: row.past_incidents,
      nearby_safe_spots: row.nearby_safe_spots,
      latitude: row.latitude,
      longitude: row.longitude
    });
  });
});

module.exports = router;
