const express = require('express');
const router = express.Router();
const db = require('../database/db');

// Get all community reports
router.get('/', (req, res) => {
  db.all('SELECT * FROM community_reports ORDER BY reported_at DESC LIMIT 50', (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

// Create a new report
router.post('/', (req, res) => {
  const { locationName, latitude, longitude, reason } = req.body;
  
  if (!locationName || !latitude || !longitude || !reason) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  
  db.run(
    'INSERT INTO community_reports (location_name, latitude, longitude, reason) VALUES (?, ?, ?, ?)',
    [locationName, latitude, longitude, reason],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ id: this.lastID, message: 'Report submitted successfully' });
    }
  );
});

module.exports = router;
