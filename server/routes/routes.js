const express = require('express');
const router = express.Router();
const db = require('../database/db');

// Calculate safer route
router.post('/suggest', (req, res) => {
  const { start, destination } = req.body;
  
  if (!start || !destination) {
    return res.status(400).json({ error: 'Start and destination are required' });
  }
  
  // Get start and destination locations
  db.get('SELECT * FROM locations WHERE name LIKE ?', [`%${start}%`], (err, startLoc) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    
    db.get('SELECT * FROM locations WHERE name LIKE ?', [`%${destination}%`], (err, destLoc) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      
      if (!startLoc || !destLoc) {
        return res.status(404).json({ error: 'Location not found' });
      }
      
      // Calculate route safety score (average of locations along route)
      const avgSafetyScore = Math.round((startLoc.safety_score + destLoc.safety_score) / 2);
      
      // Get intermediate locations with good safety scores
      db.all(
        `SELECT * FROM locations 
         WHERE safety_score >= ? 
         ORDER BY ABS(latitude - ?) + ABS(longitude - ?) 
         LIMIT 3`,
        [avgSafetyScore - 10, startLoc.latitude, startLoc.longitude],
        (err, intermediateLocs) => {
          if (err) {
            return res.status(500).json({ error: err.message });
          }
          
          const routeData = {
            start: {
              name: startLoc.name,
              lat: startLoc.latitude,
              lng: startLoc.longitude,
              safety_score: startLoc.safety_score
            },
            destination: {
              name: destLoc.name,
              lat: destLoc.latitude,
              lng: destLoc.longitude,
              safety_score: destLoc.safety_score
            },
            intermediate: intermediateLocs.map(loc => ({
              name: loc.name,
              lat: loc.latitude,
              lng: loc.longitude,
              safety_score: loc.safety_score
            })),
            overall_safety_score: avgSafetyScore,
            suggestion: avgSafetyScore >= 70 
              ? 'This route is relatively safe. Stay aware of your surroundings.'
              : avgSafetyScore >= 50
              ? 'Exercise caution on this route. Consider traveling during daylight hours if possible.'
              : 'This route has safety concerns. Consider alternative routes or travel with a companion.'
          };
          
          res.json(routeData);
        }
      );
    });
  });
});

module.exports = router;
