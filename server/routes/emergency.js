const express = require('express');
const router = express.Router();
const db = require('../database/db');

// Get nearby safe spots
router.post('/nearby-safe-spots', (req, res) => {
  const { latitude, longitude, radius = 5 } = req.body;
  
  if (!latitude || !longitude) {
    return res.status(400).json({ error: 'Latitude and longitude are required' });
  }
  
  // Calculate distance and get nearby safe spots
  db.all(
    `SELECT *, 
     (6371 * acos(cos(radians(?)) * cos(radians(latitude)) * 
     cos(radians(longitude) - radians(?)) + 
     sin(radians(?)) * sin(radians(latitude)))) AS distance
     FROM safe_spots
     WHERE distance <= ?
     ORDER BY distance ASC
     LIMIT 20`,
    [latitude, longitude, latitude, radius],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json(rows);
    }
  );
});

// Get emergency helplines
router.get('/helplines', (req, res) => {
  const helplines = [
    { name: 'Police Emergency', number: '100', type: 'police' },
    { name: 'Women Helpline', number: '1091', type: 'women' },
    { name: 'Women Helpline (24/7)', number: '181', type: 'women' },
    { name: 'Child Helpline', number: '1098', type: 'child' },
    { name: 'Ambulance', number: '108', type: 'medical' },
    { name: 'Fire Emergency', number: '101', type: 'fire' },
    { name: 'Karnataka State Commission for Women', number: '080-22262929', type: 'commission' },
    { name: 'Bengaluru City Police Control Room', number: '080-22942222', type: 'police' }
  ];
  res.json(helplines);
});

module.exports = router;
