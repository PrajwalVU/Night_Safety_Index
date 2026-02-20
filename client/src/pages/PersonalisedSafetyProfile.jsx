import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import axios from 'axios';
import './PersonalisedSafetyProfile.css';

const PersonalisedSafetyProfile = () => {
  const [commuteTime, setCommuteTime] = useState('');
  const [gender, setGender] = useState('');
  const [travelAlone, setTravelAlone] = useState(true);
  const [advice, setAdvice] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleGetAdvice = async () => {
    if (!commuteTime || !gender) {
      alert('Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      // Simulate API call - in real app, this would call backend
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const timeHour = parseInt(commuteTime.split(':')[0]);
      const isNightTime = timeHour >= 20 || timeHour <= 6;
      
      let personalizedAdvice = {
        title: 'Personalised Safety Recommendations',
        recommendations: [],
        safetyTips: []
      };

      // Generate personalized advice based on inputs
      if (isNightTime) {
        personalizedAdvice.recommendations.push('Travel during night hours requires extra caution. Consider using well-lit routes.');
        personalizedAdvice.recommendations.push('Share your live location with a trusted contact.');
      } else {
        personalizedAdvice.recommendations.push('Daytime travel is generally safer. Still maintain awareness of your surroundings.');
      }

      if (gender.toLowerCase() === 'female' || gender.toLowerCase() === 'woman') {
        personalizedAdvice.recommendations.push('Consider using women-only transport options when available.');
        personalizedAdvice.recommendations.push('Keep emergency helpline numbers (1091, 181) readily accessible.');
      }

      if (travelAlone) {
        personalizedAdvice.recommendations.push('Traveling alone requires extra vigilance. Stay in well-populated areas.');
        personalizedAdvice.recommendations.push('Inform someone about your route and expected arrival time.');
        personalizedAdvice.safetyTips.push('Use the Emergency Mode feature if you feel unsafe.');
      } else {
        personalizedAdvice.recommendations.push('Traveling with someone increases safety. Stay together.');
      }

      personalizedAdvice.safetyTips.push('Use the Route Advisor to find the safest path.');
      personalizedAdvice.safetyTips.push('Check Safety Scores before visiting new areas.');
      personalizedAdvice.safetyTips.push('Report unsafe spots to help the community.');
      personalizedAdvice.safetyTips.push('Keep your phone charged and location services enabled.');

      setAdvice(personalizedAdvice);
    } catch (error) {
      console.error('Error getting advice:', error);
      alert('Error generating advice. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <Navbar />
      <div className="profile-container">
        <h1>Personalised Safety Profile</h1>
        
        <div className="profile-form">
          <div className="form-group">
            <label htmlFor="commute-time">Time of Commutation *</label>
            <input
              type="time"
              id="commute-time"
              value={commuteTime}
              onChange={(e) => setCommuteTime(e.target.value)}
              className="form-input"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="gender">Gender *</label>
            <select
              id="gender"
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className="form-input"
              required
            >
              <option value="">Select Gender</option>
              <option value="Female">Female</option>
              <option value="Male">Male</option>
              <option value="Other">Other</option>
              <option value="Prefer not to say">Prefer not to say</option>
            </select>
          </div>

          <div className="form-group">
            <label>Traveling Alone or With Someone?</label>
            <div className="radio-group">
              <label className="radio-label">
                <input
                  type="radio"
                  value="alone"
                  checked={travelAlone}
                  onChange={() => setTravelAlone(true)}
                />
                <span>Alone</span>
              </label>
              <label className="radio-label">
                <input
                  type="radio"
                  value="with-someone"
                  checked={!travelAlone}
                  onChange={() => setTravelAlone(false)}
                />
                <span>With Someone</span>
              </label>
            </div>
          </div>

          <button 
            onClick={handleGetAdvice}
            className="advice-button"
            disabled={loading}
          >
            {loading ? 'Generating Advice...' : 'Get Personalised Advice'}
          </button>
        </div>

        {advice && (
          <div className="advice-section">
            <h2>{advice.title}</h2>
            
            <div className="recommendations-card">
              <h3>Recommendations</h3>
              <ul>
                {advice.recommendations.map((rec, index) => (
                  <li key={index}>{rec}</li>
                ))}
              </ul>
            </div>

            <div className="safety-tips-card">
              <h3>Safety Tips</h3>
              <ul>
                {advice.safetyTips.map((tip, index) => (
                  <li key={index}>{tip}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default PersonalisedSafetyProfile;
